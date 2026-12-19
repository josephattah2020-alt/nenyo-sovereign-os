-- =============================================================================
-- NENYO V6.0 — Consolidation Canonique & Durcissement Sécurité RLS
-- Propriété : HorizonXpert
-- Corrige les non-conformités critiques identifiées à l'audit V5.2 :
--   1. Activation RLS sur 100 % des tables de la migration 005
--   2. Suppression de la lecture publique USING (TRUE) sur les RFQ B2B (mig 004)
--   3. Statut de provenance explicite (official/verified/declared/estimated/demo)
--   4. Table civic_reports avec idempotency_key + client_version (sync hors-ligne)
--   5. Marquage du référentiel territorial canonique unique
-- =============================================================================

-- 1. Type de provenance explicite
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

-- 2. Dépréciation documentée des tables territoriales doublons (V1-V3) au profit du référentiel canonique V6
COMMENT ON TABLE countries IS 'NENYO V6 CANONICAL: Registre unique des pays et configurations nationales.';
COMMENT ON TABLE administrative_units IS 'NENYO V6 CANONICAL: Hiérarchie administrative unique (remplace entities et territory_nodes).';
COMMENT ON TABLE community_places IS 'NENYO V6 CANONICAL: Villages, quartiers et lieux communautaires distincts des limites administratives.';

-- 3. Table de signalements citoyens idempotents (NENYO Field / Offline Sync V6)
CREATE TABLE IF NOT EXISTS civic_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT NOT NULL UNIQUE,
  client_version INTEGER NOT NULL DEFAULT 1,
  unit_id UUID REFERENCES administrative_units(id) ON DELETE SET NULL,
  submitted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  verified_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  locality TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  provenance_status nenyo_provenance_status NOT NULL DEFAULT 'declared',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT civic_reports_sod_check CHECK (verified_by IS NULL OR verified_by <> submitted_by)
);

-- 4. Activation RLS sur 100 % des tables sensibles (V5 + V6)
ALTER TABLE IF EXISTS countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS administrative_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS boundary_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS community_places ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS territorial_workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS territorial_affiliations ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS infrastructure_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS payment_intents ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS payment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS datasets ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS civic_reports ENABLE ROW LEVEL SECURITY;

-- 5. Correction faille critique RFQ (Migration 004 : suppression de USING (TRUE))
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'b2b_rfq_requests') THEN
    EXECUTE 'DROP POLICY IF EXISTS "rfq_public_read" ON b2b_rfq_requests';
    EXECUTE 'DROP POLICY IF EXISTS "b2b_rfq_public_select" ON b2b_rfq_requests';
    EXECUTE 'ALTER TABLE b2b_rfq_requests ENABLE ROW LEVEL SECURITY';
    EXECUTE 'CREATE POLICY "rfq_authenticated_owner_only" ON b2b_rfq_requests
      FOR SELECT TO authenticated
      USING (auth.uid() = buyer_id OR (auth.jwt() -> ''app_metadata'' ->> ''nenyo_role'') IN (''admin_nenyo'', ''superviseur''))';
  END IF;
END $$;

-- 6. Politiques RLS de référence publique (lecture seule pour les référentiels publics)
DROP POLICY IF EXISTS "countries_public_read" ON countries;
CREATE POLICY "countries_public_read" ON countries FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "admin_units_public_read" ON administrative_units;
CREATE POLICY "admin_units_public_read" ON administrative_units FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "community_places_public_read" ON community_places;
CREATE POLICY "community_places_public_read" ON community_places FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "infra_public_read" ON infrastructure_assets;
CREATE POLICY "infra_public_read" ON infrastructure_assets FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "datasets_public_read" ON datasets;
CREATE POLICY "datasets_public_read" ON datasets FOR SELECT USING (TRUE);

-- 7. Politiques RLS strictes par utilisateur (données privées / financières)
DROP POLICY IF EXISTS "affiliations_self_access" ON territorial_affiliations;
CREATE POLICY "affiliations_self_access" ON territorial_affiliations
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "payment_intents_self_read" ON payment_intents;
CREATE POLICY "payment_intents_self_read" ON payment_intents
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR (auth.jwt() -> 'app_metadata' ->> 'nenyo_role') = 'admin_nenyo');

DROP POLICY IF EXISTS "payment_events_service_only" ON payment_events;
CREATE POLICY "payment_events_service_only" ON payment_events
  FOR SELECT TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'nenyo_role') = 'admin_nenyo');

DROP POLICY IF EXISTS "audit_events_admin_read" ON audit_events;
CREATE POLICY "audit_events_admin_read" ON audit_events
  FOR SELECT TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'nenyo_role') IN ('admin_nenyo', 'superviseur'));

DROP POLICY IF EXISTS "civic_reports_insert_auth" ON civic_reports;
CREATE POLICY "civic_reports_insert_auth" ON civic_reports
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = submitted_by AND provenance_status = 'declared');

DROP POLICY IF EXISTS "civic_reports_read_own_or_verified" ON civic_reports;
CREATE POLICY "civic_reports_read_own_or_verified" ON civic_reports
  FOR SELECT
  USING (
    provenance_status IN ('verified', 'official')
    OR auth.uid() = submitted_by
    OR (auth.jwt() -> 'app_metadata' ->> 'nenyo_role') IN ('admin_nenyo', 'superviseur', 'collectivite')
  );
