-- ============================================================================
-- NENYO SOVEREIGN OS V6.4.0 — MISE À JOUR SUPABASE (ÉCOSYSTÈME COMPLET)
-- Propriété officielle : HorizonXpert
-- À exécuter dans Supabase -> SQL Editor (idempotent, sûr après le bootstrap)
-- Correctif : project_contributions.project_id en UUID (aligné sur projects.id)
--             + extension des 10 catégories NENYO MARKETS sur economy_listings
-- ============================================================================

-- 1. Personnalisation des portails territoriaux & Feature Flags par entité
ALTER TABLE public.administrative_units
  ADD COLUMN IF NOT EXISTS is_traditional BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS portal_theme JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS feature_flags JSONB NOT NULL DEFAULT '{"crowdfunding":true,"marketplace":true,"infrastructures":true,"publicServices":true,"community":true,"family":true,"media":true,"events":true,"resources":true}'::jsonb,
  ADD COLUMN IF NOT EXISTS history_text TEXT;

-- 2. Publication multi-territoriale (1 enregistrement, plusieurs portails) & 10 marchés
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS related_unit_ids TEXT[] NOT NULL DEFAULT '{}';

ALTER TABLE public.economy_listings
  ADD COLUMN IF NOT EXISTS related_unit_ids TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS publication_type TEXT DEFAULT 'vente';

ALTER TABLE public.economy_listings
  DROP CONSTRAINT IF EXISTS economy_listings_category_check;

ALTER TABLE public.economy_listings
  ADD CONSTRAINT economy_listings_category_check
  CHECK (category IN (
    'product', 'service', 'job', 'real_estate', 'land',
    'agriculture', 'artisan', 'tourism', 'tender', 'opportunity'
  ));

ALTER TABLE public.community_posts
  ADD COLUMN IF NOT EXISTS related_unit_ids TEXT[] NOT NULL DEFAULT '{}';

-- 3. Contributions projet (7 formes : financière PSP + matérielle + expertise + ...)
CREATE TABLE IF NOT EXISTS public.project_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  contributor_id UUID REFERENCES auth.users(id),
  contributor_name TEXT NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  contribution_type TEXT NOT NULL CHECK (contribution_type IN (
    'financiere', 'materielle', 'professionnelle', 'intellectuelle',
    'relationnelle', 'humaine', 'commerciale'
  )),
  amount NUMERIC(14,2),
  currency TEXT DEFAULT 'FCFA',
  description TEXT NOT NULL,
  message TEXT,
  provider TEXT,
  status TEXT NOT NULL DEFAULT 'ENGAGEMENT_DECLARE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Modules transversaux : Événements, Médias & Ressources territoriales
CREATE TABLE IF NOT EXISTS public.territorial_events (
  id TEXT PRIMARY KEY,
  unit_id TEXT NOT NULL REFERENCES public.administrative_units(id),
  related_unit_ids TEXT[] NOT NULL DEFAULT '{}',
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'reunion',
  date_label TEXT NOT NULL,
  location TEXT NOT NULL,
  organizer TEXT NOT NULL,
  summary TEXT NOT NULL,
  attendees_count INTEGER NOT NULL DEFAULT 1,
  provenance_status nenyo_provenance_status NOT NULL DEFAULT 'declared',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.territorial_media (
  id TEXT PRIMARY KEY,
  unit_id TEXT NOT NULL REFERENCES public.administrative_units(id),
  related_unit_ids TEXT[] NOT NULL DEFAULT '{}',
  title TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'article',
  editorial_source TEXT NOT NULL DEFAULT 'communautaire',
  author_or_station TEXT NOT NULL,
  duration_or_read_time TEXT,
  summary TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.territorial_resources (
  id TEXT PRIMARY KEY,
  unit_id TEXT NOT NULL REFERENCES public.administrative_units(id),
  related_unit_ids TEXT[] NOT NULL DEFAULT '{}',
  name TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  locality TEXT NOT NULL,
  description TEXT NOT NULL,
  availability_note TEXT,
  provenance_status nenyo_provenance_status NOT NULL DEFAULT 'declared',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. NENYO FAMILY — Généalogie strictement privée par défaut (RLS propriétaire)
CREATE TABLE IF NOT EXISTS public.family_members (
  id TEXT PRIMARY KEY,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  traditional_name TEXT,
  generation SMALLINT NOT NULL DEFAULT 3,
  relation_kind TEXT NOT NULL DEFAULT 'fratrie',
  relation_label TEXT NOT NULL,
  lineage TEXT NOT NULL DEFAULT 'paternelle',
  parent_id TEXT,
  birth_year TEXT,
  death_year TEXT,
  origin_unit_id TEXT REFERENCES public.administrative_units(id),
  is_living BOOLEAN NOT NULL DEFAULT TRUE,
  is_minor BOOLEAN NOT NULL DEFAULT FALSE,
  privacy TEXT NOT NULL DEFAULT 'prive_famille',
  biography TEXT,
  source_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. RLS 100 % sur toutes les nouvelles tables
ALTER TABLE public.project_contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.territorial_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.territorial_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.territorial_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_contributions" ON public.project_contributions;
CREATE POLICY "public_read_contributions" ON public.project_contributions FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "auth_insert_contributions" ON public.project_contributions;
CREATE POLICY "auth_insert_contributions" ON public.project_contributions FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "public_read_events" ON public.territorial_events;
CREATE POLICY "public_read_events" ON public.territorial_events FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "auth_insert_events" ON public.territorial_events;
CREATE POLICY "auth_insert_events" ON public.territorial_events FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "public_read_media" ON public.territorial_media;
CREATE POLICY "public_read_media" ON public.territorial_media FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "auth_insert_media" ON public.territorial_media;
CREATE POLICY "auth_insert_media" ON public.territorial_media FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "public_read_resources" ON public.territorial_resources;
CREATE POLICY "public_read_resources" ON public.territorial_resources FOR SELECT USING (TRUE);

-- Protection stricte NENYO FAMILY : seul le propriétaire lit/modifie son arbre privé
DROP POLICY IF EXISTS "owner_all_family" ON public.family_members;
CREATE POLICY "owner_all_family" ON public.family_members
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- 7. Seed complet des 6 Cantons et 9 Villages pilotes de la Préfecture de Danyi
INSERT INTO public.administrative_units
  (id, country_iso2, parent_id, level_code, level_label, is_traditional, name, slug, chef_lieu, lat, lng, summary, portal_theme)
VALUES
  ('tg-danyi-1-atigba', 'TG', 'tg-danyi-1', 'canton', 'Canton', TRUE, 'Canton d''Atigba', 'tg/danyi/danyi-1/atigba', 'Atigba', 7.2240, 0.6780, 'Canton central de Danyi 1 abritant Danyi-Apéyémé et Atigba.', '{"accentColor":"#4F46E5"}'::jsonb),
  ('tg-danyi-1-yikpa', 'TG', 'tg-danyi-1', 'canton', 'Canton', TRUE, 'Canton de Yikpa', 'tg/danyi/danyi-1/yikpa', 'Yikpa-Dzigbé', 7.2450, 0.6520, 'Canton frontalier renommé pour les cascades de Yikpa.', '{"accentColor":"#0284C7"}'::jsonb),
  ('tg-danyi-1-kakpa', 'TG', 'tg-danyi-1', 'canton', 'Canton', TRUE, 'Canton de Kakpa', 'tg/danyi/danyi-1/kakpa', 'Kakpa', 7.2030, 0.6950, 'Canton accueillant Dzogbégan, son monastère et ses plantations de café.', '{"accentColor":"#B45309"}'::jsonb),
  ('tg-danyi-2-elavagnon', 'TG', 'tg-danyi-2', 'canton', 'Canton', TRUE, 'Canton de Danyi-Elavagnon', 'tg/danyi/danyi-2/elavagnon', 'Danyi-Elavagnon', 7.1680, 0.7210, 'Canton chef-lieu de Danyi 2, englobant Danyi-Wétropé.', '{"accentColor":"#0D9488"}'::jsonb),
  ('tg-danyi-2-ahlon', 'TG', 'tg-danyi-2', 'canton', 'Canton', TRUE, 'Canton d''Ahlon', 'tg/danyi/danyi-2/ahlon', 'Ahlon-Bogo', 7.1450, 0.7420, 'Canton à forte identité culturelle Igo/Ahlon.', '{"accentColor":"#047857"}'::jsonb),
  ('tg-danyi-2-kpeto-evita', 'TG', 'tg-danyi-2', 'canton', 'Canton', TRUE, 'Canton de Danyi-Kpéto-Evita', 'tg/danyi/danyi-2/kpeto-evita', 'Danyi-Kpéto-Evita', 7.1820, 0.7060, 'Canton reconnu pour ses groupements agricoles.', '{"accentColor":"#7C3AED"}'::jsonb),
  ('tg-danyi-apeyeme', 'TG', 'tg-danyi-1-atigba', 'village', 'Ville / Chef-lieu', FALSE, 'Danyi-Apéyémé', 'tg/danyi/danyi-1/atigba/apeyeme', 'Danyi-Apéyémé', 7.2167, 0.6833, 'Chef-lieu de la Préfecture de Danyi et de la Commune Danyi 1.', '{"accentColor":"#5B21B6"}'::jsonb),
  ('tg-danyi-atigba-centre', 'TG', 'tg-danyi-1-atigba', 'village', 'Village', FALSE, 'Atigba-Centre', 'tg/danyi/danyi-1/atigba/atigba-centre', NULL, 7.2260, 0.6740, 'Village historique d''Atigba — priorité eau potable solaire.', '{"accentColor":"#2563EB"}'::jsonb),
  ('tg-danyi-yikpa-dzigbe', 'TG', 'tg-danyi-1-yikpa', 'village', 'Village', FALSE, 'Yikpa-Dzigbé', 'tg/danyi/danyi-1/yikpa/yikpa-dzigbe', NULL, 7.2480, 0.6490, 'Porte d''entrée des cascades de Yikpa.', '{"accentColor":"#0284C7"}'::jsonb),
  ('tg-danyi-dzogbegan', 'TG', 'tg-danyi-1-kakpa', 'village', 'Village', FALSE, 'Dzogbégan', 'tg/danyi/danyi-1/kakpa/dzogbegan', NULL, 7.2012, 0.6924, 'Monastère de l''Ascension, café d''altitude et transformation du manioc.', '{"accentColor":"#B45309"}'::jsonb),
  ('tg-danyi-kakpa-centre', 'TG', 'tg-danyi-1-kakpa', 'village', 'Village', FALSE, 'Kakpa-Centre', 'tg/danyi/danyi-1/kakpa/kakpa-centre', NULL, 7.2060, 0.6980, 'Chef-lieu cantonal de Kakpa.', '{"accentColor":"#92400E"}'::jsonb),
  ('tg-danyi-elavagnon-centre', 'TG', 'tg-danyi-2-elavagnon', 'village', 'Ville / Chef-lieu', FALSE, 'Danyi-Elavagnon', 'tg/danyi/danyi-2/elavagnon/elavagnon', 'Danyi-Elavagnon', 7.1680, 0.7210, 'Chef-lieu de la Commune de Danyi 2.', '{"accentColor":"#0F766E"}'::jsonb),
  ('tg-danyi-wetrope', 'TG', 'tg-danyi-2-elavagnon', 'village', 'Village', FALSE, 'Danyi-Wétropé', 'tg/danyi/danyi-2/elavagnon/danyi-wetrope', NULL, 7.1712, 0.7185, 'Village pilote Crowdfunding éducation (EPP Danyi-Wétropé).', '{"accentColor":"#EA580C"}'::jsonb),
  ('tg-danyi-ahlon-bogo', 'TG', 'tg-danyi-2-ahlon', 'village', 'Village', FALSE, 'Ahlon-Bogo', 'tg/danyi/danyi-2/ahlon/ahlon-bogo', NULL, 7.1450, 0.7420, 'Village du Canton d''Ahlon.', '{"accentColor":"#047857"}'::jsonb),
  ('tg-danyi-kpeto-evita-centre', 'TG', 'tg-danyi-2-kpeto-evita', 'village', 'Village', FALSE, 'Danyi-Kpéto-Evita', 'tg/danyi/danyi-2/kpeto-evita/kpeto-evita', NULL, 7.1820, 0.7060, 'Localité du Canton de Danyi-Kpéto-Evita.', '{"accentColor":"#7C3AED"}'::jsonb)
ON CONFLICT (id) DO NOTHING;
