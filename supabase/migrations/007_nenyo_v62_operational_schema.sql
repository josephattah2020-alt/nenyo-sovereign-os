-- =============================================================================
-- NENYO V6.2 — Schéma Opérationnel Complet Aligné Ingénierie V2
-- Propriété : HorizonXpert
-- Tables opérationnelles, RLS 100 %, SoD strict, Storage & Réconciliation PSP
-- =============================================================================

-- 1. Annuaire des services publics territoriaux
CREATE TABLE IF NOT EXISTS public.public_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id TEXT NOT NULL,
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

-- 2. Projets territoriaux (Cycle de vie 7 étapes, compteur PSP non-dépositaire)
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

-- 3. Preuves de chantier & justificatifs SHA-256 (SoD strict)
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

-- 4. Catalogue économique (Produits, Services, Emplois, Tourisme, B2B)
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

-- 5. Demandes structurées Marché & Services (Devis, Candidatures, Réservations)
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

-- 6. Fil Communauté & Diaspora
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

-- 7. Généalogie familiale privée (Opt-in strict, isolée de tout service financier)
CREATE TABLE IF NOT EXISTS public.genealogy_private_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  relation TEXT NOT NULL,
  origin_locality TEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- ACTIVATION RLS 100 % SUR TOUTES LES TABLES V6.2
-- =============================================================================
ALTER TABLE public.public_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.economy_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.genealogy_private_entries ENABLE ROW LEVEL SECURITY;

-- Lecture publique contrôlée (données territoriales non personnelles)
DROP POLICY IF EXISTS "public_read_services" ON public.public_services;
CREATE POLICY "public_read_services" ON public.public_services FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "public_read_projects" ON public.projects;
CREATE POLICY "public_read_projects" ON public.projects FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "public_read_project_proofs" ON public.project_proofs;
CREATE POLICY "public_read_project_proofs" ON public.project_proofs FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "public_read_economy_listings" ON public.economy_listings;
CREATE POLICY "public_read_economy_listings" ON public.economy_listings FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "public_read_community_posts" ON public.community_posts;
CREATE POLICY "public_read_community_posts" ON public.community_posts FOR SELECT USING (TRUE);

-- Écriture authentifiée (statut forcé 'declared' ou 'pending_verification' à la création)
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

-- Généalogie : STRICTEMENT PRIVÉE (aucun accès tiers, aucun accès financier)
DROP POLICY IF EXISTS "own_all_genealogy" ON public.genealogy_private_entries;
CREATE POLICY "own_all_genealogy" ON public.genealogy_private_entries
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Validation superviseur / collectivité / admin (rôle JWT app_metadata + SoD)
DROP POLICY IF EXISTS "supervisor_update_projects" ON public.projects;
CREATE POLICY "supervisor_update_projects" ON public.projects
  FOR UPDATE USING (
    (auth.jwt() -> 'app_metadata' ->> 'nenyo_role') IN ('collectivite', 'superviseur', 'admin_nenyo')
    AND (submitted_by IS NULL OR submitted_by <> auth.uid())
  );

DROP POLICY IF EXISTS "supervisor_update_listings" ON public.economy_listings;
CREATE POLICY "supervisor_update_listings" ON public.economy_listings
  FOR UPDATE USING (
    (auth.jwt() -> 'app_metadata' ->> 'nenyo_role') IN ('collectivite', 'superviseur', 'admin_nenyo')
    AND (submitted_by IS NULL OR submitted_by <> auth.uid())
  );

-- =============================================================================
-- FONCTION ATOMIQUE DE RÉCONCILIATION WEBHOOK PSP (APPELÉE PAR SERVICE ROLE)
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
  SELECT EXISTS(
    SELECT 1 FROM public.payment_events WHERE idempotency_key = p_idempotency_key
  ) INTO v_already_exists;

  IF v_already_exists THEN
    RETURN jsonb_build_object('status', 'DUPLICATE_IGNORED', 'idempotency_key', p_idempotency_key);
  END IF;

  INSERT INTO public.payment_events (idempotency_key, provider, provider_ref, amount, currency, raw_payload)
  VALUES (p_idempotency_key, p_provider, p_provider_ref, p_amount, p_currency, p_raw_payload);

  UPDATE public.payment_intents
  SET status = 'CONFIRME_WEBHOOK', updated_at = NOW()
  WHERE idempotency_key = p_idempotency_key;

  IF p_project_id IS NOT NULL THEN
    UPDATE public.projects
    SET mobilized_amount = mobilized_amount + p_amount,
        contributors_count = contributors_count + 1,
        updated_at = NOW()
    WHERE id = p_project_id;
  END IF;

  INSERT INTO public.audit_events (actor_role, action, entity_type, entity_id, details)
  VALUES (
    'psp_webhook',
    'PAYMENT_CONFIRMED',
    'projects',
    COALESCE(p_project_id::TEXT, 'unknown'),
    jsonb_build_object('provider', p_provider, 'amount', p_amount, 'currency', p_currency, 'idempotency_key', p_idempotency_key)
  );

  RETURN jsonb_build_object('status', 'CONFIRME_WEBHOOK', 'amount', p_amount, 'currency', p_currency);
END;
$$;
