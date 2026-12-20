-- NENYO V23.0 — Schéma canonique des 12 verticales marketplaces (Commerce Core)
-- Active toutes les tables métier avec RLS strict basé sur auth.uid() et public.has_permission().

create table if not exists public.product_orders (
  id bigserial primary key,
  territory_name text not null,
  item_ref text not null,
  buyer_name text not null,
  quantity integer not null check (quantity > 0),
  incoterm text default 'EXW',
  unit_price_fcfa numeric(14,2) not null default 0,
  status text not null default 'submitted' check (status in ('draft','submitted','confirmed','shipped','delivered','cancelled')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.agri_lot_contracts (
  id bigserial primary key,
  territory_name text not null,
  lot_id text not null,
  crop text not null,
  grade text not null,
  buyer_name text not null,
  quantity_kg numeric(12,2) not null check (quantity_kg > 0),
  estimated_fcfa numeric(14,2) not null default 0,
  status text not null default 'requested' check (status in ('requested','accepted','in_transit','delivered','cancelled')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.equipment_rfqs (
  id bigserial primary key,
  territory_name text not null,
  equipment_id text not null,
  company_name text not null,
  nif_rccm text,
  need_installation boolean not null default true,
  need_spares boolean not null default false,
  status text not null default 'requested' check (status in ('requested','quoted','ordered','delivered','cancelled')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.service_missions (
  id bigserial primary key,
  territory_name text not null,
  provider_id text not null,
  client_name text not null,
  scope_summary text not null,
  current_milestone integer not null default 1 check (current_milestone between 1 and 4),
  status text not null default 'scoping' check (status in ('scoping','quoted','active','completed','cancelled')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.logistics_shipments (
  id bigserial primary key,
  territory_name text not null,
  corridor text not null,
  cargo_type text not null,
  weight_kg numeric(12,2) not null check (weight_kg > 0),
  shipper_name text not null,
  pickup_date text,
  status text not null default 'quoted' check (status in ('quoted','booked','in_transit','delivered','cancelled')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.realestate_inquiries (
  id bigserial primary key,
  territory_name text not null,
  property_ref text not null,
  inquiry_type text not null check (inquiry_type in ('achat','location','visite','bail_commercial')),
  requester_name text not null,
  contact_phone text,
  status text not null default 'pending' check (status in ('pending','scheduled','negotiation','closed','cancelled')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.career_applications (
  id bigserial primary key,
  territory_name text not null,
  job_ref text not null,
  candidate_name text not null,
  experience_years text,
  availability text,
  status text not null default 'submitted' check (status in ('submitted','shortlisted','interview','offered','rejected')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.tourism_bookings (
  id bigserial primary key,
  territory_name text not null,
  experience_ref text not null,
  traveler_name text not null,
  guests_count integer not null default 1 check (guests_count > 0),
  check_in_date text,
  status text not null default 'requested' check (status in ('requested','confirmed','checked_in','completed','cancelled')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.opportunity_applications (
  id bigserial primary key,
  territory_name text not null,
  opportunity_ref text not null,
  applicant_org text not null,
  proposal_summary text not null,
  status text not null default 'submitted' check (status in ('submitted','under_review','shortlisted','awarded','declined')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.learning_enrollments (
  id bigserial primary key,
  territory_name text not null,
  course_ref text not null,
  learner_name text not null,
  cohort_mode text not null default 'Hybride',
  status text not null default 'enrolled' check (status in ('enrolled','in_progress','certified','withdrawn')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.rental_bookings (
  id bigserial primary key,
  territory_name text not null,
  asset_ref text not null,
  renter_name text not null,
  duration_days integer not null default 1 check (duration_days > 0),
  start_date text,
  status text not null default 'requested' check (status in ('requested','approved','active','returned','cancelled')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.event_registrations (
  id bigserial primary key,
  territory_name text not null,
  event_ref text not null,
  attendee_name text not null,
  tickets_count integer not null default 1 check (tickets_count > 0),
  ticket_tier text not null default 'Standard',
  status text not null default 'registered' check (status in ('registered','confirmed','checked_in','cancelled')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

do $$
declare
  t text;
  tbls text[] := array[
    'product_orders','agri_lot_contracts','equipment_rfqs','service_missions',
    'logistics_shipments','realestate_inquiries','career_applications','tourism_bookings',
    'opportunity_applications','learning_enrollments','rental_bookings','event_registrations'
  ];
begin
  foreach t in array tbls loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_select_own_or_admin', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert_auth', t);
    execute format(
      'create policy %I on public.%I for select using (auth.uid() = created_by or public.has_permission(auth.uid(), array[''global_operator'',''country_admin'',''territory_admin'',''auditor''], ''global'', ''*''))',
      t || '_select_own_or_admin', t
    );
    execute format(
      'create policy %I on public.%I for insert with check (auth.uid() is not null and (created_by is null or created_by = auth.uid()))',
      t || '_insert_auth', t
    );
  end loop;
end $$;
