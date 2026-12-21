-- NENYO v30.3.0 — Lot 2 : NENYO Connect (Introductions avec consentement & pipeline relationnel)
-- Migration NON DESTRUCTIVE et 100 % idempotente.
-- Rollback : DROP TABLE IF EXISTS public.nenyo_connect_introductions;

CREATE TABLE IF NOT EXISTS public.nenyo_connect_introductions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ref_code text NOT NULL UNIQUE,
  requester_name text NOT NULL,
  requester_org text,
  target_name text NOT NULL,
  target_sector text NOT NULL,
  territory_id text NOT NULL,
  objective text NOT NULL,
  context_note text,
  match_score integer NOT NULL DEFAULT 75 CHECK (match_score BETWEEN 0 AND 100),
  match_reasons jsonb NOT NULL DEFAULT '[]'::jsonb,
  pipeline_stage text NOT NULL DEFAULT 'requested'
    CHECK (pipeline_stage IN ('identified', 'proposed', 'requested', 'accepted', 'active', 'closed', 'declined')),
  consent_granted boolean NOT NULL DEFAULT false,
  deadline_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_nenyo_connect_stage ON public.nenyo_connect_introductions(pipeline_stage);
CREATE INDEX IF NOT EXISTS idx_nenyo_connect_territory ON public.nenyo_connect_introductions(territory_id);

ALTER TABLE public.nenyo_connect_introductions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "connect_intro_read_auth" ON public.nenyo_connect_introductions;
CREATE POLICY "connect_intro_read_auth" ON public.nenyo_connect_introductions
  FOR SELECT USING (auth.role() = 'authenticated' OR pipeline_stage IN ('accepted', 'active'));

DROP POLICY IF EXISTS "connect_intro_write_auth" ON public.nenyo_connect_introductions;
CREATE POLICY "connect_intro_write_auth" ON public.nenyo_connect_introductions
  FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

GRANT SELECT ON public.nenyo_connect_introductions TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.nenyo_connect_introductions TO authenticated;
