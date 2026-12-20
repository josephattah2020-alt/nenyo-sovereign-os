-- ============================================================================
-- NENYO V27.1.0 — Schéma backend complet pour le Hub Vivant & Avis Publics
-- Exécution idempotente dans Supabase SQL Editor (projet NENYO AFRICA)
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Annuaires & Diaspora
create table if not exists public.directory_entries (
  id text primary key,
  name text not null,
  category text not null check (category in ('diaspora', 'entreprise', 'service_public', 'cooperative', 'transporteur')),
  role_or_sector text not null,
  territory text not null,
  city text not null,
  skills_or_offers text not null default '',
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Classement & Défis inter-villages (Gamification)
create table if not exists public.village_challenges (
  id text primary key,
  territory text not null,
  points integer not null default 0 check (points >= 0),
  transparency_rate integer not null default 0 check (transparency_rate between 0 and 100),
  active_projects integer not null default 0 check (active_projects >= 0),
  badges text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- 3. Grille WebRadio communautaire
create table if not exists public.radio_schedule (
  id text primary key,
  day text not null,
  time_slot text not null,
  title text not null,
  host text not null,
  territory text not null,
  theme text not null,
  stream_url text,
  created_at timestamptz not null default now()
);

-- 4. Avis publics (écrits via Edge Function submit-feedback avec validation & anti-spam)
create table if not exists public.public_feedback (
  id uuid primary key default gen_random_uuid(),
  territory_id text not null default 'africa',
  rating integer not null check (rating between 1 and 5),
  category text not null,
  message text not null check (char_length(message) between 3 and 2000),
  contact text,
  page_url text,
  status text not null default 'pending_review' check (status in ('pending_review', 'reviewed', 'archived')),
  created_at timestamptz not null default now()
);

-- 5. Registre immuable d'empreintes SHA-256 (factures / reçus scellés côté serveur)
create table if not exists public.document_seals (
  id uuid primary key default gen_random_uuid(),
  territory_id text not null default 'africa',
  document_type text not null default 'proforma_invoice',
  seller_name text not null,
  buyer_name text not null,
  total_amount numeric(14, 2) not null check (total_amount >= 0),
  currency text not null default 'XOF',
  payload_json jsonb not null,
  sha256_hash text not null unique,
  issued_at timestamptz not null default now()
);

-- ============================================================================
-- RLS STRICT + DROITS MINIMAUX
-- ============================================================================
alter table public.directory_entries enable row level security;
alter table public.village_challenges enable row level security;
alter table public.radio_schedule enable row level security;
alter table public.public_feedback enable row level security;
alter table public.document_seals enable row level security;

-- Lecture publique contrôlée (annuaire, classement, radio)
drop policy if exists "directory_entries_public_read" on public.directory_entries;
create policy "directory_entries_public_read"
  on public.directory_entries for select to anon, authenticated using (true);

drop policy if exists "village_challenges_public_read" on public.village_challenges;
create policy "village_challenges_public_read"
  on public.village_challenges for select to anon, authenticated using (true);

drop policy if exists "radio_schedule_public_read" on public.radio_schedule;
create policy "radio_schedule_public_read"
  on public.radio_schedule for select to anon, authenticated using (true);

-- Avis publics : lecture réservée aux comptes habilités (insertion via Edge Function service_role)
drop policy if exists "public_feedback_admin_read" on public.public_feedback;
create policy "public_feedback_admin_read"
  on public.public_feedback for select to authenticated
  using (public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin'], 'global', null));

-- Empreintes SHA-256 : lecture publique pour vérification d'authenticité (insertion via Edge Function service_role)
drop policy if exists "document_seals_public_read" on public.document_seals;
create policy "document_seals_public_read"
  on public.document_seals for select to anon, authenticated using (true);

-- Écriture réservée aux administrateurs sur les catalogues
drop policy if exists "directory_entries_admin_write" on public.directory_entries;
create policy "directory_entries_admin_write"
  on public.directory_entries for all to authenticated
  using (public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin'], 'global', null))
  with check (public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin'], 'global', null));

drop policy if exists "village_challenges_admin_write" on public.village_challenges;
create policy "village_challenges_admin_write"
  on public.village_challenges for all to authenticated
  using (public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin'], 'global', null))
  with check (public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin'], 'global', null));

drop policy if exists "radio_schedule_admin_write" on public.radio_schedule;
create policy "radio_schedule_admin_write"
  on public.radio_schedule for all to authenticated
  using (public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin'], 'global', null))
  with check (public.has_permission(auth.uid(), array['global_operator','country_admin','territory_admin'], 'global', null));

-- GRANT PostgreSQL explicites
grant select on public.directory_entries, public.village_challenges, public.radio_schedule, public.document_seals to anon, authenticated;
grant insert, update, delete on public.directory_entries, public.village_challenges, public.radio_schedule to authenticated;
grant select on public.public_feedback to authenticated;

-- ============================================================================
-- DONNÉES INITIALES IDEMPOTENTES
-- ============================================================================
insert into public.directory_entries (id, name, category, role_or_sector, territory, city, skills_or_offers, verified) values
  ('dir-1', 'Coopérative Café-Cacao des Plateaux', 'cooperative', 'Café robusta & cacao séché', 'Préfecture de Danyi', 'Danyi-Apéyémé', 'Lots exportables, torréfaction artisanale, conditionnement 25 kg', true),
  ('dir-2', 'Association Jeunes & Développement Atigba', 'service_public', 'Éducation & infrastructures locales', 'Canton d’Atigba', 'Atigba', 'Forages, entretien scolaire, mobilisation diaspora', true),
  ('dir-3', 'Rucher Communautaire du Plateau', 'entreprise', 'Miel naturel & produits de la ruche', 'Préfecture de Danyi', 'Danyi-Dzogbégan', 'Miel brut 500 ml / 1 L, propolis, formation apicole', true),
  ('dir-4', 'Collectif Transit Golfe–Plateaux', 'transporteur', 'Transport de marchandises & colis', 'DAGL / Grand Lomé', 'Lomé (Agoè-Nyivé)', 'Navettes hebdomadaires Lomé ↔ Kpalimé ↔ Danyi, suivi colis', false),
  ('dir-5', 'Réseau Ingénieurs Diaspora Togo', 'diaspora', 'Solaire, eau potable & numérique', 'Diaspora Internationale', 'Paris / Bruxelles / Montréal', 'Audit technique, financement participatif, mentorat jeunes', false),
  ('dir-6', 'Centre de Santé Communautaire (Modèle)', 'service_public', 'Soins primaires & maternité', 'Préfecture de Danyi', 'Danyi-Elavanyo', 'Consultations, vaccination, rendez-vous de proximité', false),
  ('dir-7', 'Atelier Tissage & Kente du Kloto', 'entreprise', 'Artisanat textile & pagnes', 'Région des Plateaux', 'Kpalimé', 'Pagnes tissés main, commandes sur mesure pour cérémonies', true),
  ('dir-8', 'Diaspora Santé & Équipement', 'diaspora', 'Médecins & pharmaciens expatriés', 'Diaspora Internationale', 'Berlin / Londres', 'Collecte matériel médical, télé-conseil communautaire', false)
on conflict (id) do nothing;

insert into public.village_challenges (id, territory, points, transparency_rate, active_projects, badges) values
  ('vc-1', 'Danyi 1 (Apéyémé / Atigba)', 920, 94, 6, array['Champion Transparence', 'Ambassadeur Actif']),
  ('vc-2', 'Grand Lomé (DAGL)', 870, 91, 12, array['Pôle Marchand', 'Communauté Engagée']),
  ('vc-3', 'Danyi 2 (Dzogbégan / Kakpa)', 790, 89, 4, array['Terroir d’Excellence', 'Premier Soutien']),
  ('vc-4', 'Région de la Kara (Koutammakou)', 745, 88, 5, array['Patrimoine UNESCO'])
on conflict (id) do nothing;

insert into public.radio_schedule (id, day, time_slot, title, host, territory, theme) values
  ('rad-1', 'Lundi', '07:30 – 08:30', 'Journal des Villages & Météo des Plateaux', 'Rédaction communautaire', 'Danyi 1 & Danyi 2', 'Vie locale'),
  ('rad-2', 'Mercredi', '18:00 – 19:00', 'Prix du Café, du Cacao & Astuces Agri', 'Coopératives locales', 'Région des Plateaux', 'Agriculture'),
  ('rad-3', 'Vendredi', '20:00 – 21:00', 'Parole à la Diaspora : Projets & Retours', 'Invités internationaux', 'Lomé & Diaspora', 'Diaspora'),
  ('rad-4', 'Dimanche', '15:00 – 16:30', 'Mémoire, Contes & Chants du Terroir', 'Anciens & jeunesse', 'Cantons de Danyi', 'Culture')
on conflict (id) do nothing;
