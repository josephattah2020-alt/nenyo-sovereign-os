-- NENYO V9.0 — Upgrade Supabase : Danyi Complet (55 villages + 2 villes) & DAGL (13 communes)
-- Exécuter dans l'éditeur SQL du projet Supabase NENYO AFRICA (idempotent).

-- Corriger le canton officiel de Dzogbégan et Wétropé (Canton de Danyi-Atigba)
UPDATE public.administrative_units SET parent_id = 'tg-danyi-1-atigba' WHERE id IN ('tg-danyi-dzogbegan', 'tg-danyi-wetrope');

-- Insertion / mise à jour du District Autonome du Grand Lomé (DAGL), 2 préfectures, 13 communes & Ville de Lomé
INSERT INTO public.administrative_units (id, country_iso2, parent_id, level_code, level_label, name, slug, lat, lng, summary)
VALUES
  ('tg-dagl', 'TG', 'tg', 'district', 'District Autonome (Métropole)', 'District Autonome du Grand Lomé (DAGL)', 'tg/dagl', 6.1375, 1.2123, 'Entité territoriale particulière regroupant Golfe, Agoè-Nyivé et leurs 13 communes.'),
  ('tg-ville-lome', 'TG', 'tg-dagl', 'city', 'Ville métropolitaine', 'Ville de Lomé (Agglomération)', 'tg/dagl/ville-lome', 6.1319, 1.2228, 'Capitale économique et administrative du Togo.'),
  ('tg-golfe', 'TG', 'tg-dagl', 'prefecture', 'Préfecture', 'Préfecture du Golfe', 'tg/dagl/golfe', 6.148, 1.224, 'Regroupe les 7 communes du Golfe au sein du DAGL.'),
  ('tg-agoe-nyive', 'TG', 'tg-dagl', 'prefecture', 'Préfecture', 'Préfecture d''Agoè-Nyivé', 'tg/dagl/agoe-nyive', 6.245, 1.195, 'Regroupe les 6 communes d''Agoè-Nyivé au sein du DAGL.'),
  ('tg-danyi-ville-apeyeme', 'TG', 'tg-danyi-1', 'city', 'Ville (Chef-lieu)', 'Ville de Danyi-Apéyémé', 'tg/danyi/danyi-1/ville-danyi-apeyeme', 7.1816, 0.7064, 'Chef-lieu urbain de la Préfecture de Danyi et de Danyi 1.'),
  ('tg-danyi-ville-elavagnon', 'TG', 'tg-danyi-2', 'city', 'Ville (Chef-lieu communal)', 'Ville de Danyi-Elavagnon', 'tg/danyi/danyi-2/ville-danyi-elavagnon', 7.2811, 0.7111, 'Chef-lieu urbain de la Commune de Danyi 2.')
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id,
  level_code = EXCLUDED.level_code,
  level_label = EXCLUDED.level_label,
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  summary = EXCLUDED.summary;
