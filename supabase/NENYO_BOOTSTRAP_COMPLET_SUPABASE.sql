-- =============================================================================
-- NENYO V6.3 — SCRIPT BOOTSTRAP SUPABASE COMPLET (1 SEUL COPIER-COLLER)
-- Propriété officielle : HorizonXpert
-- À exécuter UNE SEULE FOIS dans : Supabase Dashboard > SQL Editor > New Query
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Type de provenance obligatoire sur toutes les données territoriales
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nenyo_provenance_status') THEN
    CREATE TYPE nenyo_provenance_status AS ENUM (
      'official',
      'verified',
      'pending_verification',
      'declared',
      'estimated',
      'demo'
    );
  END IF;
END $$;

-- 2. Référentiel territorial universel (Multi-pays sans codage en dur)
CREATE TABLE IF NOT EXISTS public.countries (
  iso2 CHAR(2) PRIMARY KEY CHECK (iso2 = UPPER(iso2)),
  name TEXT NOT NULL,
  currency_code CHAR(3) NOT NULL DEFAULT 'XOF',
  languages JSONB NOT NULL DEFAULT '["fr"]'::jsonb,
  admin_schema JSONB NOT NULL DEFAULT '[]'::jsonb,
  payment_rails JSONB NOT NULL DEFAULT '[]'::jsonb,
  deployment_status TEXT NOT NULL DEFAULT 'expansion_ready',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.administrative_units (
  id TEXT PRIMARY KEY,
  country_iso2 CHAR(2) NOT NULL REFERENCES public.countries(iso2),
  parent_id TEXT REFERENCES public.administrative_units(id),
  level_code TEXT NOT NULL,
  level_label TEXT NOT NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  chef_lieu TEXT,
  population INTEGER,
  area_km2 DOUBLE PRECISION,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  summary TEXT,
  provenance_status nenyo_provenance_status NOT NULL DEFAULT 'official',
  provenance_source TEXT NOT NULL DEFAULT 'Référentiel administratif',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Annuaire des services publics
CREATE TABLE IF NOT EXISTS public.public_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id TEXT NOT NULL REFERENCES public.administrative_units(id),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('administration', 'sante', 'education', 'securite', 'etat_civil')),
  locality TEXT NOT NULL,
  hours TEXT NOT NULL,
  services_offered TEXT[] NOT NULL DEFAULT '{}',
  contact_note TEXT,
  provenance_status nenyo_provenance_status NOT NULL DEFAULT 'declared',
  provenance_source TEXT NOT NULL DEFAULT 'Déclaration locale',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Signalements citoyens hors-ligne idempotents (SoD strict)
CREATE TABLE IF NOT EXISTS public.civic_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT UNIQUE NOT NULL,
  client_version INTEGER NOT NULL DEFAULT 1,
  unit_id TEXT NOT NULL,
  locality TEXT NOT NULL,
  category TEXT NOT NULL,
  asset_qr_code TEXT,
  gps_coords TEXT,
  sha256_hash TEXT,
  description TEXT NOT NULL,
  submitted_by UUID REFERENCES auth.users(id),
  verified_by UUID REFERENCES auth.users(id),
  provenance_status nenyo_provenance_status NOT NULL DEFAULT 'declared',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT civic_reports_sod_check CHECK (verified_by IS NULL OR verified_by <> submitted_by)
);

-- 5. Projets territoriaux & Preuves SHA-256 (Cycle 7 étapes + SoD)
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT UNIQUE,
  unit_id TEXT NOT NULL,
  locality TEXT NOT NULL,
  title TEXT NOT NULL,
  sector TEXT NOT NULL,
  carrier TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'identification'
    CHECK (stage IN ('identification', 'conception', 'verification', 'publication', 'mobilisation', 'execution', 'evaluation')),
  target_amount BIGINT NOT NULL CHECK (target_amount > 0),
  mobilized_amount BIGINT NOT NULL DEFAULT 0 CHECK (mobilized_amount >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'XOF',
  contributors_count INTEGER NOT NULL DEFAULT 0,
  summary TEXT NOT NULL,
  beneficiaries TEXT,
  image_url TEXT,
  submitted_by UUID REFERENCES auth.users(id),
  verified_by UUID REFERENCES auth.users(id),
  provenance_status nenyo_provenance_status NOT NULL DEFAULT 'declared',
  provenance_source TEXT NOT NULL DEFAULT 'Proposition locale',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT projects_sod_check CHECK (verified_by IS NULL OR verified_by <> submitted_by)
);

CREATE TABLE IF NOT EXISTS public.project_proofs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  gps_lat DOUBLE PRECISION,
  gps_lng DOUBLE PRECISION,
  media_url TEXT,
  sha256_hash TEXT NOT NULL,
  note TEXT,
  submitted_by UUID REFERENCES auth.users(id),
  verified_by UUID REFERENCES auth.users(id),
  provenance_status nenyo_provenance_status NOT NULL DEFAULT 'pending_verification',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT project_proofs_sod_check CHECK (verified_by IS NULL OR verified_by <> submitted_by)
);

-- 6. Paiements PSP non-dépositaires (Intentions & Webhooks signés)
CREATE TABLE IF NOT EXISTS public.payment_intents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT UNIQUE NOT NULL,
  project_id TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  amount BIGINT NOT NULL CHECK (amount >= 500),
  currency CHAR(3) NOT NULL DEFAULT 'XOF',
  provider TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'EN_ATTENTE_PSP' CHECK (status IN ('EN_ATTENTE_PSP', 'CONFIRME_WEBHOOK', 'ANNULE')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.payment_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT UNIQUE NOT NULL,
  provider TEXT NOT NULL,
  provider_ref TEXT NOT NULL,
  amount BIGINT NOT NULL,
  currency CHAR(3) NOT NULL,
  raw_payload JSONB NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Économie, Demandes Marché, Communauté, Généalogie privée & Audit immuable
CREATE TABLE IF NOT EXISTS public.economy_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT UNIQUE,
  unit_id TEXT NOT NULL,
  locality TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('product', 'service', 'job', 'real_estate', 'tourism', 'opportunity')),
  title TEXT NOT NULL,
  provider_name TEXT NOT NULL,
  provider_verified BOOLEAN NOT NULL DEFAULT FALSE,
  price_label TEXT NOT NULL DEFAULT 'Sur devis',
  workflow_label TEXT NOT NULL DEFAULT 'Prendre contact',
  description TEXT NOT NULL,
  image_url TEXT,
  submitted_by UUID REFERENCES auth.users(id),
  verified_by UUID REFERENCES auth.users(id),
  provenance_status nenyo_provenance_status NOT NULL DEFAULT 'declared',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT economy_listings_sod_check CHECK (verified_by IS NULL OR verified_by <> submitted_by)
);

CREATE TABLE IF NOT EXISTS public.market_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT UNIQUE NOT NULL,
  listing_id TEXT NOT NULL,
  requester_id UUID REFERENCES auth.users(id),
  requester_name TEXT NOT NULL,
  contact TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ENREGISTRE' CHECK (status IN ('ENREGISTRE', 'TRANSMIS', 'CLOTURE')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT UNIQUE,
  unit_id TEXT NOT NULL,
  author_id UUID REFERENCES auth.users(id),
  author_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('entraide', 'diaspora', 'evenement', 'competences')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  locality TEXT NOT NULL,
  provenance_status nenyo_provenance_status NOT NULL DEFAULT 'declared',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.genealogy_private_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  relation TEXT NOT NULL,
  origin_locality TEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id),
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- ACTIVATION RLS 100 % SUR TOUTES LES TABLES
-- =============================================================================
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.administrative_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.civic_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_intents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.economy_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.genealogy_private_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;

-- Lecture publique sur les tables territoriales non personnelles
DO $$
DECLARE tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['countries','administrative_units','public_services','civic_reports','projects','project_proofs','economy_listings','community_posts']
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "public_read_%s" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "public_read_%s" ON public.%I FOR SELECT USING (TRUE)', tbl, tbl);
  END LOOP;
END $$;

-- Écritures authentifiées (statut initial 'declared' obligatoire)
DROP POLICY IF EXISTS "auth_insert_civic_reports" ON public.civic_reports;
CREATE POLICY "auth_insert_civic_reports" ON public.civic_reports
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND provenance_status = 'declared');

DROP POLICY IF EXISTS "auth_insert_projects" ON public.projects;
CREATE POLICY "auth_insert_projects" ON public.projects
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND provenance_status = 'declared' AND mobilized_amount = 0);

DROP POLICY IF EXISTS "auth_insert_listings" ON public.economy_listings;
CREATE POLICY "auth_insert_listings" ON public.economy_listings
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND provenance_status = 'declared');

DROP POLICY IF EXISTS "auth_insert_posts" ON public.community_posts;
CREATE POLICY "auth_insert_posts" ON public.community_posts
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND provenance_status = 'declared');

DROP POLICY IF EXISTS "auth_insert_market_requests" ON public.market_requests;
CREATE POLICY "auth_insert_market_requests" ON public.market_requests
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "own_read_market_requests" ON public.market_requests;
CREATE POLICY "own_read_market_requests" ON public.market_requests
  FOR SELECT USING (auth.uid() = requester_id);

DROP POLICY IF EXISTS "own_read_payment_intents" ON public.payment_intents;
CREATE POLICY "own_read_payment_intents" ON public.payment_intents
  FOR SELECT USING (auth.uid() = user_id);

-- Généalogie : STRICTEMENT PRIVÉE
DROP POLICY IF EXISTS "own_all_genealogy" ON public.genealogy_private_entries;
CREATE POLICY "own_all_genealogy" ON public.genealogy_private_entries
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Validation Superviseur / Collectivité / Admin (SoD strict)
DROP POLICY IF EXISTS "supervisor_update_projects" ON public.projects;
CREATE POLICY "supervisor_update_projects" ON public.projects
  FOR UPDATE USING (
    (auth.jwt() -> 'app_metadata' ->> 'nenyo_role') IN ('collectivite', 'superviseur', 'admin_nenyo')
    AND (submitted_by IS NULL OR submitted_by <> auth.uid())
  );

DROP POLICY IF EXISTS "supervisor_update_reports" ON public.civic_reports;
CREATE POLICY "supervisor_update_reports" ON public.civic_reports
  FOR UPDATE USING (
    (auth.jwt() -> 'app_metadata' ->> 'nenyo_role') IN ('collectivite', 'superviseur', 'admin_nenyo')
    AND (submitted_by IS NULL OR submitted_by <> auth.uid())
  );

-- =============================================================================
-- RPC ATOMIQUE DE RÉCONCILIATION WEBHOOK PSP
-- =============================================================================
CREATE OR REPLACE FUNCTION public.reconcile_psp_payment_event(
  p_idempotency_key TEXT,
  p_provider TEXT,
  p_provider_ref TEXT,
  p_project_id UUID,
  p_amount BIGINT,
  p_currency TEXT,
  p_raw_payload JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_already_exists BOOLEAN;
BEGIN
  SELECT EXISTS(SELECT 1 FROM public.payment_events WHERE idempotency_key = p_idempotency_key) INTO v_already_exists;
  IF v_already_exists THEN
    RETURN jsonb_build_object('status', 'DUPLICATE_IGNORED', 'idempotency_key', p_idempotency_key);
  END IF;

  INSERT INTO public.payment_events (idempotency_key, provider, provider_ref, amount, currency, raw_payload)
  VALUES (p_idempotency_key, p_provider, p_provider_ref, p_amount, p_currency, p_raw_payload);

  UPDATE public.payment_intents SET status = 'CONFIRME_WEBHOOK', updated_at = NOW()
  WHERE idempotency_key = p_idempotency_key;

  IF p_project_id IS NOT NULL THEN
    UPDATE public.projects
    SET mobilized_amount = mobilized_amount + p_amount, contributors_count = contributors_count + 1, updated_at = NOW()
    WHERE id = p_project_id;
  END IF;

  INSERT INTO public.audit_events (actor_role, action, entity_type, entity_id, details)
  VALUES ('psp_webhook', 'PAYMENT_CONFIRMED', 'projects', COALESCE(p_project_id::TEXT, 'unknown'),
    jsonb_build_object('provider', p_provider, 'amount', p_amount, 'currency', p_currency));

  RETURN jsonb_build_object('status', 'CONFIRME_WEBHOOK', 'amount', p_amount, 'currency', p_currency);
END;
$$;

-- =============================================================================
-- SEED PILOTE OFFICIEL : TOGO · PRÉFECTURE DE DANYI (IDEMPOTENT)
-- =============================================================================
INSERT INTO public.countries (iso2, name, currency_code, deployment_status) VALUES
  ('TG', 'Togo', 'XOF', 'pilot_active'),
  ('ML', 'Mali', 'XOF', 'configured'),
  ('SN', 'Sénégal', 'XOF', 'configured'),
  ('CI', 'Côte d''Ivoire', 'XOF', 'expansion_ready'),
  ('BJ', 'Bénin', 'XOF', 'expansion_ready'),
  ('GH', 'Ghana', 'GHS', 'expansion_ready'),
  ('NG', 'Nigeria', 'NGN', 'expansion_ready')
ON CONFLICT (iso2) DO NOTHING;

INSERT INTO public.administrative_units (id, country_iso2, parent_id, level_code, level_label, name, slug, chef_lieu, population, area_km2, lat, lng, summary) VALUES
  ('tg-danyi', 'TG', NULL, 'prefecture', 'Préfecture', 'Préfecture de Danyi', 'tg/danyi', 'Danyi-Apéyémé', 40240, 387, 7.2167, 0.6833, 'Territoire pilote de NENYO — 2 communes, 6 cantons, 49+ villages.'),
  ('tg-danyi-1', 'TG', 'tg-danyi', 'commune', 'Commune', 'Commune de Danyi 1', 'tg/danyi/danyi-1', 'Danyi-Apéyémé', NULL, NULL, 7.2167, 0.6833, 'Cantons Atigba, Yikpa, Kakpa.'),
  ('tg-danyi-2', 'TG', 'tg-danyi', 'commune', 'Commune', 'Commune de Danyi 2', 'tg/danyi/danyi-2', 'Danyi-Elavagnon', NULL, NULL, 7.1680, 0.7210, 'Cantons Danyi-Elavagnon, Ahlon, Danyi-Kpéto-Evita.')
ON CONFLICT (id) DO NOTHING;
