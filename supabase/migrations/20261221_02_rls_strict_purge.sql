-- NENYO V23.3 — Purge & RLS Granulaire RBAC/ABAC (100% idempotent)
-- Vérifie l'existence de chaque table avant ALTER TABLE / CREATE POLICY.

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

do $$
declare
  pol record;
  target_tables text[] := array[
    'role_assignments',
    'storefronts',
    'contents',
    'wallet_transactions',
    'community_tontines',
    'microcredit_requests',
    'territorial_workspaces',
    'marketplace_listings',
    'marketplace_requests',
    'territorial_projects',
    'project_pledges',
    'community_media_reports'
  ];
  t text;
begin
  foreach t in array target_tables loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I enable row level security', t);
      for pol in
        select policyname
        from pg_policies
        where schemaname = 'public' and tablename = t
      loop
        execute format('drop policy if exists %I on public.%I', pol.policyname, t);
      end loop;
    end if;
  end loop;
end $$;

-- role_assignments
create policy "ra_select_own_or_admin" on public.role_assignments for select
  using (user_id = auth.uid() or public.has_permission(auth.uid(), array['global_operator'], 'global', '*'));
create policy "ra_manage_global" on public.role_assignments for all
  using (public.has_permission(auth.uid(), array['global_operator','country_admin'], 'global', '*'))
  with check (public.has_permission(auth.uid(), array['global_operator','country_admin'], 'global', '*'));

-- storefronts
create policy "sf_public_read" on public.storefronts for select using (true);
create policy "sf_owner_write" on public.storefronts for all
  using (owner_user_id = auth.uid() or public.has_permission(auth.uid(), array['global_operator','country_admin'], 'global', '*'))
  with check (owner_user_id = auth.uid() or public.has_permission(auth.uid(), array['global_operator','country_admin'], 'global', '*'));

-- contents
create policy "cnt_public_read" on public.contents for select
  using (status = 'published' or public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin','commune_manager','village_manager'], 'territory', territory_id));
create policy "cnt_scoped_write" on public.contents for insert
  with check (public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin','commune_manager','village_manager'], 'territory', territory_id));

-- tables financières actives
create policy "wt_owner_or_auditor" on public.wallet_transactions for select
  using (user_id = auth.uid() or public.has_permission(auth.uid(), array['global_operator','auditor'], 'global', '*'));
create policy "ct_member_read" on public.community_tontines for select
  using (coordinator_id = auth.uid() or public.has_permission(auth.uid(), array['global_operator','territory_admin','auditor'], 'territory', territory_id));
create policy "mcr_owner_read" on public.microcredit_requests for select
  using (applicant_id = auth.uid() or public.has_permission(auth.uid(), array['global_operator','auditor'], 'global', '*'));

-- tables optionnelles héritées (exécutées uniquement si présentes)
do $$
begin
  if to_regclass('public.territorial_workspaces') is not null then
    execute 'create policy "tw_public_read" on public.territorial_workspaces for select using (true)';
    execute 'create policy "tw_scoped_write" on public.territorial_workspaces for insert with check (public.has_permission(auth.uid(), array[''global_operator'',''country_admin'',''territory_admin'',''commune_manager''], ''territory'', territory_id))';
    execute 'create policy "tw_scoped_update" on public.territorial_workspaces for update using (public.has_permission(auth.uid(), array[''global_operator'',''country_admin'',''territory_admin'',''commune_manager''], ''territory'', territory_id)) with check (public.has_permission(auth.uid(), array[''global_operator'',''country_admin'',''territory_admin'',''commune_manager''], ''territory'', territory_id))';
  end if;

  if to_regclass('public.marketplace_listings') is not null then
    execute 'create policy "ml_public_read" on public.marketplace_listings for select using (content_state in (''verifie'',''modele'') or public.has_permission(auth.uid(), array[''global_operator'',''country_admin'',''vendor''], ''global'', ''*''))';
    execute 'create policy "ml_auth_insert" on public.marketplace_listings for insert with check (public.has_permission(auth.uid(), array[''global_operator'',''country_admin'',''vendor'',''territory_admin''], ''global'', ''*''))';
  end if;

  if to_regclass('public.territorial_projects') is not null then
    execute 'create policy "tp_public_read" on public.territorial_projects for select using (content_state in (''verifie'',''modele'') or public.has_permission(auth.uid(), array[''global_operator'',''country_admin'',''territory_admin'',''auditor''], ''territory'', territory_id))';
    execute 'create policy "tp_scoped_insert" on public.territorial_projects for insert with check (public.has_permission(auth.uid(), array[''global_operator'',''country_admin'',''territory_admin'',''commune_manager'',''org_admin''], ''territory'', territory_id))';
  end if;

  if to_regclass('public.marketplace_requests') is not null then
    execute 'create policy "mr_admin_read" on public.marketplace_requests for select using (public.has_permission(auth.uid(), array[''global_operator'',''country_admin'',''vendor''], ''global'', ''*''))';
    execute 'create policy "mr_auth_insert" on public.marketplace_requests for insert with check (auth.uid() is not null)';
  end if;

  if to_regclass('public.project_pledges') is not null then
    execute 'create policy "pp_admin_read" on public.project_pledges for select using (public.has_permission(auth.uid(), array[''global_operator'',''country_admin'',''auditor''], ''global'', ''*''))';
    execute 'create policy "pp_auth_insert" on public.project_pledges for insert with check (auth.uid() is not null)';
  end if;

  if to_regclass('public.community_media_reports') is not null then
    execute 'create policy "cmr_public_read" on public.community_media_reports for select using (content_state in (''verifie'',''modele'') or public.has_permission(auth.uid(), array[''global_operator'',''territory_admin'',''commune_manager'',''village_manager''], ''territory'', territory_id))';
    execute 'create policy "cmr_auth_insert" on public.community_media_reports for insert with check (auth.uid() is not null)';
  end if;
end $$;
