-- NENYO v32.0.0 — Directive Maître V2.0 (Lot D : Workspaces par profil + Section 10 : Support & Trust, Developer Ecosystem)
-- Migration NON DESTRUCTIVE et 100 % idempotente.
-- Rollback : DROP TABLE IF EXISTS public.nenyo_api_keys, public.nenyo_support_tickets, public.nenyo_persona_preferences;

-- Lot D : Préférences et contexte actif par profil / persona
CREATE TABLE IF NOT EXISTS public.nenyo_persona_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  active_persona text NOT NULL CHECK (active_persona IN (
    'visitor', 'citizen', 'diaspora', 'learner', 'candidate', 'expert',
    'seller', 'producer', 'provider', 'carrier', 'enterprise', 'ngo',
    'institution', 'investor', 'auditor', 'media', 'advertiser', 'researcher', 'admin_delegate'
  )),
  territory_scope text NOT NULL DEFAULT 'tg-danyi',
  plan_tier text NOT NULL DEFAULT 'free' CHECK (plan_tier IN ('free', 'pro', 'institution', 'enterprise')),
  pinned_modules_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_persona_prefs_user ON public.nenyo_persona_preferences(user_id);
ALTER TABLE public.nenyo_persona_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "persona_prefs_own" ON public.nenyo_persona_preferences;
CREATE POLICY "persona_prefs_own" ON public.nenyo_persona_preferences
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.nenyo_persona_preferences TO authenticated;

-- Section 10 : Support & Trust (tickets, litiges, signalements, recours)
CREATE TABLE IF NOT EXISTS public.nenyo_support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ref_code text NOT NULL UNIQUE,
  category text NOT NULL CHECK (category IN ('support', 'dispute', 'report', 'appeal', 'privacy')),
  subject text NOT NULL,
  description text NOT NULL,
  territory_scope text NOT NULL DEFAULT 'continent',
  priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'critical')),
  sla_hours integer NOT NULL DEFAULT 48 CHECK (sla_hours > 0),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'awaiting_user', 'resolved', 'escalated')),
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON public.nenyo_support_tickets(status);
ALTER TABLE public.nenyo_support_tickets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "support_tickets_auth" ON public.nenyo_support_tickets;
CREATE POLICY "support_tickets_auth" ON public.nenyo_support_tickets
  FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

GRANT SELECT, INSERT, UPDATE ON public.nenyo_support_tickets TO authenticated;

-- Section 10 : Developer Ecosystem (clés API à périmètre borné, jamais stockées en clair)
CREATE TABLE IF NOT EXISTS public.nenyo_api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key_label text NOT NULL,
  key_prefix text NOT NULL,
  environment text NOT NULL DEFAULT 'sandbox' CHECK (environment IN ('sandbox', 'production')),
  scopes_json jsonb NOT NULL DEFAULT '["territories:read"]'::jsonb,
  quota_daily integer NOT NULL DEFAULT 1000 CHECK (quota_daily > 0),
  requests_today integer NOT NULL DEFAULT 0 CHECK (requests_today >= 0),
  webhook_url text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);

ALTER TABLE public.nenyo_api_keys ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "api_keys_auth" ON public.nenyo_api_keys;
CREATE POLICY "api_keys_auth" ON public.nenyo_api_keys
  FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

GRANT SELECT, INSERT, UPDATE, DELETE ON public.nenyo_api_keys TO authenticated;
