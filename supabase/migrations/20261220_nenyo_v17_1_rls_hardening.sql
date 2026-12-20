-- NENYO V17.1 — Durcissement RLS (Row Level Security)
-- Corrige les politiques trop permissives de la migration V17.0 :
--   - Empêche l'écriture anonyme sur les espaces territoriaux, catalogues et projets.
--   - Empêche la lecture publique des coordonnées privées (marketplace_requests, project_pledges).
-- À exécuter dans Supabase SQL Editor (projet NENYO AFRICA) après 20261220_nenyo_v17_industrial_schema.sql.

-- 1. territorial_workspaces : lecture publique, écriture réservée aux utilisateurs authentifiés
drop policy if exists "nenyo_ws_read" on public.territorial_workspaces;
create policy "nenyo_ws_read" on public.territorial_workspaces
  for select using (true);

drop policy if exists "nenyo_ws_upsert" on public.territorial_workspaces;
create policy "nenyo_ws_upsert" on public.territorial_workspaces
  for insert with check (auth.role() = 'authenticated');

drop policy if exists "nenyo_ws_update" on public.territorial_workspaces;
create policy "nenyo_ws_update" on public.territorial_workspaces
  for update using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 2. marketplace_listings : lecture publique des fiches vérifiées/modèles, écriture authentifiée
drop policy if exists "nenyo_mkt_list_read" on public.marketplace_listings;
create policy "nenyo_mkt_list_read" on public.marketplace_listings
  for select using (
    content_state in ('verifie', 'modele')
    or auth.role() = 'authenticated'
  );

drop policy if exists "nenyo_mkt_list_write" on public.marketplace_listings;
create policy "nenyo_mkt_list_write" on public.marketplace_listings
  for insert with check (auth.role() = 'authenticated');

-- 3. marketplace_requests : soumission authentifiée ou contrôlée, lecture réservée aux authentifiés
-- (protège les coordonnées email/téléphone, CV URLs, NIF/RCCM contre la lecture anonyme)
drop policy if exists "nenyo_mkt_req_read" on public.marketplace_requests;
create policy "nenyo_mkt_req_read" on public.marketplace_requests
  for select using (auth.role() = 'authenticated');

drop policy if exists "nenyo_mkt_req_write" on public.marketplace_requests;
create policy "nenyo_mkt_req_write" on public.marketplace_requests
  for insert with check (auth.role() in ('authenticated', 'anon'));

-- 4. territorial_projects : lecture publique des dossiers vérifiés/modèles, soumission authentifiée
drop policy if exists "nenyo_proj_read" on public.territorial_projects;
create policy "nenyo_proj_read" on public.territorial_projects
  for select using (
    content_state in ('verifie', 'modele')
    or auth.role() = 'authenticated'
  );

drop policy if exists "nenyo_proj_write" on public.territorial_projects;
create policy "nenyo_proj_write" on public.territorial_projects
  for insert with check (auth.role() = 'authenticated');

-- 5. project_pledges : lecture des coordonnées strictement réservée aux authentifiés
drop policy if exists "nenyo_pledge_read" on public.project_pledges;
create policy "nenyo_pledge_read" on public.project_pledges
  for select using (auth.role() = 'authenticated');

drop policy if exists "nenyo_pledge_write" on public.project_pledges;
create policy "nenyo_pledge_write" on public.project_pledges
  for insert with check (auth.role() in ('authenticated', 'anon'));

-- 6. community_media_reports : lecture publique des contenus publiés/vérifiés, dépôt authentifié
drop policy if exists "nenyo_media_read" on public.community_media_reports;
create policy "nenyo_media_read" on public.community_media_reports
  for select using (
    content_state in ('verifie', 'modele')
    or auth.role() = 'authenticated'
  );

drop policy if exists "nenyo_media_write" on public.community_media_reports;
create policy "nenyo_media_write" on public.community_media_reports
  for insert with check (auth.role() = 'authenticated');
