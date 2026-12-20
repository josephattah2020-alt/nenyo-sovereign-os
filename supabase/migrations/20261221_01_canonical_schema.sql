-- NENYO V21.0 — Schéma Canonique Consolidé (Lot 1)
-- Principe : 1 entité métier = 1 table canonique = 1 cycle de vie.
-- Inclut role_assignments (RBAC + portée territoriale/org), special_territories (DAGL),
-- storefronts permanentes, contents (workflow éditorial), feature_flags et modules financiers
-- (conservés actifs dans le schéma mais gouvernés par feature_flags.fintech_regulated_enabled).

create table if not exists public.feature_flags (
  key text primary key,
  enabled boolean not null default false,
  note text,
  updated_at timestamptz not null default now()
);

insert into public.feature_flags (key, enabled, note) values
  ('fintech_regulated_enabled', true, 'Tables financières actives (wallet_transactions, community_tontines, microcredit_requests) conformément à la décision fondateur.'),
  ('subdomain_routing_enabled', false, 'Passer à true dès activation wildcard DNS *.nenyo.africa sur Cloudflare.'),
  ('media_live_streaming_enabled', false, 'Passer à true dès branchement Icecast/Cloudflare Stream.')
on conflict (key) do nothing;

create table if not exists public.role_assignments (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in (
    'global_operator','country_admin','territory_admin','commune_manager',
    'village_manager','org_admin','vendor','buyer','family_member','auditor','citizen'
  )),
  scope_type text not null check (scope_type in ('global','country','territory','organization','storefront','self')),
  scope_id text not null default '*',
  granted_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (user_id, role, scope_type, scope_id)
);

create table if not exists public.special_territories (
  id text primary key,
  country_iso2 text not null default 'TG',
  name text not null,
  kind text not null check (kind in ('autonomous_district','metropolitan_area','economic_zone','custom')),
  slug text not null unique,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

insert into public.special_territories (id, country_iso2, name, kind, slug, metadata) values
  ('tg-dagl', 'TG', 'District Autonome du Grand Lomé (DAGL)', 'autonomous_district', 'tg/dagl', '{"communes_count":13,"prefectures":["Golfe","Agoè-Nyivé"]}'::jsonb)
on conflict (id) do nothing;

create table if not exists public.storefronts (
  id text primary key,
  owner_user_id uuid references auth.users(id),
  market_id text not null,
  slug text not null unique,
  brand_name text not null,
  territory_id text not null,
  verified boolean not null default false,
  legal_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.contents (
  id bigserial primary key,
  territory_id text not null,
  content_type text not null check (content_type in ('article','service','news','archive','media','indicator')),
  title text not null,
  body text not null default '',
  status text not null default 'draft' check (status in ('draft','review','approved','published','archived')),
  author_id uuid references auth.users(id),
  approved_by uuid references auth.users(id),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Modules financiers structurés (activables via feature_flags après partenaire agréé BCEAO/UEMOA)
create table if not exists public.wallet_transactions (
  id bigserial primary key,
  user_id uuid references auth.users(id),
  territory_id text,
  tx_type text not null check (tx_type in ('contribution','payout','refund','fee')),
  amount_fcfa numeric(14,2) not null check (amount_fcfa >= 0),
  currency text not null default 'XOF',
  external_ref text unique,
  status text not null default 'pending_psp' check (status in ('pending_psp','confirmed','failed','reversed')),
  created_at timestamptz not null default now()
);

create table if not exists public.community_tontines (
  id bigserial primary key,
  territory_id text not null,
  name text not null,
  coordinator_id uuid references auth.users(id),
  cycle_amount_fcfa numeric(14,2) not null check (cycle_amount_fcfa > 0),
  status text not null default 'draft' check (status in ('draft','pending_legal_review','active','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.microcredit_requests (
  id bigserial primary key,
  applicant_id uuid references auth.users(id),
  territory_id text not null,
  amount_fcfa numeric(14,2) not null check (amount_fcfa > 0),
  purpose text not null,
  partner_institution text,
  status text not null default 'submitted' check (status in ('submitted','under_review','partner_approved','rejected')),
  created_at timestamptz not null default now()
);
