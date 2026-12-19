-- ============================================================================
-- NENYO OS V1.0 — SCHÉMA SOUVERAIN POSTGRESQL / POSTGIS (ISOLÉ PAR PAYS)
-- Compatible Supabase, PostgreSQL 15+ auto-hébergé État, et Kubernetes.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
-- Activer PostGIS si disponible sur l'instance souveraine :
-- CREATE EXTENSION IF NOT EXISTS "postgis";

-- 1. Instances souveraines (NENYO Replicator multi-pays)
CREATE TABLE IF NOT EXISTS sovereign_instances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  country_code VARCHAR(4) UNIQUE NOT NULL,
  country_name TEXT NOT NULL,
  currency_code VARCHAR(6) NOT NULL DEFAULT 'XOF',
  default_locale VARCHAR(8) NOT NULL DEFAULT 'fr',
  hierarchy_labels JSONB NOT NULL,
  primary_color VARCHAR(16) NOT NULL DEFAULT '#5B2D8E',
  status VARCHAR(24) NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Types d'entités territoriales dynamiques (zéro structure figée)
CREATE TABLE IF NOT EXISTS entity_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instance_id UUID NOT NULL REFERENCES sovereign_instances(id) ON DELETE CASCADE,
  code VARCHAR(32) NOT NULL,
  label TEXT NOT NULL,
  level_order INT NOT NULL,
  UNIQUE(instance_id, code)
);

-- 3. Entités territoriales (Pays -> Région -> Préfecture/Cercle -> Commune -> Canton -> Village)
CREATE TABLE IF NOT EXISTS entities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instance_id UUID NOT NULL REFERENCES sovereign_instances(id) ON DELETE CASCADE,
  entity_type_id UUID NOT NULL REFERENCES entity_types(id),
  parent_id UUID REFERENCES entities(id) ON DELETE SET NULL,
  code VARCHAR(48) UNIQUE NOT NULL,
  name TEXT NOT NULL,
  population INT DEFAULT 0,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  geojson JSONB,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Identités Citoyennes Souveraines (DID + 14 rôles RBAC + KYC 1-3 + Trust Score)
CREATE TABLE IF NOT EXISTS citizen_identities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_user_id UUID UNIQUE,
  instance_id UUID NOT NULL REFERENCES sovereign_instances(id),
  entity_id UUID REFERENCES entities(id),
  did TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'citizen',
  kyc_level SMALLINT NOT NULL DEFAULT 1 CHECK (kyc_level BETWEEN 1 AND 3),
  trust_score SMALLINT NOT NULL DEFAULT 50 CHECK (trust_score BETWEEN 0 AND 100),
  ux_level SMALLINT NOT NULL DEFAULT 2 CHECK (ux_level BETWEEN 1 AND 4),
  preferred_lang VARCHAR(8) NOT NULL DEFAULT 'fr',
  phone_e164 TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Projets de Crowdfunding Territorial + Smart Escrow
CREATE TABLE IF NOT EXISTS crowdfunding_projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instance_id UUID NOT NULL REFERENCES sovereign_instances(id),
  entity_id UUID NOT NULL REFERENCES entities(id),
  title TEXT NOT NULL,
  category VARCHAR(40) NOT NULL,
  summary TEXT NOT NULL,
  target_amount BIGINT NOT NULL CHECK (target_amount > 0),
  raised_amount BIGINT NOT NULL DEFAULT 0,
  escrow_locked BIGINT NOT NULL DEFAULT 0,
  escrow_released BIGINT NOT NULL DEFAULT 0,
  beneficiaries INT NOT NULL DEFAULT 0,
  sroi_ratio NUMERIC(5,2) DEFAULT 3.20,
  status VARCHAR(24) NOT NULL DEFAULT 'active',
  created_by UUID REFERENCES citizen_identities(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Registre cryptographique Proof-of-Impact (chaîne SHA-256 vérifiable)
CREATE TABLE IF NOT EXISTS proof_of_impact_ledger (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES crowdfunding_projects(id) ON DELETE CASCADE,
  milestone_title TEXT NOT NULL,
  description TEXT NOT NULL,
  sha256_hash CHAR(64) NOT NULL,
  prev_hash CHAR(64) NOT NULL,
  gps_lat DOUBLE PRECISION,
  gps_lng DOUBLE PRECISION,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_by UUID REFERENCES citizen_identities(id),
  community_verifications INT NOT NULL DEFAULT 0,
  status VARCHAR(24) NOT NULL DEFAULT 'verified'
);

-- 7. Signalements Citoyens Géolocalisés (avec support anonyme)
CREATE TABLE IF NOT EXISTS civic_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instance_id UUID NOT NULL REFERENCES sovereign_instances(id),
  entity_id UUID REFERENCES entities(id),
  category VARCHAR(32) NOT NULL,
  severity VARCHAR(16) NOT NULL DEFAULT 'medium',
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  reporter_id UUID REFERENCES citizen_identities(id),
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  evidence_sha256 CHAR(64),
  status VARCHAR(24) NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Transactions Wallet & Mobile Money (Tmoney, Flooz, Orange, MTN, Wave, Stripe)
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instance_id UUID NOT NULL REFERENCES sovereign_instances(id),
  citizen_id UUID REFERENCES citizen_identities(id),
  project_id UUID REFERENCES crowdfunding_projects(id),
  rail VARCHAR(32) NOT NULL,
  tx_type VARCHAR(24) NOT NULL,
  gross_amount BIGINT NOT NULL,
  platform_fee BIGINT NOT NULL DEFAULT 0,
  net_amount BIGINT NOT NULL,
  currency VARCHAR(6) NOT NULL DEFAULT 'XOF',
  external_ref TEXT,
  receipt_sha256 CHAR(64) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'confirmed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Console Feature Flags par territoire
CREATE TABLE IF NOT EXISTS feature_flags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instance_id UUID NOT NULL REFERENCES sovereign_instances(id) ON DELETE CASCADE,
  module_key VARCHAR(48) NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(instance_id, module_key)
);

-- Row-Level Security (RLS) activé par défaut
ALTER TABLE sovereign_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE crowdfunding_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE proof_of_impact_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE civic_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE feature_flags ENABLE ROW LEVEL SECURITY;
