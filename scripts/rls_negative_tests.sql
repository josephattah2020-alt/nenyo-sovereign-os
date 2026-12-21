-- NENYO v30.4.0 — Matrice de vérification RLS & Tests négatifs (lecture seule, non destructif)
-- Exécuter dans Supabase SQL Editor pour vérifier que RLS est activé et que les tables critiques sont protégées.

SELECT
  c.relname AS table_name,
  c.relrowsecurity AS rls_enabled,
  COUNT(p.policyname) AS policies_count
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
LEFT JOIN pg_policies p ON p.schemaname = 'public' AND p.tablename = c.relname
WHERE n.nspname = 'public'
  AND c.relname IN (
    'nenyo_studio_configs',
    'nenyo_indicator_dictionary',
    'nenyo_connect_introductions',
    'financial_ledger_entries',
    'governance_validation_log',
    'digital_tontines',
    'tontine_members',
    'tontine_rounds',
    'participatory_budget_proposals',
    'participatory_budget_votes',
    'b2b_rfq_quotes',
    'b2b_orders',
    'b2b_supplier_kyc'
  )
GROUP BY c.relname, c.relrowsecurity
ORDER BY c.relname;

-- Test négatif simulé : vérifier qu'un rôle anon ne dispose PAS de privilèges INSERT/UPDATE/DELETE
SELECT
  table_name,
  privilege_type
FROM information_schema.role_table_grants
WHERE grantee = 'anon'
  AND table_schema = 'public'
  AND privilege_type IN ('INSERT', 'UPDATE', 'DELETE')
  AND table_name IN (
    'nenyo_studio_configs',
    'nenyo_indicator_dictionary',
    'nenyo_connect_introductions',
    'financial_ledger_entries',
    'governance_validation_log'
  )
ORDER BY table_name, privilege_type;
