# NENYO V25.0 — Matrice d’Exécution Vague 1 (Référentiel Maître V2.0)

> Référence : `NENYO_REFERENTIEL_MAITRE_LAYOUTS_TEMPLATES_ECRANS_V2.0 (1).pdf` (20 décembre 2026)  
> Propriété exclusive : **HorizonXpert**  
> Règle d’honnêteté : aucun statut `PRODUCTION` n’est attribué sans validation bout-en-bout (`QA PASSED` + données réelles + droits RLS vérifiés).

## Périmètre Vague 1 (Priorité fondateur)

| Code | Intitulé | Fichier / Composant réel | Persistance Supabase | Statut V25.0 |
| :--- | :--- | :--- | :--- | :--- |
| `LAY-01` | Portail public global | `src/components/v6/HomePortalView.tsx` | `public.contents`, `public.storefronts` | `INTEGRATED` |
| `LAY-02` | Portail territorial (`TER-003..006`) | `src/components/v6/TerritorialShowcaseCMS.tsx`, `TerritorialLevelLayout.tsx` | `public.contents` | `INTEGRATED` |
| `LAY-16` | Rural simplifié (`TER-007..010`) | `src/components/v6/TerritorialLevelLayout.tsx` | `public.contents` | `INTEGRATED` |
| `LAY-03` | Hub / Catalogue marchés (`MK-00..02`) | `src/components/v6/TwelveMarketplacesHub.tsx` | `public.storefronts`, tables verticales | `INTEGRATED` |
| `LAY-04` | Fiche produit / lot / RFQ (`MK-03`, `MK-06`) | `src/apps/markets/products/ProductsWorkspace.tsx`, `AgriWorkspace.tsx` | `product_orders`, `agri_harvest_lots` | `INTEGRATED` |
| `LAY-07` | Espace vendeur IA (`MK-13`) | `src/apps/markets/SellerAiAssistant.tsx` | `public.contents` (brouillons/fiches) | `INTEGRATED` |
| `LAY-11` | Console territoriale / CMS (`TER-020`) | `src/components/v6/TerritorialLevelLayout.tsx` (protégé `canEdit`) | `public.contents` | `INTEGRATED` |
| `LAY-12` | Super Admin & RBAC | `src/components/v6/GovernanceObservatoryView.tsx` | `public.role_assignments` | `INTEGRATED` |
| `LAY-13` | Observatoire & Référentiel V2.0 | `src/components/v6/ReferentielLayoutExplorer.tsx` | Audit statique typé `referentielV2.ts` | `INTEGRATED` |
| `V01` | NENYO Products | `src/apps/markets/products/ProductsWorkspace.tsx` | `public.product_orders` | `INTEGRATED` |
| `V03` | NENYO Agri | `src/apps/markets/agri/AgriWorkspace.tsx` | `public.agri_harvest_lots` | `INTEGRATED` |

## Décisions de sécurité & tokens V25.0

1. **Séparation stricte public / admin** : le bouton `Piloter les blocs` dans `TerritorialLevelLayout.tsx` est masqué par défaut et affiché uniquement lorsque `canEdit` est vrai (`session.authenticated` et rôle `admin_nenyo`, `superviseur` ou `collectivite`).
2. **Tokens sémantiques résolus (WCAG 2.2 AA)** :
   - `--nenyo-warning: #D97706`
   - `--nenyo-danger: #DC2626`
   - `--nenyo-info: #2563EB`
3. **Badges de confiance éditoriale** : `ContentTrustBadge.tsx` expose explicitement `verifie`, `organisation_verifiee`, `donnee_importee`, `donnee_declaree`, `contribution_communautaire`, `estimation`, `modele`, `demonstration`, `brouillon`, `sponsorise`.
4. **Règle financière fondateur** : les tables financières réglementées restent actives (`feature_flags.fintech_regulated_enabled = true`) dans les migrations SQL.

## Hors Vague 1 (Vagues 2 & 3)

- `LAY-14` Support / litiges complet, `LAY-15` Opérateur terrain hors-ligne dédié, `LAY-18` Centre de collaboration, et les verticales `V13..V22` restent explicitement marquées `SPECIFIED` ou `CONCEPT` dans `ReferentielLayoutExplorer`.
