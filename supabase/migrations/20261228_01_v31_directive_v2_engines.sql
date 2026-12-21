-- NENYO v31.0.0 — Directive Maître V2.0 (Lots B, C, E, F)
-- Migration NON DESTRUCTIVE et 100 % idempotente.
-- Rollback : DROP TABLE IF EXISTS public.nenyo_family_relations, public.nenyo_family_people, public.nenyo_ad_campaigns, public.nenyo_admin_delegations, public.nenyo_portal_blueprints;

-- Lot B : Kits éditoriaux préconfigurés par portail
CREATE TABLE IF NOT EXISTS public.nenyo_portal_blueprints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  territory_id text NOT NULL,
  territory_level text NOT NULL CHECK (territory_level IN ('village', 'canton', 'commune', 'prefecture', 'region', 'country', 'subregion', 'continent')),
  version integer NOT NULL DEFAULT 1,
  blocks_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  workflow_status text NOT NULL DEFAULT 'draft' CHECK (workflow_status IN ('draft', 'validated', 'published', 'archived')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_portal_blueprints_territory ON public.nenyo_portal_blueprints(territory_id);
ALTER TABLE public.nenyo_portal_blueprints ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "portal_blueprints_read" ON public.nenyo_portal_blueprints;
CREATE POLICY "portal_blueprints_read" ON public.nenyo_portal_blueprints
  FOR SELECT USING (workflow_status = 'published' OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "portal_blueprints_write" ON public.nenyo_portal_blueprints;
CREATE POLICY "portal_blueprints_write" ON public.nenyo_portal_blueprints
  FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

GRANT SELECT ON public.nenyo_portal_blueprints TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.nenyo_portal_blueprints TO authenticated;

-- Lot C : Délégations administratives bornées, datées et révocables
CREATE TABLE IF NOT EXISTS public.nenyo_admin_delegations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ref_code text NOT NULL UNIQUE,
  delegator_name text NOT NULL,
  delegate_name text NOT NULL,
  role_title text NOT NULL,
  territory_scope text NOT NULL,
  modules_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  actions_json jsonb NOT NULL DEFAULT '["read","create","edit"]'::jsonb,
  valid_from date NOT NULL DEFAULT CURRENT_DATE,
  valid_until date NOT NULL,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked')),
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.nenyo_admin_delegations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_delegations_auth" ON public.nenyo_admin_delegations;
CREATE POLICY "admin_delegations_auth" ON public.nenyo_admin_delegations
  FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

GRANT SELECT, INSERT, UPDATE, DELETE ON public.nenyo_admin_delegations TO authenticated;

-- Lot E : Moteur publicitaire natif & éthique
CREATE TABLE IF NOT EXISTS public.nenyo_ad_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ref_code text NOT NULL UNIQUE,
  advertiser_name text NOT NULL,
  campaign_title text NOT NULL,
  placement text NOT NULL CHECK (placement IN ('hero_sponsored', 'editorial_banner', 'side_block', 'sponsored_card', 'event_agenda', 'partner_footer')),
  territory_scope text NOT NULL DEFAULT 'continent',
  budget_xof bigint NOT NULL DEFAULT 0 CHECK (budget_xof >= 0),
  impressions bigint NOT NULL DEFAULT 0,
  clicks bigint NOT NULL DEFAULT 0,
  disclosure_badge text NOT NULL DEFAULT 'Publicité / Sponsorisé',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'approved', 'scheduled', 'active', 'paused', 'closed')),
  start_date date,
  end_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.nenyo_ad_campaigns ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ad_campaigns_read_public" ON public.nenyo_ad_campaigns;
CREATE POLICY "ad_campaigns_read_public" ON public.nenyo_ad_campaigns
  FOR SELECT USING (status = 'active' OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "ad_campaigns_write_auth" ON public.nenyo_ad_campaigns;
CREATE POLICY "ad_campaigns_write_auth" ON public.nenyo_ad_campaigns
  FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

GRANT SELECT ON public.nenyo_ad_campaigns TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.nenyo_ad_campaigns TO authenticated;

-- Lot F : NENYO Family (Généalogie avancée, privée par défaut pour les personnes vivantes)
CREATE TABLE IF NOT EXISTS public.nenyo_family_people (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_code text NOT NULL UNIQUE,
  display_name text NOT NULL,
  generation integer NOT NULL DEFAULT 0,
  origin_territory text,
  life_status text NOT NULL DEFAULT 'living' CHECK (life_status IN ('living', 'deceased', 'unknown')),
  privacy_level text NOT NULL DEFAULT 'private' CHECK (privacy_level IN ('private', 'family', 'consent_shared')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.nenyo_family_relations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_person_code text NOT NULL,
  to_person_code text NOT NULL,
  relation_type text NOT NULL CHECK (relation_type IN ('parent', 'child', 'sibling', 'union', 'adoption', 'declared_kin')),
  certainty_status text NOT NULL DEFAULT 'declared' CHECK (certainty_status IN ('declared', 'documented', 'corroborated', 'contested')),
  source_note text,
  consent_granted boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.nenyo_family_people ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nenyo_family_relations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "family_people_auth" ON public.nenyo_family_people;
CREATE POLICY "family_people_auth" ON public.nenyo_family_people
  FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "family_relations_auth" ON public.nenyo_family_relations;
CREATE POLICY "family_relations_auth" ON public.nenyo_family_relations
  FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

GRANT SELECT, INSERT, UPDATE, DELETE ON public.nenyo_family_people TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.nenyo_family_relations TO authenticated;
