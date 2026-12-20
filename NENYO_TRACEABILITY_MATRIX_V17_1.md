# NENYO — Matrice de traçabilité honnête (V17.1.0)

Ce document compare objectivement l’état réel du dépôt `~/nenyo-os` (version **17.1.0**) aux exigences de `NENYO_MASTER_AI_PROJECT_DIRECTIVE.md`.

Légende des statuts :
- **Opérationnel** : présent en code, testé et exploitable sans dépendance manquante.
- **Partiel** : interface et logique de base présentes, mais dépendance cloud/serveur ou découpage modulaire incomplet.
- **Prototype UI** : maquette interactive crédible dans le navigateur (`localStorage`/données modèles), non connectée de bout en bout.
- **À brancher / Partenaire agréé** : nécessite une infrastructure externe, un flux réel ou une licence réglementaire.

| Domaine / Exigence | Fichiers principaux | Tables SQL / Backend | Statut honnête V17.1 | Écarts restants avant ouverture publique |
| :--- | :--- | :--- | :--- | :--- |
| **Hiérarchie territoriale (Continent → Village)** | `TerritoryExplorerView.tsx`, `nenyoCanonicalData.ts`, `territorialShowcaseEngine.ts` | `territorial_workspaces` | **Partiel** | Arbre Danyi corrigé (`Danyi-Wétropé` sous `Atigba`/`Danyi 1`). Manque le chargement multi-tenant serveur de vraies données certifiées. |
| **Portails territoriaux (11 rubriques + Studio 12 outils)** | `TerritorialShowcaseCMS.tsx` (1 512 lignes) | `territorial_workspaces` (`fetchFromSupabaseTable`) | **Partiel** | Rendu V4.0 validé sur mobile ; grammaire FR et vue paysage corrigées en V17.1. Manque RBAC serveur et découpage du fichier monolithique. |
| **12 Marketplaces indépendantes** | `TwelveMarketplacesHub.tsx` (1 828 lignes) | `marketplace_listings`, `marketplace_requests` | **Partiel** | Workflows ATS/Tourisme/B2G présents en UI, mais les 12 verticales partagent encore un seul fichier monolithique. |
| **Développement & Financement (8 étapes, 5 états)** | `DevelopmentAndFundingHub.tsx` (777+ lignes) | `territorial_projects`, `project_pledges` | **Partiel (connecté lecture V17.1)** | Lecture `fetchFromSupabaseTable` + badge honnête ajoutés en V17.1. Aucun paiement réel tant qu’un PSP agréé BCEAO/UEMOA n’est pas branché. |
| **Paiements, Mobile Money & Escrow** | `supabase/functions/create-payment-intent`, `mobile-money-webhook` | Edge Functions | **À brancher / Partenaire agréé** | Ne pas activer de collecte réelle sans agrément PSP, webhooks HMAC vérifiés et audit comptable. |
| **Médias DanyiConnect (WebRadio / WebTV / Podcasts)** | `DanyiConnectMediaHub.tsx` | `community_media_reports` | **Prototype UI** | Dépôt `brouillon` prévu vers Supabase, mais aucun flux streaming audio/vidéo live ni stockage média réel. |
| **Sécurité Supabase & RLS** | `supabase/migrations/20261220_nenyo_v17_1_rls_hardening.sql` | 6 tables RLS | **Partiel (durci en V17.1)** | Migration V17.1 ferme les écritures anonymes et la lecture publique des contacts privés. À exécuter et tester dans Supabase live. |
| **Qualité, Audit & Tests** | `scripts/audit_nenyo.mjs` (`npm run audit`) | Node built-in | **Partiel** | Audit statique automatisé ajouté en V17.1. Restent à ajouter des tests unitaires/E2E (Vitest/Playwright) et un CI/CD. |
| **Langues (FR/EN/PT/ES/AR RTL)** | `src/services/i18n.ts` | Client | **Partiel** | Les 5 langues sont présentes dans la configuration ; couverture complète de tous les nouveaux écrans V14–V17 à auditer. |
| **Hébergement & SPA Fallback** | `wrangler.jsonc` | Cloudflare Workers | **Opérationnel** | `single-page-application` actif, aucun `public/_redirects`. |
