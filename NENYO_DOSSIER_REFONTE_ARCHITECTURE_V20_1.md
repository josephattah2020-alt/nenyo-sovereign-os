# NENYO — Dossier d’Audit Contradictoire & d’Architecture de Transformation (V20.1 → V21.0)

**Auteur** : Direction Technique / Architecture NENYO (pour validation Fondateur — **HorizonXpert**)  
**Périmètre audité** : dépôt `nenyo-sovereign-os` version `20.1.0` (`README.md` encore en `6.2.0`)  
**Règle d’exécution** : **aucune modification de code applicatif** n’est engagée avant validation des décisions de la section 13.

---

## A. Rapport d’audit complet V20.1 (vérifié dans le dépôt)

1. **Code créé mais non exécuté au runtime** :
   - `src/services/tenantRouter.ts` : **0 import** dans `App.tsx`.
   - `src/services/dataRepository.ts` : **0 import** dans les composants.
   - `src/apps/markets/registry.ts` (et les 12 `index.ts` d’environ 27 lignes chacun) : importés uniquement par `tenantRouter.ts`.
2. **Monolithe applicatif** : 7 fichiers concentrent 13 397 lignes (`TwelveMarketplacesHub.tsx` : 1 986 ; `TerritoryExplorerView.tsx` : 1 972 ; `TerritorialShowcaseCMS.tsx` : 1 513 ; `AlibabaProductMarketplace.tsx` : 1 103 — **doublon encore branché** dans `EconomyAndProjectsView.tsx` ; `EconomyAndProjectsView.tsx` : 875 ; `DevelopmentAndFundingHub.tsx` : 869 ; `App.tsx` : 858).
3. **Mutations en mémoire dans `src/App.tsx`** (confirmées lignes 632–697) : `onRsvpEvent`, `onReportCreated`, `onCreateProject`, `onAddContribution`, `onCreateListing`, `onCreatePost`, `onAddFamilyMember`.
4. **Persistance hybride** : **30 occurrences de `localStorage`** dans `src/`.
5. **Référentiel territorial incomplet** : **`tg-dagl` est absent de `src/data/nenyoCanonicalData.ts`**, alors que le DAGL et ses 13 communes sont référencés dans l’interface.
6. **Fragmentation SQL** : **14 fichiers `.sql`** coexistent (5 scripts à la racine `supabase/` + 9 dans `supabase/migrations/`), introduisant des modèles concurrents (`projects`, `territorial_projects`, `crowdfunding_projects`).
7. **Sécurité RLS insuffisamment granulaire** : `auth.role() = 'authenticated'` ne vérifie ni le rôle ni le périmètre (pays/territoire/organisation), et d’anciennes politiques permissives peuvent rester actives par logique `OR` sous PostgreSQL.
8. **Cohérence de versions & marque** : `package.json` (`20.1.0`) vs `README.md` (`6.2.0`), et survivance de l’ancien nom `DanyiConnect` dans `DanyiConnectMediaHub.tsx`.
9. **Tests** : `tests/nenyo.test.mjs` (10/10) vérifie surtout la présence de fichiers/chaînes (`fs.existsSync`, `includes`), pas les comportements métier ni les politiques RLS réelles.

---

## B. Matrice de conformité (statuts normalisés)

Statuts utilisés : `NON IMPLÉMENTÉ` · `PROTOTYPE UI` · `PARTIEL` · `FONCTIONNEL EN TEST` · `VALIDÉ` · `DÉPENDANCE EXTERNE` · `BLOQUÉ POUR RAISON JURIDIQUE OU CONTRACTUELLE`.

| Exigence de référence | Fichiers / Backend | Défauts principaux | Statut réel |
| :--- | :--- | :--- | :--- |
| **Routage multi-domaines (`*.nenyo.africa`, `*.nenyo.com`)** | `tenantRouter.ts`, `App.tsx` | Non appelé au démarrage par `App.tsx` | `PARTIEL` |
| **SSO cross-sous-domaines** | `supabaseClient.ts` | Session stockée en `localStorage` (non partagée entre sous-domaines) | `NON IMPLÉMENTÉ` |
| **Portails territoriaux autonomes (Continent → Village)** | `TerritorialShowcaseCMS.tsx`, `TerritoryExplorerView.tsx` | Dépend du state central de `App.tsx` ; forte spécialisation Danyi | `PARTIEL` |
| **District Autonome du Grand Lomé (DAGL + 13 communes)** | `nenyoCanonicalData.ts` | `tg-dagl` absent du référentiel canonique | `NON IMPLÉMENTÉ` |
| **12 Marketplaces indépendantes (modèles métier propres)** | `src/apps/markets/*`, `TwelveMarketplacesHub.tsx`, `AlibabaProductMarketplace.tsx` | 12 fichiers de ~27 lignes ; logique concentrée dans 1 composant + 1 doublon | `PROTOTYPE UI` |
| **Boutiques fournisseurs complètes** | `SupplierStorefrontModal.tsx` | Simple modale catalogue ; manque page permanente, CRM, stock, avis vérifiés | `PROTOTYPE UI` |
| **Cycle Projet & Financement (8 étapes, 5 états)** | `DevelopmentAndFundingHub.tsx`, `territorial_projects` | Lecture SQL ajoutée ; pas de grand livre backend ni PSP | `PARTIEL` |
| **Paiements, Mobile Money & Escrow** | `create-payment-intent`, `mobile-money-webhook` | Pas de session PSP réelle ; rapprochement HMAC incomplet | `BLOQUÉ POUR RAISON JURIDIQUE OU CONTRACTUELLE` |
| **IA / RAG (`nenyo-ai-rag`)** | `supabase/functions/nenyo-ai-rag` | Retourne `NOT_CONFIGURED` (HTTP 503) | `DÉPENDANCE EXTERNE` |
| **USSD** | `supabase/functions/ussd-africas-talking` | Territoire codé en dur ; gestion sessions/erreurs absente | `PROTOTYPE UI` |
| **Médias WebRadio / WebTV / Podcasts** | `DanyiConnectMediaHub.tsx` | Pas de serveur de streaming, transcodage ni CDN | `DÉPENDANCE EXTERNE` |
| **Généalogie collaborative (`NENYO FAMILY`)** | `NenyoFamilyView.tsx` | Modèle limité ; manque graphe multi-unions, consentements mineurs/vivants | `PARTIEL` |
| **Sécurité & RLS par rôle/territoire** | `20261220_nenyo_v17_1_rls_hardening.sql` | Droits trop larges (`authenticated`) ; anciennes politiques OR à purger | `PARTIEL` |
| **Qualité & Tests E2E** | `tests/nenyo.test.mjs`, `scripts/audit_nenyo.mjs` | Pas de tests comportementaux, API, RLS ou Playwright | `PARTIEL` |

---

## C. Liste des anomalies classées par gravité

- **Critique (4)** :
  1. `tenantRouter.ts` non branché dans `App.tsx`.
  2. Politiques RLS trop larges (`authenticated`) + anciennes politiques permissives potentielles (`OR` PostgreSQL).
  3. Pertes de données : 7 mutations critiques en mémoire React + 30 usages de `localStorage`.
  4. Fragmentation SQL : 14 fichiers `.sql` et 3 tables de projets concurrentes (`projects`, `territorial_projects`, `crowdfunding_projects`).
- **Majeure (6)** :
  5. 12 marketplaces définies uniquement en config (~27 lignes) avec un doublon `AlibabaProductMarketplace.tsx`.
  6. `tg-dagl` et ses 13 communes absents de `nenyoCanonicalData.ts`.
  7. Spécialisation Danyi dans le code empêchant la création d’un 2e pays sans modification métier.
  8. Back-offices et 12 outils Studio non reliés à des permissions serveur RBAC/ABAC.
  9. Fonctions avancées (IA RAG, USSD, WebRadio/WebTV, Paiements PSP) non opérationnelles.
  10. Tests `node --test` trop superficiels (pas de tests unitaires métier, RLS ni E2E).

---

## D. Architecture technique cible (Monolithe modulaire — React / TypeScript / Vite / Supabase)

Pas de microservices prématurés pour le pilote : un **monolithe modulaire strict** avec 6 domaines métier découplés et des services transversaux partagés :

1. **Domaines métier (`src/core/`)** :
   - `territorial/` : Pays, unités administratives, structures particulières (`DAGL`), localités, espaces numériques, CMS.
   - `commerce/` : Moteur commun (identités vendeurs/acheteurs, catalogues, recherche, devis, commandes, confiance) + **3 verticales pilotes complètes** (`equipment`, `agri`, `services`) avant généralisation aux 9 autres.
   - `people/` : `NENYO ID`, `NENYO FAMILY` (graphe de parenté + consentements), diaspora, organisations, affiliations.
   - `development/` : Registre unique de projets, campagnes, contributions, jalons, preuves, indicateurs d’impact.
   - `civic/` : Services publics, signalements, consultations, décisions, archivage.
   - `intelligence/` : Jeux de données, indicateurs sourcés, géospatial, adaptateurs IA/RAG.
2. **Services transversaux (`src/platform/`)** : `auth` (SSO cookie `.nenyo.africa`), `permissions` (RBAC + portée territoriale), `data` (`dataRepository` obligatoire), `search`, `documents`, `payments` (adaptateurs PSP désactivés tant que non agréés), `notifications`, `workflow`, `audit`.
3. **Routage au démarrage (`main.tsx` / `App.tsx`)** : `resolveTenantFromLocation()` détermine la coque (`Hub`, `Portal`, `Market`, `Studio`, ou `404 Tenant Inconnu`) **avant** de charger les données.

---

## E. Modèle de données canonique (1 entité = 1 table = 1 cycle de vie)

- **Territoires** : `countries`, `administrative_units`, `special_territories` (ex. `DAGL`), `community_places`, `boundary_versions`, `territorial_workspaces`.
- **Identité & Accès** : `users` (Supabase Auth), `profiles`, `organizations`, `memberships`, `role_assignments` (`role`, `country_id`, `unit_id`, `org_id`), `permissions`.
- **Contenus** : `contents` (workflow `draft → review → approved → published → archived`), `media_assets`, `documents`, `editorial_logs`.
- **Économie** : `marketplaces`, `storefronts`, `listings`, `listing_attributes`, `rfqs`, `quotes`, `orders`, `bookings`, `applications`, `tenders`, `reviews`, `disputes`.
- **Développement** : `projects` (**table unique** remplaçant `territorial_projects` et `crowdfunding_projects`), `campaigns`, `pledges`, `milestones`, `evidences` (hash SHA-256 + validation humaine), `impact_metrics`.
- **Finance (partenaires agréés)** : `payment_intents`, `payment_events`, `receipts`, `refunds`, `reconciliations`. *(Les anciennes tables `wallet_transactions`, `community_tontines`, `microcredit_requests` sont archivées et désactivées par défaut.)*
- **Social** : `families`, `family_members`, `kinship_edges`, `consents`, `communities`.
- **Gouvernance & Observatoire** : `civic_reports`, `consultations`, `service_requests`, `decisions`, `audit_events` (append-only), `datasets`, `indicators`.

---

## F. Matrice des rôles et permissions (RBAC + portée ABAC)

Principe : **aucun droit d’écriture global sur `auth.role() = 'authenticated'`** ; toute politique vérifie `has_permission(auth.uid(), action, scope_type, scope_id)`.

| Rôle | Portée maximale | Droits clés | Interdictions explicites |
| :--- | :--- | :--- | :--- |
| `global_operator` | Plateforme | Configuration pays, supervision, audit | Ne modifie pas les preuves d’audit (append-only) |
| `country_admin` | 1 pays | Hiérarchie pays, langues, devises, modération | Aucun accès aux autres pays |
| `territory_admin` | 1 territoire + enfants délégués | CMS, services, projets, acteurs de sa portée | Ne modifie pas le territoire parent |
| `commune_manager` | 1 commune | Contenus locaux, services municipaux, signalements | Ne modifie pas la préfecture ni une autre commune |
| `village_manager` | 1 village / canton | Annonces locales, médias brouillons, besoins | Ne publie pas d’acte officiel sans validation |
| `org_admin` | 1 organisation | Membres, fiches, projets de son organisation | Aucun accès aux données privées d’autres orgs |
| `vendor` | Sa boutique (`storefront_id`) | Catalogue, stock, réponses RFQ, factures proforma | Ne voit pas les demandes d’autres vendeurs |
| `buyer` | Son compte | Demandes RFQ, commandes, favoris, documents | Lecture strictement personnelle |
| `family_member` | Branches autorisées | Généalogie selon consentements actifs | Aucun accès aux données de mineurs sans tuteur |
| `auditor` | Périmètre mandaté | Lecture seule des projets, preuves, journaux | Aucune écriture |
| `citizen` | Public + soi-même | Signalements, consultations, profil | Aucune donnée privée d’autrui |

---

## G. Architecture territoriale complète (Togo pilote + Multi-pays)

- **Distinction stricte** :
  1. *Pays* (`countries`) : ex. `TG` (Togo, `XOF`, `FR`).
  2. *Unités administratives* (`administrative_units`) : hiérarchie configurable (`level_order` et `level_label` par pays, jamais figée en dur).
  3. *Structures particulières* (`special_territories`) : **District Autonome du Grand Lomé (`tg-dagl`)** et ses **13 communes** (`Golfe 1–7`, `Agoè-Nyivé 1–6`) rattachés canoniquement, sans forcer le DAGL dans une préfecture générique.
  4. *Lieux communautaires* (`community_places`) : villages, quartiers, cantons (dont **Danyi** : 2 communes `Danyi 1`/`Danyi 2`, 6 cantons, 55 villages dont `Danyi-Wétropé` sous `Atigba` / `Danyi 1`).
  5. *Espaces numériques* (`territorial_workspaces`) : lien canonique unique (`danyi.nenyo.africa`, `dagl.nenyo.africa`, `golfe-1.nenyo.africa`, `danyi-wetrope.nenyo.africa`), thème, modules activés, workflow éditorial.
- **Test de fédération obligatoire** : création d’un 2e pays (ex. Ghana ou Sénégal avec sa propre nomenclature : `Region / District / Municipality`) **uniquement via la base de données**, sans changer une ligne de code métier.

---

## H. Architecture des 12 marketplaces (Moteur commun + 3 pilotes complets)

- **Socle commun (`NENYO Commerce Core`)** : identité/organisations, `storefronts` (pages publiques permanentes, pas de simple modale), catalogue/attributs dynamiques, recherche à facettes, messagerie, demandes structurées, historique, évaluations liées à des opérations vérifiées, modération.
- **3 verticales pilotes à construire de bout en bout en premier** :
  1. **`NENYO Equipment`** (`equipment.nenyo.africa`) : fiches constructeur, variantes, garanties, installation, pièces détachées, RFQ complexes.
  2. **`NENYO Agri`** (`agro.nenyo.africa`) : récoltes, lots, unités agricoles, disponibilité saisonnière, qualité/traçabilité, contrats d’achat.
  3. **`NENYO Services`** (`services.nenyo.africa`) : profils prestataires, devis, jalons d’exécution, réception, litiges.
- **Suppression du doublon** : fusionner `AlibabaProductMarketplace.tsx` dans `NENYO Commerce Core` puis généraliser progressivement aux 9 autres verticales (`products`, `logistics`, `realestate`, `careers` ATS, `tourism` calendrier/réservation, `opportunities` appels d’offres, `learning`, `rent` calendrier/caution/retour, `events`).

---

## I. Plan de migration SQL (Consolidation des 14 fichiers)

1. **Inventaire & gel** : archiver les 5 scripts racine (`supabase/NENYO_*.sql`) dans `supabase/archive/` (hors chaîne d’exécution).
2. **Baseline canonique `20261221_01_canonical_schema.sql`** : tables unifiées (`projects`, `administrative_units` incluant `tg-dagl` + 13 communes, `role_assignments`, `storefronts`, `contents`, `audit_events`).
3. **Migration des données & vues de compatibilité `20261221_02_migrate_legacy.sql`** : copier toute donnée existante de `territorial_projects` / `crowdfunding_projects` vers `projects` ; créer des vues temporaires si nécessaire.
4. **Purge complète des anciennes politiques RLS `20261221_03_rls_strict.sql`** : `DROP POLICY` dynamique de **toutes** les politiques permissives existantes sur les tables sensibles, puis création des politiques `has_permission(auth.uid(), ...)` + tests pgTAP/SQL négatifs.
5. **Rollback documenté** : sauvegarde `pg_dump` préalable + script de restauration vérifié.

---

## J. Plan de transformation par lots (8 lots)

- **Lot 0 — Alignement & gel (en cours)** : validation du présent dossier A–L par le fondateur ; harmonisation version `README.md` / `package.json` / marque (`NENYO Media` au lieu de `DanyiConnectMediaHub`).
- **Lot 1 — Fondations SQL, RLS & Auth SSO** : consolidation SQL, purge RLS, `role_assignments`, cookie SSO `.nenyo.africa`, suppression du `localStorage` comme autorité de session.
- **Lot 2 — Routage multi-tenant & Référentiel canonique** : branchement réel de `tenantRouter.ts` dans `App.tsx`, page `404 Tenant inconnu`, ajout canonique `tg-dagl` + 13 communes + 2e pays de test.
- **Lot 3 — Persistance unifiée (`dataRepository.ts`)** : migration des 7 mutations mémoire de `App.tsx` et des 30 appels `localStorage` vers le repository serveur + file hors-ligne idempotente.
- **Lot 4 — Portail territorial autonome (Pilote Danyi + DAGL)** : découpage de `TerritorialShowcaseCMS.tsx` / `TerritoryExplorerView.tsx`, workflow éditorial complet (brouillon → validation → publication → archivage), séparation stricte site public / Studio.
- **Lot 5 — Commerce Core + 3 marketplaces pilotes** : suppression du doublon `AlibabaProductMarketplace.tsx`, création des vraies `storefronts` permanentes, implémentation complète de `Equipment`, `Agri` et `Services`.
- **Lot 6 — Généralisation aux 9 autres verticales + `NENYO FAMILY` & Médias** : ATS, réservations, appels d’offres, graphe généalogique avec consentements, adaptateurs médias.
- **Lot 7 — Tests E2E, Design System & Durcissement** : tests unitaires métier, tests d’isolation multi-tenant RLS, Playwright mobile 3G, documentation du Design System (5 familles d’interfaces).

---

## K. Familles d’interfaces prioritaires à maquetter avant refonte UI

1. **Institutionnelle** (Pays, District DAGL, Préfecture, Commune) : hero photo sobre, chiffres sourcés datés, Data Room, zéro badge interne « Studio » visible du public.
2. **Territoriale & Communautaire** (Canton, Village, Familles, Diaspora) : lecture simple, proximité humaine, projets locaux et services pratiques.
3. **Commerciale** (Marketplaces, Boutiques permanentes, Espace Vendeur/Acheteur) : dense, filtrable, codes propres à chaque verticale (`Equipment` ≠ `Agri` ≠ `Services`).
4. **Analytique** (Observatoire, Intelligence territoriale) : indicateurs sourcés, fiabilité, périodes, filtres territoriaux.
5. **Administrative** (NENYO Studio, RBAC, workflows) : précision, journal d’audit, validation éditoriale.

---

## L. Tests d’acceptation & les 3 preuves obligatoires

1. **Preuve 1 — Portail territorial (Danyi)** : un admin autorisé ouvre directement `danyi.nenyo.africa` (ou `/site/tg/danyi`), crée un contenu, le soumet à validation, le publie ; le contenu apparaît dans les vues autorisées de la commune et de la préfecture, et **est refusé** à un utilisateur d’une autre commune (test négatif RLS).
2. **Preuve 2 — Marketplace (`NENYO Equipment`)** : un fournisseur crée son entreprise et sa boutique permanente, publie une fiche équipement complète, reçoit une demande de devis (RFQ), répond et négocie ; l’acheteur retrouve son historique complet depuis un autre appareil.
3. **Preuve 3 — Fédération multi-pays** : un opérateur global crée un 2e pays avec une hiérarchie, une langue et une devise différentes, puis ouvre son portail **sans modifier le code source**.
4. **Contrôles techniques obligatoires** : `npm run audit`, `npm test` (tests métier réels sur `tenantRouter.ts`, grammaire FR, workflows), `npm run build` (`tsc --noEmit && vite build`), tests SQL/RLS négatifs et E2E Playwright sur écran Android d’entrée de gamme.

---

## Décisions requises du fondateur avant de coder le Lot 1

1. **Nom de domaine principal** : confirmez-vous **`nenyo.africa`** comme domaine canonique (avec redirection `*.nenyo.com` → `*.nenyo.africa`) ?
2. **Consolidation SQL** : autorisez-vous l’archivage des 5 scripts racine `supabase/NENYO_*.sql` et l’unification des tables `territorial_projects` / `crowdfunding_projects` dans une table unique `projects` (après sauvegarde `pg_dump`) ?
3. **Ordre des 3 marketplaces pilotes** : confirmez-vous le trio **`NENYO Equipment` · `NENYO Agri` · `NENYO Services`** (et la fusion/suppression du doublon `AlibabaProductMarketplace.tsx`) ?
4. **Fonctions réglementées** : confirmez-vous le **maintien en mode désactivé** des anciennes tables financières (`wallet_transactions`, `community_tontines`, `microcredit_requests`) et de toute collecte réelle tant qu’un PSP agréé BCEAO/UEMOA n’est pas contractualisé ?
5. **Nom de marque média** : renommer définitivement le module *DanyiConnect Media* en **`NENYO Media`** (avec mention *« né de DanyiConnect »* dans l’historique) ?
