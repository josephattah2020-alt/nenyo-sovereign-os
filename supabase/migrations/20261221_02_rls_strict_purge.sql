-- NENYO V21.0 — Purge Complète & RLS Granulaire RBAC/ABAC (Lot 1)
-- Supprime DYNAMIQUEMENT toutes les anciennes politiques permissives (évite les failles par OR PostgreSQL)
-- puis applique des politiques strictes fondées sur public.has_permission(auth.uid(), ...).

create or replace function public.has_permission(
  p_user uuid,
  p_roles text[],
  p_scope_type text,
  p_scope_id text
) returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1
    from public.role_assignments ra
    where ra.user_id = p_user
      and ra.role = any(p_roles)
      and (
        (ra.scope_type = 'global' and ra.scope_id = '*')
        or (ra.scope_type = p_scope_type and ra.scope_id = p_scope_id)
      )
  );
$$;

-- Purge dynamique de toutes les politiques existantes sur les tables critiques
do $$
declare
  pol record;
begin
  for pol in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in (
        'territorial_workspaces','marketplace_listings','marketplace_requests',
        'territorial_projects','project_pledges','community_media_reports',
        'role_assignments','storefronts','contents',
        'wallet_transactions','community_tontines','microcredit_requests'
      )
  loop
    execute format('drop policy if exists %I on %I.%I', pol.policyname, pol.schemaname, pol.tablename);
  end loop;
end $$;

-- Activer RLS partout
alter table public.role_assignments enable row level security;
alter table public.storefronts enable row level security;
alter table public.contents enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.community_tontines enable row level security;
alter table public.microcredit_requests enable row level security;
alter table public.territorial_workspaces enable row level security;
alter table public.marketplace_listings enable row level security;
alter table public.marketplace_requests enable row level security;
alter table public.territorial_projects enable row level security;
alter table public.project_pledges enable row level security;
alter table public.community_media_reports enable row level security;

-- role_assignments : lecture personnelle ou global_operator uniquement
create policy "ra_select_own_or_admin" on public.role_assignments for select
  using (user_id = auth.uid() or public.has_permission(auth.uid(), array['global_operator'], 'global', '*'));
create policy "ra_manage_global" on public.role_assignments for all
  using (public.has_permission(auth.uid(), array['global_operator','country_admin'], 'global', '*'))
  with check (public.has_permission(auth.uid(), array['global_operator','country_admin'], 'global', '*'));

-- territorial_workspaces : lecture publique, écriture restreinte au territoire autorisé
create policy "tw_public_read" on public.territorial_workspaces for select using (true);
create policy "tw_scoped_write" on public.territorial_workspaces for insert
  with check (public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin','commune_manager'], 'territory', territory_id));
create policy "tw_scoped_update" on public.territorial_workspaces for update
  using (public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin','commune_manager'], 'territory', territory_id))
  with check (public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin','commune_manager'], 'territory', territory_id));

-- storefronts : lecture publique, gestion par le propriétaire ou admin
create policy "sf_public_read" on public.storefronts for select using (true);
create policy "sf_owner_write" on public.storefronts for all
  using (owner_user_id = auth.uid() or public.has_permission(auth.uid(), array['global_operator','country_admin'], 'global', '*'))
  with check (owner_user_id = auth.uid() or public.has_permission(auth.uid(), array['global_operator','country_admin'], 'global', '*'));

-- contents : lecture publique des contenus publiés uniquement
create policy "cnt_public_read" on public.contents for select
  using (status = 'published' or public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin','commune_manager','village_manager'], 'territory', territory_id));
create policy "cnt_scoped_write" on public.contents for insert
  with check (public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin','commune_manager','village_manager'], 'territory', territory_id));

-- marketplace_listings & territorial_projects : lecture publique si vérifié/modèle, écriture scopée
create policy "ml_public_read" on public.marketplace_listings for select
  using (content_state in ('verifie','modele') or public.has_permission(auth.uid(), array['global_operator','country_admin','vendor'], 'global', '*'));
create policy "ml_auth_insert" on public.marketplace_listings for insert
  with check (public.has_permission(auth.uid(), array['global_operator','country_admin','vendor','territory_admin'], 'global', '*'));

create policy "tp_public_read" on public.territorial_projects for select
  using (content_state in ('verifie','modele') or public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin','auditor'], 'territory', territory_id));
create policy "tp_scoped_insert" on public.territorial_projects for insert
  with check (public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin','commune_manager','org_admin'], 'territory', territory_id));

-- Données privées (contacts demandes, promesses, finance) : strictement protégées
create policy "mr_admin_read" on public.marketplace_requests for select
  using (public.has_permission(auth.uid(), array['global_operator','country_admin','vendor'], 'global', '*'));
create policy "mr_auth_insert" on public.marketplace_requests for insert
  with check (auth.uid() is not null);

create policy "pp_admin_read" on public.project_pledges for select
  using (public.has_permission(auth.uid(), array['global_operator','country_admin','auditor'], 'global', '*'));
create policy "pp_auth_insert" on public.project_pledges for insert
  with check (auth.uid() is not null);

create policy "cmr_public_read" on public.community_media_reports for select
  using (content_state in ('verifie','modele') or public.has_permission(auth.uid(), array['global_operator','territory_admin','commune_manager','village_manager'], 'territory', territory_id));
create policy "cmr_auth_insert" on public.community_media_reports for insert
  with check (auth.uid() is not null);

create policy "wt_owner_or_auditor" on public.wallet_transactions for select
  using (user_id = auth.uid() or public.has_permission(auth.uid(), array['global_operator','auditor'], 'global', '*'));
create policy "ct_member_read" on public.community_tontines for select
  using (coordinator_id = auth.uid() or public.has_permission(auth.uid(), array['global_operator','territory_admin','auditor'], 'territory', territory_id));
create policy "mcr_owner_read" on public.microcredit_requests for select
  using (applicant_id = auth.uid() or public.has_permission(auth.uid(), array['global_operator','auditor'], 'global', '*'));
