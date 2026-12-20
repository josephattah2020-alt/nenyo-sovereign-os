-- ============================================================================
-- NENYO SOVEREIGN OS V8.0 — COMPLÉMENT DES 5 RÉGIONS OFFICIELLES DU TOGO
-- Ajoute Région Centrale (Sokodé) & Région des Savanes (Dapaong) à Supabase
-- Idempotent — à exécuter dans Supabase -> SQL Editor après NENYO_V70_UPGRADE_SUPABASE.sql
-- ============================================================================

INSERT INTO public.administrative_units
  (id, country_iso2, parent_id, level_code, level_label, name, slug, chef_lieu, area_km2, lat, lng, summary, governance_body, portal_theme, banner_image_url)
VALUES
  ('tg-centrale', 'TG', 'tg', 'region', 'Région', 'Région Centrale', 'tg/centrale', 'Sokodé', 13317, 8.9833, 1.1333, 'Carrefour géographique du Togo autour de Sokodé : artisanat, tissage traditionnel, agriculture vivrière et commerce de transit.', 'Conseil Régional de la Région Centrale', '{"accentColor":"#0D9488"}'::jsonb, '/images/danyi-marche.jpg'),
  ('tg-savanes', 'TG', 'tg', 'region', 'Région', 'Région des Savanes', 'tg/savanes', 'Dapaong', 8470, 10.8623, 0.2076, 'Porte septentrionale du Togo autour de Dapaong : carrefour sahélien, énergie solaire, élevage et cultures céréalières.', 'Conseil Régional des Savanes', '{"accentColor":"#D97706"}'::jsonb, '/images/region-kara.jpg')
ON CONFLICT (id) DO NOTHING;
