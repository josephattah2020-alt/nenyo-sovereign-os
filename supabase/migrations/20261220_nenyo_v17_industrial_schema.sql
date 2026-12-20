-- NENYO Sovereign Territorial OS V17.0 — Industrial Postgres Schema & RLS
-- Target Project: NENYO AFRICA (Supabase)
-- Execute in Supabase SQL Editor to enable full cloud hydration & persistence.

create table if not exists public.territorial_workspaces (
  id bigserial primary key,
  unit_id text not null unique,
  slug text not null,
  level_code text not null,
  showcase_payload jsonb not null default '{}'::jsonb,
  design_tokens jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.marketplace_listings (
  id bigserial primary key,
  market_id text not null,
  category text,
  title text not null,
  supplier text not null,
  territory text,
  price_label text,
  moq text,
  spec text,
  content_state text not null default 'verifie' check (content_state in ('modele','brouillon','demo','verifie')),
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_requests (
  id bigserial primary key,
  market_id text not null,
  workflow_type text not null default 'rfq' check (workflow_type in ('rfq','ats_application','tourism_booking','b2g_tender')),
  item_id text,
  item_title text not null,
  supplier text,
  buyer_name text not null,
  buyer_contact text not null,
  quantity text,
  target_price text,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'Soumise',
  created_at timestamptz not null default now()
);

create table if not exists public.territorial_projects (
  id bigserial primary key,
  territory_id text not null,
  territory_name text not null,
  actor_name text not null,
  sector text not null,
  title text not null,
  budget_target_fcfa bigint not null default 0,
  verified_mobilized_fcfa bigint not null default 0,
  current_stage int not null default 1 check (current_stage between 1 and 8),
  content_state text not null default 'verifie' check (content_state in ('modele','brouillon','demo','verifie')),
  created_at timestamptz not null default now()
);

create table if not exists public.project_pledges (
  id bigserial primary key,
  project_id text not null,
  contributor_name text not null,
  contributor_type text not null,
  currency text not null check (currency in ('FCFA','EUR','USD')),
  amount text not null,
  contact text not null,
  confirmed_by_escrow boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.community_media_reports (
  id bigserial primary key,
  territory_id text not null,
  territory_name text not null,
  media_type text not null check (media_type in ('radioreporter','podcast','webradio','webtv','archive')),
  title text not null,
  reporter_name text not null,
  language_tag text not null default 'FR',
  summary text not null,
  content_state text not null default 'brouillon' check (content_state in ('modele','brouillon','demo','verifie')),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.territorial_workspaces enable row level security;
alter table public.marketplace_listings enable row level security;
alter table public.marketplace_requests enable row level security;
alter table public.territorial_projects enable row level security;
alter table public.project_pledges enable row level security;
alter table public.community_media_reports enable row level security;

-- Public read policies (hide unapproved drafts/demos via application layer & RLS where needed)
drop policy if exists "nenyo_ws_read" on public.territorial_workspaces;
create policy "nenyo_ws_read" on public.territorial_workspaces for select using (true);
drop policy if exists "nenyo_ws_upsert" on public.territorial_workspaces;
create policy "nenyo_ws_upsert" on public.territorial_workspaces for insert with check (true);
drop policy if exists "nenyo_ws_update" on public.territorial_workspaces;
create policy "nenyo_ws_update" on public.territorial_workspaces for update using (true);

drop policy if exists "nenyo_mkt_list_read" on public.marketplace_listings;
create policy "nenyo_mkt_list_read" on public.marketplace_listings for select using (true);
drop policy if exists "nenyo_mkt_list_write" on public.marketplace_listings;
create policy "nenyo_mkt_list_write" on public.marketplace_listings for insert with check (true);

drop policy if exists "nenyo_mkt_req_write" on public.marketplace_requests;
create policy "nenyo_mkt_req_write" on public.marketplace_requests for insert with check (true);
drop policy if exists "nenyo_mkt_req_read" on public.marketplace_requests;
create policy "nenyo_mkt_req_read" on public.marketplace_requests for select using (true);

drop policy if exists "nenyo_proj_read" on public.territorial_projects;
create policy "nenyo_proj_read" on public.territorial_projects for select using (true);
drop policy if exists "nenyo_proj_write" on public.territorial_projects;
create policy "nenyo_proj_write" on public.territorial_projects for insert with check (true);

drop policy if exists "nenyo_pledge_write" on public.project_pledges;
create policy "nenyo_pledge_write" on public.project_pledges for insert with check (true);
drop policy if exists "nenyo_pledge_read" on public.project_pledges;
create policy "nenyo_pledge_read" on public.project_pledges for select using (true);

drop policy if exists "nenyo_media_read" on public.community_media_reports;
create policy "nenyo_media_read" on public.community_media_reports for select using (true);
drop policy if exists "nenyo_media_write" on public.community_media_reports;
create policy "nenyo_media_write" on public.community_media_reports for insert with check (true);
