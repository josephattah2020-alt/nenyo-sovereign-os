-- NENYO v30.2.0 — Lot 1 : Consolidation canonique, NENYO Studio SQL & Dictionnaire Intelligence
-- Migration NON DESTRUCTIVE (aucune table ni donnée existante supprimée).
-- Rollback : DROP VIEW IF EXISTS public.v_canonical_civic_reports, public.v_canonical_logistics_shipments, public.v_canonical_territorial_workspaces;
--            DROP TABLE IF EXISTS public.nenyo_indicator_dictionary, public.nenyo_studio_configs;

CREATE TABLE IF NOT EXISTS public.nenyo_studio_configs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  config_key text NOT NULL UNIQUE DEFAULT 'global_default',
  version integer NOT NULL DEFAULT 1,
  countries_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  modules_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  prefecture_threshold_xof bigint NOT NULL DEFAULT 5000000 CHECK (prefecture_threshold_xof >= 0),
  workflow_status text NOT NULL DEFAULT 'draft' CHECK (workflow_status IN ('draft', 'validated', 'published', 'archived')),
  previous_version_id uuid REFERENCES public.nenyo_studio_configs(id) ON DELETE SET NULL,
  updated_by text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_nenyo_studio_configs_status ON public.nenyo_studio_configs(workflow_status);

ALTER TABLE public.nenyo_studio_configs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "studio_configs_read_all" ON public.nenyo_studio_configs;
CREATE POLICY "studio_configs_read_all" ON public.nenyo_studio_configs
  FOR SELECT USING (workflow_status = 'published' OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "studio_configs_write_auth" ON public.nenyo_studio_configs;
CREATE POLICY "studio_configs_write_auth" ON public.nenyo_studio_configs
  FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

GRANT SELECT ON public.nenyo_studio_configs TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.nenyo_studio_configs TO authenticated;

-- Dictionnaire d'indicateurs canonique (NENYO Intelligence)
CREATE TABLE IF NOT EXISTS public.nenyo_indicator_dictionary (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  label text NOT NULL,
  domain text NOT NULL,
  formula text,
  unit text NOT NULL,
  frequency text NOT NULL DEFAULT 'monthly',
  source_name text NOT NULL,
  period_label text,
  data_kind text NOT NULL DEFAULT 'observed' CHECK (data_kind IN ('observed', 'estimated', 'projected')),
  quality_score integer CHECK (quality_score BETWEEN 0 AND 100),
  visibility text NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'institutional', 'admin')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.nenyo_indicator_dictionary ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "indicator_dict_read_public" ON public.nenyo_indicator_dictionary;
CREATE POLICY "indicator_dict_read_public" ON public.nenyo_indicator_dictionary
  FOR SELECT USING (visibility = 'public' OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "indicator_dict_write_auth" ON public.nenyo_indicator_dictionary;
CREATE POLICY "indicator_dict_write_auth" ON public.nenyo_indicator_dictionary
  FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

GRANT SELECT ON public.nenyo_indicator_dictionary TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.nenyo_indicator_dictionary TO authenticated;

-- Vues canoniques protégées (idempotentes même si une migration historique n'est pas encore appliquée)
DO $$
BEGIN
  IF to_regclass('public.civic_reports') IS NOT NULL THEN
    EXECUTE 'CREATE OR REPLACE VIEW public.v_canonical_civic_reports AS SELECT *, ''civic_reports''::text AS canonical_source FROM public.civic_reports';
  END IF;
  IF to_regclass('public.logistics_shipments') IS NOT NULL THEN
    EXECUTE 'CREATE OR REPLACE VIEW public.v_canonical_logistics_shipments AS SELECT *, ''logistics_shipments''::text AS canonical_source FROM public.logistics_shipments';
  END IF;
  IF to_regclass('public.territorial_workspaces') IS NOT NULL THEN
    EXECUTE 'CREATE OR REPLACE VIEW public.v_canonical_territorial_workspaces AS SELECT *, ''territorial_workspaces''::text AS canonical_source FROM public.territorial_workspaces';
  END IF;
END $$;
