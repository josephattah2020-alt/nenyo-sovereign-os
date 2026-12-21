-- NENYO v33.1.0 — Corrective P0/P1 (Contre-audit V33.0.0)
-- Date : 2026-12-21 (corrigé — plus de dates futures)
-- Objectif : Durcir les politiques RLS par propriété (owner_user_id), périmètre territorial et mandat actif,
--            et rendre persistantes les invitations familiales (nenyo_family_invites).
-- Migration 100 % NON DESTRUCTIVE et IDEMPOTENTE.
-- Rollback : DROP TABLE IF EXISTS public.nenyo_family_invites;

-- 1. Colonnes d'appropriation (owner_user_id) sur les tables V31/V32
ALTER TABLE IF EXISTS public.nenyo_admin_delegations ADD COLUMN IF NOT EXISTS owner_user_id uuid DEFAULT auth.uid();
ALTER TABLE IF EXISTS public.nenyo_ad_campaigns ADD COLUMN IF NOT EXISTS owner_user_id uuid DEFAULT auth.uid();
ALTER TABLE IF EXISTS public.nenyo_family_people ADD COLUMN IF NOT EXISTS owner_user_id uuid DEFAULT auth.uid();
ALTER TABLE IF EXISTS public.nenyo_family_relations ADD COLUMN IF NOT EXISTS owner_user_id uuid DEFAULT auth.uid();
ALTER TABLE IF EXISTS public.nenyo_portal_blueprints ADD COLUMN IF NOT EXISTS owner_user_id uuid DEFAULT auth.uid();
ALTER TABLE IF EXISTS public.nenyo_support_tickets ADD COLUMN IF NOT EXISTS owner_user_id uuid DEFAULT auth.uid();
ALTER TABLE IF EXISTS public.nenyo_api_keys ADD COLUMN IF NOT EXISTS owner_user_id uuid DEFAULT auth.uid();

-- 2. Fonction helper de vérification de délégation active & non expirée
CREATE OR REPLACE FUNCTION public.has_active_delegation(target_scope text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.nenyo_admin_delegations d
    WHERE d.owner_user_id = auth.uid()
      AND d.status = 'active'
      AND d.valid_from <= CURRENT_DATE
      AND d.valid_until >= CURRENT_DATE
      AND (d.territory_scope = target_scope OR d.territory_scope = 'continent')
  );
$$;

-- 3. Durcissement RLS : NENYO Family (données sensibles -> propriétaire strict uniquement)
DROP POLICY IF EXISTS "family_people_auth" ON public.nenyo_family_people;
DROP POLICY IF EXISTS "family_people_owner" ON public.nenyo_family_people;
CREATE POLICY "family_people_owner" ON public.nenyo_family_people
  FOR ALL
  USING (auth.uid() = owner_user_id)
  WITH CHECK (auth.uid() = owner_user_id);

DROP POLICY IF EXISTS "family_relations_auth" ON public.nenyo_family_relations;
DROP POLICY IF EXISTS "family_relations_owner" ON public.nenyo_family_relations;
CREATE POLICY "family_relations_owner" ON public.nenyo_family_relations
  FOR ALL
  USING (auth.uid() = owner_user_id)
  WITH CHECK (auth.uid() = owner_user_id);

-- Table persistante des invitations familiales temporaires (72h)
CREATE TABLE IF NOT EXISTS public.nenyo_family_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invite_code text NOT NULL UNIQUE,
  owner_user_id uuid NOT NULL DEFAULT auth.uid(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '72 hours'),
  used_at timestamptz,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'used', 'expired', 'revoked')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.nenyo_family_invites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "family_invites_owner" ON public.nenyo_family_invites;
CREATE POLICY "family_invites_owner" ON public.nenyo_family_invites
  FOR ALL
  USING (auth.uid() = owner_user_id)
  WITH CHECK (auth.uid() = owner_user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.nenyo_family_invites TO authenticated;

-- 4. Durcissement RLS : Délégations administratives (propriétaire/délégant uniquement)
DROP POLICY IF EXISTS "admin_delegations_auth" ON public.nenyo_admin_delegations;
DROP POLICY IF EXISTS "admin_delegations_owner" ON public.nenyo_admin_delegations;
CREATE POLICY "admin_delegations_owner" ON public.nenyo_admin_delegations
  FOR ALL
  USING (auth.uid() = owner_user_id)
  WITH CHECK (auth.uid() = owner_user_id);

-- 5. Durcissement RLS : Blueprints de portails (lecture publique uniquement si 'published', écriture propriétaire ou délégué actif)
DROP POLICY IF EXISTS "portal_blueprints_read" ON public.nenyo_portal_blueprints;
CREATE POLICY "portal_blueprints_read" ON public.nenyo_portal_blueprints
  FOR SELECT
  USING (workflow_status = 'published' OR auth.uid() = owner_user_id OR public.has_active_delegation(territory_id));

DROP POLICY IF EXISTS "portal_blueprints_write" ON public.nenyo_portal_blueprints;
CREATE POLICY "portal_blueprints_write" ON public.nenyo_portal_blueprints
  FOR ALL
  USING (auth.uid() = owner_user_id OR public.has_active_delegation(territory_id))
  WITH CHECK (auth.uid() = owner_user_id OR public.has_active_delegation(territory_id));

-- 6. Durcissement RLS : Campagnes publicitaires (lecture publique si 'active', écriture propriétaire uniquement)
DROP POLICY IF EXISTS "ad_campaigns_read_public" ON public.nenyo_ad_campaigns;
CREATE POLICY "ad_campaigns_read_public" ON public.nenyo_ad_campaigns
  FOR SELECT
  USING (status = 'active' OR auth.uid() = owner_user_id);

DROP POLICY IF EXISTS "ad_campaigns_write_auth" ON public.nenyo_ad_campaigns;
CREATE POLICY "ad_campaigns_write_auth" ON public.nenyo_ad_campaigns
  FOR ALL
  USING (auth.uid() = owner_user_id)
  WITH CHECK (auth.uid() = owner_user_id);

-- 7. Durcissement RLS : Tickets Support & Clés API (propriétaire strict)
DROP POLICY IF EXISTS "support_tickets_auth" ON public.nenyo_support_tickets;
CREATE POLICY "support_tickets_owner" ON public.nenyo_support_tickets
  FOR ALL
  USING (auth.uid() = owner_user_id)
  WITH CHECK (auth.uid() = owner_user_id);

DROP POLICY IF EXISTS "api_keys_auth" ON public.nenyo_api_keys;
CREATE POLICY "api_keys_owner" ON public.nenyo_api_keys
  FOR ALL
  USING (auth.uid() = owner_user_id)
  WITH CHECK (auth.uid() = owner_user_id);
