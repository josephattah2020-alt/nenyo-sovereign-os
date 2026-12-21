# NENYO V23.0 — Infrastructure Numérique Territoriale Panafricaine

> **Connecter les territoires. Transformer les vies.**  
> **Propriété intellectuelle** : HorizonXpert  
> **Version** : `35.2.0`

NENYO est une infrastructure numérique territoriale fédérée conçue pour connecter les habitants, la diaspora, les entreprises, les associations et les collectivités autour d'un socle commun, déployable par configuration de la **Préfecture de Danyi (Togo)** au continent africain.

## Ce que corrige la refonte V23.0

1. **UX/UI Application-First (Mobile & Desktop)** :
   - Header 1 ligne compact sans débordement horizontal (`overflow-x: hidden`), sélecteur de territoire en modal propre, barre mobile basse 5 onglets.
   - Accueil centré sur les besoins utilisateurs (recherche globale temps réel + 8 accès directs) plutôt qu'une brochure statique.
   - Suppression totale du jargon interne en façade publique (`V4.0`, `V5.2TOS`, `P0/P1/P2`, `Sync: 0`, sélecteur `N1–N4`).
2. **Sécurité & Authentification réelles** :
   - Suppression de l'identité privilégiée `Préfet` pré-connectée par défaut et du changement de rôle libre.
   - Authentification via **Supabase Auth** (`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`) avec rôle lu uniquement depuis les `app_metadata` signées côté serveur.
3. **Paiements & Conformité financière** :
   - Aucune contribution n'est créditée depuis le navigateur. Chaque demande crée un `PaymentIntent` avec `Idempotency-Key` en attente de webhook signé PSP (`mobile-money-webhook`).
   - Le suivi financier est strictement non-dépositaire ; la généalogie est facultative, privée et indépendante de tout service financier.
4. **Données honnêtes & SQL RLS complet** :
   - Migration `006_nenyo_v6_canonical_hardening.sql` : RLS activé sur 100 % des tables sensibles, suppression de `USING (TRUE)` sur les RFQ B2B, provenance explicite (`Officiel`, `Vérifié`, `Déclaré`, `Estimé`, `Démonstration`).
   - File hors-ligne transactionnelle (`src/services/offlineSyncEngine.ts`) avec `idempotencyKey` et gestion des conflits (`409`).

## Démarrage & Build

```bash
npm install
npm run build
```

## Variables d'environnement (optionnelles pour activer le backend Supabase)

- `VITE_SUPABASE_URL` : URL de votre projet Supabase
- `VITE_SUPABASE_ANON_KEY` : Clé publique anonyme Supabase

## Nouveautés Lot 2 (V24.0.0)
- **3 workspaces pilotes autonomes** branchés sur `src/services/dataRepository.ts` :
  - `src/apps/markets/equipment/EquipmentWorkspace.tsx` (fiches techniques, garantie, pièces détachées, option montage, proforma NIF/RCCM)
  - `src/apps/markets/agri/AgriWorkspace.tsx` (lots de récolte, filtres par grade, saisonnalité, estimateur de tonnage, contrat d’achat de lot)
  - `src/apps/markets/services/ServicesWorkspace.tsx` (prestataires vérifiés, cycle en 4 jalons, demande de mission structurée)
- **Suppression du doublon** `AlibabaProductMarketplace` dans `EconomyAndProjectsView.tsx`.

## Nouveautés Lot 3 (V24.0.0 — Couverture complète 12/12)
- **12/12 workspaces métiers autonomes** sous `src/apps/markets/<id>/` branchés dans `TwelveMarketplacesHub.tsx` et persistés via `src/services/dataRepository.ts` avec badge de source explicite (`Supabase live` / `Hybride local`).
- **Schéma SQL complet des 12 verticales** (`supabase/migrations/20261222_01_market_verticals_schema.sql`) avec RLS strict.
- **Tables financières actives** (`feature_flags.fintech_regulated_enabled = true`) selon la décision fondateur.
- **Code mort supprimé** : retrait définitif de `src/components/v6/AlibabaProductMarketplace.tsx`.
- **Suite E2E Playwright prête** : `playwright.config.ts` + `tests/e2e/nenyo.spec.ts` (`npm run test:e2e` après `npx playwright install`).

## Nouveautés V24.0.0 — Carrousels horizontaux & visuels premium
- Nouveau composant `src/components/v6/PromoSpotlightStrip.tsx` (carrousel `scroll-snap` tactile + flèches desktop) monté dans `TerritorialShowcaseCMS.tsx` et `TwelveMarketplacesHub.tsx`.
- Remplacement des vignettes ultra-compressées (`danyi-marche.jpg`, `danyi-village.jpg`) et ajout de 3 bannières éditoriales HD (`promo-equipment.jpg`, `promo-agri.jpg`, `promo-tourism.jpg`).
- Cartes `.v22-pilot-grid` transformées en blocs glissables gauche ↔ droite sur mobile (`scroll-snap-type: x mandatory`).

## Nouveautés V24.0.0 — Galerie patrimoine réel Danyi
- Ajout de `src/components/v6/DanyiHeritageGallery.tsx` (carrousel horizontal tactile avec flèches `<` `>`, crédits cliquables Wikimedia Commons / Congrégation Sublacense et repli local automatique hors ligne).
- Intégré dans `TerritorialShowcaseCMS.tsx` pour les territoires `danyi` et `plateaux`.

## Correctif critique V24.0.0 — Vérité de persistance Supabase
- Correction du bug dans `src/services/dataRepository.ts` : `Boolean(res?.ok)` au lieu de `Boolean(res)` (un objet `{ ok: false }` était évalué comme `true`). Retourne désormais aussi le code HTTP `status`.

## Nouveautés V24.0.0 — Gabarits différenciés & NENYO Market AI
- `src/components/v6/TerritorialLevelLayout.tsx` : 3 gabarits pré-configurés selon le niveau (`macro` continent/pays, `hub` région/préfecture/DAGL, `local` commune/canton/village), blocs activables/masquables sans code et sauvegardés dans `public.contents`.
- `src/apps/markets/SellerAiAssistant.tsx` : Assistant Vendeur IA (titre FR/EN export, 3 paliers MOQ détail/demi-gros/gros, texte WhatsApp, sauvegarde Supabase) intégré dans `ProductsWorkspace` et `AgriWorkspace`.

## Nouveautés V25.0.0 — Référentiel Maître Layouts V2.0
- Ajout de `src/architecture/referentielV2.ts` (`LAY-01..18`, `TER-001..020`, `MK-00..14`, `V01..V22`, 12 états UI obligatoires, tokens sémantiques WCAG 2.2 AA).
- Ajout de `src/components/v6/ContentTrustBadge.tsx` et `src/components/v6/ReferentielLayoutExplorer.tsx` (monté dans l'Observatoire / Gouvernance).
- Séparation stricte public / admin dans `TerritorialLevelLayout.tsx` : le bouton `Piloter les blocs` est masqué tant que `canEdit` n'est pas vrai (`admin_nenyo`, `superviseur` ou `collectivite` authentifié).
- Matrice d'exécution Vague 1 : `NENYO_VAGUE1_EXECUTION_MATRIX_V25.md`.

## Nouveautés V25.1.0 — Open Graph, Partage Réseaux Sociaux & Avis
- Ajout des balises Open Graph (`og:*`), Twitter Cards (`twitter:*`), `canonical` et JSON-LD dans `index.html`.
- Bannière sociale `public/images/og-nenyo.jpg` (1200×630) optimisée pour WhatsApp, Facebook, X et LinkedIn.
- Nouveau composant `src/components/v6/SocialShareFeedbackBar.tsx` monté dans `src/App.tsx` (partage natif/réseaux + recueil d'avis utilisateurs via `dataRepository.ts` → `public.contents`).

## Nouveautés V26.0.0 — Vitrines Éditoriales Bento & Façade Publique Propre
- Refonte complète de `TerritorialLevelLayout.tsx` en **bento éditorial photo plein cadre** différencié par niveau (`macro`, `hub`, `local`) avec bandeau d'indicateurs clair.
- Masquage strict des informations internes au public : bouton `Ecosystem Studio (Admin)` protégé par `canEdit`, `ReferentielLayoutExplorer` réservé aux admins connectés, suppression des libellés techniques (`Supabase live`, `Hybride local`, `Preset actif`, `verified_by <> submitted_by`, `Sovereign OS · Version`).

## Correctifs UX Mobile V26.1.0 (d'après captures réelles)
- Onglet `Back-Office Délégué (22 Modules)` masqué aux visiteurs publics dans `TerritoryExplorerView.tsx` (réservé aux rôles habilités sous le nom `Administration`).
- Correction du bug d'auto-tutelle dans `TerritorialBackOfficePanel.tsx` (`parentUnit.id !== unit.id`) et nettoyage complet des titres/sous-titres techniques.
- Onglets admin `.v9-subtabs` convertis en barre horizontale tactile sur mobile + grille KPI 3 colonnes compacte.

## Nouveautés V26.2.0 — Pack de Pré-Configuration RGPH-5 & Galeries Territoriales
- Ajout de `src/data/verifiedTerritorialMediaPack.ts` regroupant les chiffres officiels **RGPH-5 INSEED 2022** (Togo `8 095 498`, DAGL `2 188 376`, Danyi `40 240`, Danyi 1 `25 820`, Danyi 2 `14 420`), la campagne café-cacao `2026–2027` et les photographies réelles créditées (Port Autonome de Lomé, Grand Marché Assigamé, Abbaye de Danyi-Dzogbégan, Café Togo, Koutammakou UNESCO, Monument de l'Indépendance, Cascade de Womé).
- Intégré dans `TerritorialLevelLayout.tsx` avec `onError` fallback local automatique et bandeau d'atouts/filières.

## Nouveautés V27.0.0 — Hub Vivant Complet (sans API externe requise)
- Ajout de `src/data/nenyoEcosystemSeedData.ts` et `src/components/v6/EcosystemLivingHub.tsx` monté sur l'accueil (`src/App.tsx`).
- 4 modules interactifs complets prêts dès maintenant :
  1. **Annuaires & Diaspora** (recherche + filtres par catégorie/ville/territoire).
  2. **Classement & Défis inter-villages** (gamification, barres de transparence et badges).
  3. **Radio & Culture** (grille WebRadio communautaire + mémoire, artisanat et proverbes locaux).
  4. **Facture Proforma & Preuve SHA-256** (calcul dynamique, impression PDF et véritable empreinte SHA-256 via `crypto.subtle.digest`).

## Nouveautés V27.1.0 — Backend SQL & Supabase Edge Functions
- Migration SQL `supabase/migrations/20261223_01_ecosystem_living_schema.sql` (`directory_entries`, `village_challenges`, `radio_schedule`, `public_feedback`, `document_seals`) avec RLS strict et données initiales idempotentes.
- 2 Edge Functions prêtes à déployer :
  - `supabase/functions/submit-feedback/index.ts` (avis publics avec anti-spam honeypot)
  - `supabase/functions/seal-document/index.ts` (empreinte **SHA-256 côté serveur** horodatée dans `document_seals`)
- `EcosystemLivingHub.tsx` et `SocialShareFeedbackBar.tsx` branchés automatiquement sur ces endpoints.

## Nouveautés V28.1.0 — Centralisation 100 % dataRepository (0 `localStorage` UI)
- Les **17 derniers appels directs à `localStorage`** dans `NenyoMediaHub.tsx`, `DevelopmentAndFundingHub.tsx`, `TwelveMarketplacesHub.tsx` et `TerritorialShowcaseCMS.tsx` ont été centralisés dans `src/services/dataRepository.ts` (`readLocalCache`, `writeLocalCache`, `clearLocalCache`).
- Vérifié par un test unitaire automatique : **0 appel `localStorage` direct** dans `src/components/` et `src/apps/`.


## Nouveautés V28.2.0 — Séparation stricte Marchés autonomes vs Projets & sous-domaines dédiés
- `EconomyAndProjectsView.tsx` : déplacement de `DevelopmentAndFundingHub` (crowdfunding, transparence financière, projets communaux) exclusivement dans l'onglet **`Projets`** (`mode === 'projects'`). L'onglet **`Marchés`** (`mode === 'economy'`) affiche désormais **uniquement** `TwelveMarketplacesHub`.
- `TwelveMarketplacesHub.tsx` : affichage du sous-domaine canonique (`trade.nenyo.africa`, `agro.nenyo.africa`, `industry.nenyo.africa`, etc.) issu de `src/apps/markets/registry.ts` sur chacune des 12 plateformes et bouton **« Copier le lien direct → »** en mode plateforme autonome.


## Nouveautés V28.3.0 — Dé-mélange Accueil, Projets, Partage & Généalogie
- `src/types/nenyo.ts` & `src/App.tsx` : ajout de la section dédiée **`directory`** pour isoler `EcosystemLivingHub` hors de l’**`Accueil`** (l’Accueil redevient un portail d’entrée épuré).
- `src/App.tsx` : `SocialShareFeedbackBar` affiché uniquement sur `home` et `territories` (hors apps autonomes, `Marchés`, `Projets`, `Compte`, `Gouvernance`).
- `src/components/v6/EconomyAndProjectsView.tsx` : séparation en deux onglets distincts dans `Projets` (`Dossiers & Transparence` vs `Réseau & Proposer un projet`) — zéro double pile verticale.
- `src/components/v6/V4RoleWorkspacesPanel.tsx` : onglet par défaut basculé sur `diaspora_map` avec indication claire que la généalogie canonique réside dans `Compte → NENYO Family`.


## Nouveautés V29.0.0 — Moteur B2B Alibaba de profondeur (`B2BProductDetailModal` + SQL)
- `supabase/migrations/20261224_01_b2b_alibaba_engine.sql` : 7 tables B2B complètes avec RLS strict (`b2b_supplier_kyc`, `b2b_products`, `b2b_product_price_tiers`, `b2b_product_variants`, `b2b_rfq_quotes`, `b2b_orders`, `b2b_order_milestones`).
- `src/apps/markets/B2BProductDetailModal.tsx` : vraie fiche sourcing B2B style Alibaba (4 onglets : `Prix & Paliers`, `Fiche technique`, `Fournisseur & KYC`, `Escrow & Jalons`), grille dégressive MOQ, sélecteur de variantes SKU, calculateur instantané HT / TVA 18 % / Incoterm (`EXW/FOB/CIF/DDP`) / Total TTC, Trust Score 5 facteurs, échéancier Escrow 30/40/30 et générateur de **Proforma numérotée** (`PRO-YYYY-XXXXX`) persistée via `dataRepository`.


## Nouveautés V35.2.0 — Cycle Vendeur RFQ, Grand Livre, Tontine, Budget Participatif, Éwé/Kabyè & Séparation `/media` / `/admin`
- `supabase/migrations/20261225_01_ledger_governance_tontine_budget.sql` : 7 tables RLS (`financial_ledger_entries`, `governance_validation_log`, `digital_tontines`, `tontine_members`, `tontine_rounds`, `participatory_budget_proposals`, `participatory_budget_votes`).
- `src/apps/markets/B2BSellerRfqDashboard.tsx` : espace Vendeur complet (devis chiffré, contre-offre, acceptation, expédition, livraison) branché dans `TwelveMarketplacesHub`.
- `src/components/v6/CommunityCivicFintechHub.tsx` : Tontine digitale avec rotation & écriture double-entrée SHA-256, Budget participatif avec vote unique, et file de validation multi-niveaux (seuil Préfecture 5 M FCFA).
- `src/services/i18n.ts` : ajout des langues **Éwé (`ee`)** et **Kabyè (`kb`)**.
- `src/App.tsx` : routes dédiées isolées **`/media`** (`NenyoMediaHub`) et **`/admin`** (`RoleDashboardsAndAdminHub` + `ReferentielLayoutExplorer`, strictement réservée aux admins authentifiés).
