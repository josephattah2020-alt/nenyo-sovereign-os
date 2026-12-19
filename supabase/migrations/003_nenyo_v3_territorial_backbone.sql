-- ============================================================================
-- NENYO Sovereign Territorial OS — Migration 003 (V3.0)
-- Ossature Territoriale Polymorphe Universelle (Danyi-First -> 54 Pays)
-- Extensions : ltree, PostGIS GeoJSON, Double-Entry Escrow, Marketplace B2B/B2C,
-- Logistique, Yield Oracle, Proof-of-Impact 3 Nœuds, Gamification & CNPD Togo
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS ltree;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Grammaires administratives souveraines par pays (zéro niveau codé en dur)
CREATE TABLE IF NOT EXISTS public.territory_schemas (
  country_code CHAR(2) PRIMARY KEY,
  country_name TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'FCFA',
  cell_id TEXT NOT NULL,
  levels_json JSONB NOT NULL, -- ex: [{"depth":0,"label":"Pays"},{"depth":1,"label":"Région"},{"depth":2,"label":"Préfecture"},{"depth":3,"label":"Commune"},{"depth":4,"label":"Canton"},{"depth":5,"label":"Village"}]
  cnpd_authority TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Arbre territorial universel (Matérialisé ltree + cycle de vie progressif)
CREATE TABLE IF NOT EXISTS public.territory_nodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code CHAR(2) NOT NULL REFERENCES public.territory_schemas(country_code),
  node_code TEXT NOT NULL UNIQUE,
  ltree_path LTREE NOT NULL UNIQUE,
  subsite_route TEXT NOT NULL UNIQUE,
  depth INT NOT NULL,
  level_label TEXT NOT NULL,
  name TEXT NOT NULL,
  chief_town TEXT,
  lifecycle_status TEXT NOT NULL CHECK (lifecycle_status IN ('ACTIVE', 'PILOT', 'STAGING', 'PLANNED')),
  cell_id TEXT NOT NULL,
  population INT NOT NULL DEFAULT 0,
  budget_fcfa BIGINT NOT NULL DEFAULT 0,
  scorecard NUMERIC(5,2) NOT NULL DEFAULT 0,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  geojson JSONB,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_territory_nodes_ltree_gist ON public.territory_nodes USING GIST (ltree_path);
CREATE INDEX IF NOT EXISTS idx_territory_nodes_status ON public.territory_nodes (lifecycle_status);

-- 3. Table de fermeture (Closure Table) pour agrégation ascendante instantanée
CREATE TABLE IF NOT EXISTS public.territory_closure (
  ancestor_id UUID NOT NULL REFERENCES public.territory_nodes(id) ON DELETE CASCADE,
  descendant_id UUID NOT NULL REFERENCES public.territory_nodes(id) ON DELETE CASCADE,
  depth_diff INT NOT NULL,
  PRIMARY KEY (ancestor_id, descendant_id)
);

-- 4. Comptabilité Escrow en Partie Double (Double-Entry Ledger)
CREATE TABLE IF NOT EXISTS public.escrow_ledger_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tx_ref TEXT NOT NULL,
  territory_path LTREE NOT NULL,
  account_code TEXT NOT NULL,
  entry_side TEXT NOT NULL CHECK (entry_side IN ('DEBIT', 'CREDIT')),
  amount BIGINT NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'FCFA',
  payment_rail TEXT NOT NULL,
  description TEXT NOT NULL,
  sha256_receipt TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Attestations Proof-of-Impact 3 Nœuds Indépendants
CREATE TABLE IF NOT EXISTS public.proof_node_attestations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proof_sha256 TEXT NOT NULL,
  validator_node TEXT NOT NULL CHECK (validator_node IN ('NENYO_CORE', 'UNIVERSITE_LOME', 'PREFECTURE_DANYI', 'EXTERNAL_AUDITOR')),
  signature_ecdsa TEXT NOT NULL,
  attested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Marketplace B2C / B2B + Facturation NIF/RCCM + Logistique
CREATE TABLE IF NOT EXISTS public.marketplace_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  territory_path LTREE NOT NULL,
  vendor_name TEXT NOT NULL,
  vendor_nif TEXT,
  vendor_rccm TEXT,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  unit_price BIGINT NOT NULL,
  b2b_moq INT NOT NULL DEFAULT 10,
  b2b_unit_price BIGINT NOT NULL,
  stock_qty INT NOT NULL DEFAULT 0,
  origin_village TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.b2b_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT NOT NULL UNIQUE,
  territory_path LTREE NOT NULL,
  seller_name TEXT NOT NULL,
  seller_nif TEXT NOT NULL,
  seller_rccm TEXT NOT NULL,
  buyer_name TEXT NOT NULL,
  buyer_nif TEXT,
  total_ht BIGINT NOT NULL,
  tva_amount BIGINT NOT NULL DEFAULT 0,
  total_ttc BIGINT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'FCFA',
  sha256_signature TEXT NOT NULL,
  qr_payload TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.logistics_shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_code TEXT NOT NULL UNIQUE,
  territory_path LTREE NOT NULL,
  carrier_mode TEXT NOT NULL CHECK (carrier_mode IN ('MOTO_LOCAL', 'BUS_REGIONAL', 'DHL_EXPRESS', 'FEDEX_INTL')),
  carrier_name TEXT NOT NULL,
  origin_label TEXT NOT NULL,
  destination_label TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('COLLECTED', 'IN_TRANSIT', 'CUSTOMS', 'DELIVERED')),
  eta_label TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Yield Oracle (Sentinel-2 NDVI/SWI + IoT Sol + Météo ACMAD)
CREATE TABLE IF NOT EXISTS public.yield_oracle_readings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  territory_path LTREE NOT NULL,
  crop_name TEXT NOT NULL,
  ndvi_index NUMERIC(4,2) NOT NULL,
  swi_moisture NUMERIC(4,2) NOT NULL,
  soil_iot_pct NUMERIC(5,2) NOT NULL,
  acmad_rain_forecast TEXT NOT NULL,
  yield_j90_tons_ha NUMERIC(5,2) NOT NULL,
  optimal_price_fcfa_kg INT NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Gamification Villages & Conformité CNPD Togo
CREATE TABLE IF NOT EXISTS public.cnpd_consent_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  citizen_did TEXT NOT NULL,
  country_code CHAR(2) NOT NULL,
  consent_analytics BOOLEAN NOT NULL DEFAULT FALSE,
  consent_biometrics BOOLEAN NOT NULL DEFAULT TRUE,
  consent_diaspora_directory BOOLEAN NOT NULL DEFAULT TRUE,
  retention_days INT NOT NULL DEFAULT 1095,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Politiques Zero-Trust ABAC scopées par ltree (RLS)
ALTER TABLE public.territory_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escrow_ledger_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.b2b_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cnpd_consent_audit ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS territory_nodes_public_read ON public.territory_nodes;
CREATE POLICY territory_nodes_public_read ON public.territory_nodes
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS abac_ltree_invoice_scope ON public.b2b_invoices;
CREATE POLICY abac_ltree_invoice_scope ON public.b2b_invoices
  FOR SELECT USING (
    COALESCE(current_setting('request.jwt.claims', true)::jsonb->>'scope_ltree', 'af') = 'af'
    OR territory_path <@ (current_setting('request.jwt.claims', true)::jsonb->>'scope_ltree')::ltree
  );

-- 10. Amorçage Danyi-First (Togo) & Schéma Mali
INSERT INTO public.territory_schemas (country_code, country_name, currency, cell_id, levels_json, cnpd_authority)
VALUES
  ('TG', 'République Togolaise', 'FCFA', 'cell-wa-tg-01',
   '[{"depth":0,"label":"Pays"},{"depth":1,"label":"Région"},{"depth":2,"label":"Préfecture"},{"depth":3,"label":"Commune"},{"depth":4,"label":"Canton"},{"depth":5,"label":"Village"}]'::jsonb,
   'IPDCP / CNPD Togo (Loi n° 2019-014)'),
  ('ML', 'République du Mali', 'FCFA', 'cell-wa-ml-01',
   '[{"depth":0,"label":"Pays"},{"depth":1,"label":"Région"},{"depth":2,"label":"Cercle"},{"depth":3,"label":"Commune"},{"depth":4,"label":"Village / Quartier"}]'::jsonb,
   'APDP Mali (Loi n° 2013-015)')
ON CONFLICT (country_code) DO NOTHING;
