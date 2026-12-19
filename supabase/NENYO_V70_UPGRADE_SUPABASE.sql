-- ============================================================================
-- NENYO SOVEREIGN OS V7.0.0 — MISE À JOUR SUPABASE (ARBRE CONTINENTAL + INVEST)
-- Propriété officielle : HorizonXpert
-- Idempotent — à exécuter dans Supabase -> SQL Editor après NENYO_V64_UPGRADE_SUPABASE.sql
-- ============================================================================

-- 1. Enrichissement institutionnel & investisseur des portails territoriaux
ALTER TABLE public.administrative_units
  ADD COLUMN IF NOT EXISTS governance_body TEXT,
  ADD COLUMN IF NOT EXISTS key_sectors TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS investment_highlights TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS banner_image_url TEXT;

-- 2. Marché des Besoins (matching territorial) & NENYO Alerts
CREATE TABLE IF NOT EXISTS public.territorial_needs (
  id TEXT PRIMARY KEY,
  unit_id TEXT NOT NULL REFERENCES public.administrative_units(id),
  related_unit_ids TEXT[] NOT NULL DEFAULT '{}',
  requester_id UUID REFERENCES auth.users(id),
  requester_name TEXT NOT NULL,
  requester_type TEXT NOT NULL DEFAULT 'cooperative',
  category TEXT NOT NULL DEFAULT 'equipement',
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  budget_range TEXT,
  urgency TEXT NOT NULL DEFAULT 'prioritaire',
  status TEXT NOT NULL DEFAULT 'ouvert',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.territorial_alerts (
  id TEXT PRIMARY KEY,
  unit_id TEXT NOT NULL REFERENCES public.administrative_units(id),
  category TEXT NOT NULL DEFAULT 'interet_public',
  severity TEXT NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  source TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.territorial_needs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.territorial_alerts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_needs" ON public.territorial_needs;
CREATE POLICY "public_read_needs" ON public.territorial_needs FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "auth_insert_needs" ON public.territorial_needs;
CREATE POLICY "auth_insert_needs" ON public.territorial_needs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "public_read_alerts" ON public.territorial_alerts;
CREATE POLICY "public_read_alerts" ON public.territorial_alerts FOR SELECT USING (TRUE);

-- 3. Pays racine continental ('AF') + Arbre Continental 8 niveaux (Continent -> Ouest -> Togo -> Régions -> Danyi)
INSERT INTO public.countries (iso2, name, currency_code, languages, admin_schema, payment_rails, deployment_status)
VALUES ('AF', 'Afrique (Portail Continental)', 'XOF', '["fr","en","ar","sw","pt"]'::jsonb, '["Continent","Sous-région","Pays","Région","Préfecture","Commune","Canton","Village"]'::jsonb, '["Mobile Money","Virement bancaire","PSP agréés"]'::jsonb, 'pilot_active')
ON CONFLICT (iso2) DO NOTHING;

INSERT INTO public.administrative_units
  (id, country_iso2, parent_id, level_code, level_label, name, slug, chef_lieu, lat, lng, summary, governance_body, portal_theme, banner_image_url)
VALUES
  ('af', 'AF', NULL, 'continent', 'Continent', 'Afrique — Portail Continental NENYO', 'af', 'Réseau Panafricain (54 États)', 6.5, 16.0, 'Vitrine continentale NENYO fédérant sous-régions, pays, régions, préfectures, communes, cantons et villages.', 'Architecture Panafricaine HorizonXpert', '{"accentColor":"#1E1B4B"}'::jsonb, '/images/danyi-hero-plateau.jpg'),
  ('af-west', 'AF', 'af', 'subregion', 'Sous-région', 'Afrique de l''Ouest', 'af/afrique-de-l-ouest', 'Espace CEDEAO / UEMOA', 9.5, -2.0, 'Vitrine sous-régionale d''Afrique de l''Ouest : corridors commerciaux, filières agro-industrielles et diaspora.', 'Coopération Territoriale Ouest-Africaine', '{"accentColor":"#0F766E"}'::jsonb, '/images/region-maritime.jpg'),
  ('tg', 'TG', 'af-west', 'country', 'Pays', 'République Togolaise (Togo)', 'tg', 'Lomé', 8.6195, 0.8248, 'Portail national du Togo : 5 régions économiques, 39 préfectures et 117 communes.', 'République Togolaise · Décentralisation', '{"accentColor":"#047857"}'::jsonb, '/images/region-maritime.jpg'),
  ('tg-plateaux', 'TG', 'tg', 'region', 'Région', 'Région des Plateaux', 'tg/plateaux', 'Atakpamé', 7.5333, 1.1333, 'Première région agricole et forestière du Togo : café, cacao, écotourisme de montagne.', 'Conseil Régional des Plateaux', '{"accentColor":"#5B21B6"}'::jsonb, '/images/region-plateaux.jpg'),
  ('tg-maritime', 'TG', 'tg', 'region', 'Région', 'Région Maritime', 'tg/maritime', 'Tsévié / Grand Lomé', 6.426, 1.213, 'Façade maritime et hub logistique du Port Autonome de Lomé.', 'Conseil Régional Maritime', '{"accentColor":"#0284C7"}'::jsonb, '/images/region-maritime.jpg'),
  ('tg-kara', 'TG', 'tg', 'region', 'Région', 'Région de la Kara', 'tg/kara', 'Kara', 9.551, 1.186, 'Pôle culturel, universitaire et agropastoral du Nord-Togo.', 'Conseil Régional de la Kara', '{"accentColor":"#B45309"}'::jsonb, '/images/region-kara.jpg')
ON CONFLICT (id) DO NOTHING;

-- Rattacher la Préfecture de Danyi à la Région des Plateaux
UPDATE public.administrative_units
SET parent_id = 'tg-plateaux',
    governance_body = 'Préfecture de Danyi · 2 Communes (Danyi 1 & Danyi 2) · 6 Cantons',
    banner_image_url = '/images/danyi-hero-plateau.jpg'
WHERE id = 'tg-danyi';
