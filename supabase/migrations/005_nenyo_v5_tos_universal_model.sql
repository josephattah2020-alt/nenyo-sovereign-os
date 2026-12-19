-- ============================================================================
-- NENYO V5.2 TOS — MIGRATION 005 : MODÈLE TERRITORIAL UNIVERSEL,
-- BOUNDARY VERSIONING, PSP IDEMPOTENT, PASSEPORTS INFRASTRUCTURES & DATA LINEAGE
-- Conforme aux Livrables A (Architecture), B (Fonctionnel) & C (Technique)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS ltree;
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Registre des pays configurables (aucune hiérarchie codée en dur)
CREATE TABLE IF NOT EXISTS public.countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  iso_code CHAR(2) UNIQUE NOT NULL,
  name TEXT NOT NULL,
  default_locale TEXT NOT NULL DEFAULT 'fr',
  supported_locales TEXT[] NOT NULL DEFAULT ARRAY['fr'],
  rtl_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  currency_code CHAR(3) NOT NULL DEFAULT 'XOF',
  timezone TEXT NOT NULL DEFAULT 'Africa/Lome',
  admin_levels_schema JSONB NOT NULL DEFAULT '[]'::jsonb,
  config_version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Unités administratives récursives + versionnement historique (BoundaryVersion)
CREATE TABLE IF NOT EXISTS public.administrative_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID NOT NULL REFERENCES public.countries(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.administrative_units(id) ON DELETE SET NULL,
  unit_type TEXT NOT NULL, -- region, prefecture, cercle, departement, commune, canton, village, lga, ward...
  official_code TEXT,
  ltree_path LTREE NOT NULL,
  names_i18n JSONB NOT NULL DEFAULT '{}'::jsonb, -- {"fr": "Danyi", "ee": "Danyigba"}
  data_status TEXT NOT NULL DEFAULT 'officiel' CHECK (data_status IN ('officiel', 'verifie', 'estime', 'declaratif')),
  source_name TEXT NOT NULL DEFAULT 'Référentiel Officiel',
  valid_from DATE NOT NULL DEFAULT CURRENT_DATE,
  valid_to DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_admin_units_ltree ON public.administrative_units USING GIST (ltree_path);

CREATE TABLE IF NOT EXISTS public.boundary_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  administrative_unit_id UUID NOT NULL REFERENCES public.administrative_units(id) ON DELETE CASCADE,
  version_number INT NOT NULL,
  geom GEOMETRY(MultiPolygon, 4326),
  srid INT NOT NULL DEFAULT 4326,
  source_reference TEXT NOT NULL,
  effective_from DATE NOT NULL,
  effective_to DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (administrative_unit_id, version_number)
);

-- 3. Communautés & lieux non strictement administratifs (villages, quartiers, hameaux)
CREATE TABLE IF NOT EXISTS public.community_places (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID NOT NULL REFERENCES public.countries(id) ON DELETE CASCADE,
  parent_unit_id UUID REFERENCES public.administrative_units(id) ON DELETE SET NULL,
  place_type TEXT NOT NULL,
  names_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  geom GEOMETRY(Point, 4326),
  data_status TEXT NOT NULL DEFAULT 'declaratif' CHECK (data_status IN ('officiel', 'verifie', 'estime', 'declaratif')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Espaces numériques territoriaux fédérés (ex: nenyo.africa/tg/danyi)
CREATE TABLE IF NOT EXISTS public.territorial_workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL CHECK (entity_type IN ('country', 'administrative_unit', 'community_place')),
  entity_id UUID NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'suspended', 'archived')),
  module_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Affiliations territoriales multiples (compte global unique)
CREATE TABLE IF NOT EXISTS public.territorial_affiliations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  territory_id UUID NOT NULL,
  affiliation_type TEXT NOT NULL CHECK (affiliation_type IN ('residence', 'origine', 'diaspora', 'organisation', 'suivi')),
  status TEXT NOT NULL DEFAULT 'acceptee' CHECK (status IN ('demandee', 'en_attente', 'acceptee', 'refusee', 'revoquee')),
  visibility TEXT NOT NULL DEFAULT 'prive' CHECK (visibility IN ('public', 'communaute', 'prive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, territory_id, affiliation_type)
);

-- 6. Passeports Numériques des Infrastructures & NENYO Field
CREATE TABLE IF NOT EXISTS public.infrastructure_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  passport_code TEXT UNIQUE NOT NULL, -- ex: NENYO-INF-TG-DNY-001
  territory_id UUID NOT NULL,
  ltree_path LTREE NOT NULL,
  asset_type TEXT NOT NULL,
  name TEXT NOT NULL,
  operator_name TEXT,
  cost_amount NUMERIC(16, 2) DEFAULT 0,
  currency_code CHAR(3) DEFAULT 'XOF',
  geom GEOMETRY(Point, 4326),
  condition_status TEXT NOT NULL DEFAULT 'operationnel' CHECK (condition_status IN ('operationnel', 'maintenance_requise', 'en_chantier', 'hors_service')),
  certification_status TEXT NOT NULL DEFAULT 'declaratif' CHECK (certification_status IN ('declaratif', 'verifie_superviseur', 'officiel')),
  submitted_by UUID,
  verified_by UUID,
  CONSTRAINT chk_sod_infra_verifier CHECK (verified_by IS NULL OR verified_by <> submitted_by),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Paiements PSP Idempotents (NENYO ne conserve jamais les fonds ni les cartes)
CREATE TABLE IF NOT EXISTS public.payment_intents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT UNIQUE NOT NULL,
  user_id UUID NOT NULL,
  territory_id UUID NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('crowdfunding', 'marketplace', 'service', 'location')),
  target_object_id UUID NOT NULL,
  amount NUMERIC(16, 2) NOT NULL CHECK (amount > 0),
  currency_code CHAR(3) NOT NULL DEFAULT 'XOF',
  provider TEXT NOT NULL, -- mixx_yas, flooz, orange_money, mtn_momo, wave, papss, stripe
  provider_reference TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed_by_psp', 'failed', 'expired', 'refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payment_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_intent_id UUID NOT NULL REFERENCES public.payment_intents(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  provider_event_id TEXT UNIQUE NOT NULL,
  signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
  payload JSONB NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Catalogue Open Data & Data Lineage (provenance, période, licence, qualité)
CREATE TABLE IF NOT EXISTS public.datasets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  territory_id UUID NOT NULL,
  title TEXT NOT NULL,
  owner_org TEXT NOT NULL,
  source_reference TEXT NOT NULL,
  license TEXT NOT NULL DEFAULT 'CC-BY-4.0',
  period_label TEXT NOT NULL,
  quality_status TEXT NOT NULL DEFAULT 'verifie' CHECK (quality_status IN ('officiel', 'verifie', 'estime', 'declaratif')),
  sensitivity TEXT NOT NULL DEFAULT 'public' CHECK (sensitivity IN ('public', 'restreint', 'confidentiel')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Journal d'audit logique append-only avec séparation des tâches & motif obligatoire
CREATE TABLE IF NOT EXISTS public.audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  correlation_id UUID NOT NULL DEFAULT gen_random_uuid(),
  actor_id UUID NOT NULL,
  actor_role TEXT NOT NULL,
  territory_scope LTREE,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  decision_reason TEXT,
  outcome TEXT NOT NULL CHECK (outcome IN ('allowed', 'denied', 'escalated')),
  payload_sha256 TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Protection append-only sur audit_events
CREATE OR REPLACE FUNCTION public.prevent_audit_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'audit_events est en lecture seule (append-only)';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_audit_events_immutable ON public.audit_events;
CREATE TRIGGER trg_audit_events_immutable
  BEFORE UPDATE OR DELETE ON public.audit_events
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_mutation();
