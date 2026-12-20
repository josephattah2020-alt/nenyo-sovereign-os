# NENYO — Product Encyclopedia (Version 1.0)

Encyclopédie fonctionnelle de l’écosystème **NENYO** (né **DanyiConnect**, propriété d’**HorizonXpert**).
Chaque produit respecte le modèle à **3 niveaux** : **Niveau 1** (Expérience publique), **Niveau 2** (Espace de travail utilisateur), **Niveau 3** (Centre d’administration & pilotage).

## 1. Références internationales étudiées
- **Territoires & gouvernance** : Decidim, Ushahidi, Aid Management Platform (AMP).
- **Crowdfunding & transparence** : GlobalGiving (+ GlobalGiving Atlas).
- **Marketplaces** : Alibaba.com, Faire, Upwork, Airbnb.
- **Cartographie & données** : OpenStreetMap, DHIS2.

## 2. Produits socles

### 2.1 Portails Territoriaux Autonomes (`*.nenyo.africa` / `/site/<slug>`)
- **Mission** : offrir à chaque continent, sous-région, pays, région, préfecture, commune, canton et village une vitrine souveraine autonome (pilote : Préfecture de Danyi, 2 communes, 6 cantons, 55 villages dont Danyi-Wétropé).
- **Niveau 1 (Public)** : 11 rubriques configurables, hero photo, agrégation enfants, observatoire KPI, export Open Data JSON, WebRadio/WebTV.
- **Niveau 2 (Utilisateurs)** : signalement terrain (GPS + compression + SHA-256), RadioReporter, dépôt de projet, annuaire diaspora & acteurs vérifiés.
- **Niveau 3 (Admin — NENYO Studio 12 outils)** : Portal Builder, Marketplace Studio, Content Studio, Page Builder, Module Manager, Template Library, Workflow Studio, Automation Studio, Data Studio, Design Studio, Integration Hub, Access Control Center.
- **Tables & sécurité** : `territorial_workspaces` (lecture publique, écriture `authenticated`), `community_media_reports`.

### 2.2 Développement & Financement (`NENYO Development`)
- **Références** : GlobalGiving, Aid Management Platform.
- **Parcours** : cycle de vie 8 étapes (*Besoin → Diagnostic → Conception → Vérification → Publication → Mobilisation → Exécution par tranches → Impact*), 4 compteurs projets, 5 états financiers distincts (*Promis, Reçus confirmés/Escrow, Disponible, Engagés, Payés*).
- **Règle réglementaire** : aucune collecte réelle ni escrow sans **PSP agréé BCEAO/UEMOA** et audit comptable.
- **Tables & sécurité** : `territorial_projects`, `project_pledges` (lecture des coordonnées réservée aux utilisateurs authentifiés).

## 3. Les 12 Marketplaces indépendantes (`src/apps/markets/`)

| Verticale | Sous-domaine cible | Modèles | Workflow principal | Références |
| :--- | :--- | :--- | :--- | :--- |
| **NENYO Trade** | `trade.nenyo.africa` | B2B, B2C, C2C, B2G | `rfq` (MOQ, paliers, comparateur, boutique fournisseur) | Alibaba.com, Faire |
| **NENYO Agro** | `agro.nenyo.africa` | P2P, B2B, Coopératives | `rfq` (lots récoltes, contrats d’achat) | Alibaba.com, Faire |
| **NENYO Industry** | `industry.nenyo.africa` | B2B, B2G, G2B | `rfq` (machines, solaire, proforma) | Alibaba.com |
| **NENYO Services** | `services.nenyo.africa` | B2C, B2B, B2G, B2NGO | `rfq` (devis, ingénierie, maintenance) | Upwork |
| **NENYO Logistics** | `logistics.nenyo.africa` | B2B, C2C, G2B | `rfq` (fret corridor, transit Lomé) | Alibaba.com |
| **NENYO Property** | `property.nenyo.africa` | B2C, B2B, C2C | `rfq` (foncier, parcelles, titres) | Alibaba.com |
| **NENYO Talent** | `talent.nenyo.africa` | B2C, B2B, G2C | `ats` (candidatures + URL CV) | Upwork |
| **NENYO Tourism** | `tourism.nenyo.africa` | B2C, B2B | `booking` (dates séjour, guides) | Airbnb |
| **NENYO Business** | `business.nenyo.africa` | G2B, B2G, B2NGO, G2G | `tender` (NIF/RCCM, délai, soumission) | AMP, Alibaba.com |
| **NENYO Academy** | `academy.nenyo.africa` | B2C, B2B, Institutions | `enrollment` (formations, attestations) | Upwork |
| **NENYO Rent** | `rent.nenyo.africa` | C2C, B2C, B2B | `rental` (engins BTP, 4×4, salles) | Airbnb |
| **NENYO Events** | `events.nenyo.africa` | B2C, B2B, G2C, B2NGO | `ticket` (forums, foires, stands) | Airbnb |

## 4. Critères d’acceptation avant ouverture publique
1. **Zéro simulation cachée** : tout module sans PSP agréé ou flux streaming live reste explicitement étiqueté.
2. **Sécurité vérifiée** : migration RLS `20261220_nenyo_v17_1_rls_hardening.sql` appliquée dans Supabase live.
3. **Qualité continue** : `npm run audit`, `npm test` (`node --test`) et `npm run build` (`tsc --noEmit && vite build`) passent à 100 %.
4. **Contenu pilote certifié** : remplacement progressif des contenus modèles de la Préfecture de Danyi par des données vérifiées humainement.
