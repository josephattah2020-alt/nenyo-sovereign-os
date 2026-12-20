# NENYO V22.0 — Infrastructure Numérique Territoriale Panafricaine

> **Connecter les territoires. Transformer les vies.**  
> **Propriété intellectuelle** : HorizonXpert  
> **Version** : `22.0.0`

NENYO est une infrastructure numérique territoriale fédérée conçue pour connecter les habitants, la diaspora, les entreprises, les associations et les collectivités autour d'un socle commun, déployable par configuration de la **Préfecture de Danyi (Togo)** au continent africain.

## Ce que corrige la refonte V22.0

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

## Nouveautés Lot 2 (V22.0.0)
- **3 workspaces pilotes autonomes** branchés sur `src/services/dataRepository.ts` :
  - `src/apps/markets/equipment/EquipmentWorkspace.tsx` (fiches techniques, garantie, pièces détachées, option montage, proforma NIF/RCCM)
  - `src/apps/markets/agri/AgriWorkspace.tsx` (lots de récolte, filtres par grade, saisonnalité, estimateur de tonnage, contrat d’achat de lot)
  - `src/apps/markets/services/ServicesWorkspace.tsx` (prestataires vérifiés, cycle en 4 jalons, demande de mission structurée)
- **Suppression du doublon** `AlibabaProductMarketplace` dans `EconomyAndProjectsView.tsx`.
