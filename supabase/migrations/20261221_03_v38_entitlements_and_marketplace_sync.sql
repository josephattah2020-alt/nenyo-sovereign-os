-- NENYO v38.0.0 — Lot 2b (Persistance SQL unifiée 12 Marketplaces) & Lot 3 (Droits/Abonnements serveur)
-- Migration idempotente, non destructive.
-- Rollback manuel (si nécessaire) :
--   DROP TABLE IF EXISTS public.nenyo_entitlements;
--   DROP TABLE IF EXISTS public.nenyo_marketplace_records;

CREATE TABLE IF NOT EXISTS public.nenyo_marketplace_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  market_id text NOT NULL,
  title text NOT NULL,
  actor_name text NOT NULL DEFAULT 'Acteur NENYO',
  estimated_fcfa bigint NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived', 'pending_review')),
  payload_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_nenyo_marketplace_records_market
  ON public.nenyo_marketplace_records (market_id, created_at DESC);

ALTER TABLE public.nenyo_marketplace_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "nenyo_mr_public_read" ON public.nenyo_marketplace_records;
CREATE POLICY "nenyo_mr_public_read" ON public.nenyo_marketplace_records
  FOR SELECT USING (status = 'published' OR auth.uid() = owner_user_id);

DROP POLICY IF EXISTS "nenyo_mr_owner_insert" ON public.nenyo_marketplace_records;
CREATE POLICY "nenyo_mr_owner_insert" ON public.nenyo_marketplace_records
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND (owner_user_id IS NULL OR owner_user_id = auth.uid()));

DROP POLICY IF EXISTS "nenyo_mr_owner_update" ON public.nenyo_marketplace_records;
CREATE POLICY "nenyo_mr_owner_update" ON public.nenyo_marketplace_records
  FOR UPDATE USING (auth.uid() = owner_user_id) WITH CHECK (auth.uid() = owner_user_id);

DROP POLICY IF EXISTS "nenyo_mr_owner_delete" ON public.nenyo_marketplace_records;
CREATE POLICY "nenyo_mr_owner_delete" ON public.nenyo_marketplace_records
  FOR DELETE USING (auth.uid() = owner_user_id);

CREATE TABLE IF NOT EXISTS public.nenyo_entitlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  persona_key text NOT NULL DEFAULT 'citizen',
  plan_tier text NOT NULL DEFAULT 'free' CHECK (plan_tier IN ('free', 'pro', 'coop_ong', 'institution')),
  quota_listings integer NOT NULL DEFAULT 5,
  quota_rfq integer NOT NULL DEFAULT 10,
  quota_ai_generations integer NOT NULL DEFAULT 15,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'requested', 'suspended')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_nenyo_entitlements_user
  ON public.nenyo_entitlements (user_id, updated_at DESC);

ALTER TABLE public.nenyo_entitlements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "nenyo_ent_owner_read" ON public.nenyo_entitlements;
CREATE POLICY "nenyo_ent_owner_read" ON public.nenyo_entitlements
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "nenyo_ent_owner_request" ON public.nenyo_entitlements;
CREATE POLICY "nenyo_ent_owner_request" ON public.nenyo_entitlements
  FOR INSERT WITH CHECK (auth.uid() = user_id AND status = 'requested');
