# nenyo — Infrastructure Numérique Territoriale Souveraine (V1.0 Sovereign OS)

> **« Connecter les territoires. Transformer les vies. »**

## Architecture & Innovations V1.0
- **Charte officielle nenyo** (`#5B2D8E`, `#8E2DE2`, `#FF6B35`, `#00966E`, `#0D0D2B`) + PWA offline-first (`Service Worker` + `localStorage` persistant).
- **4 Niveaux UX adaptatifs en temps réel** : Rural Pictogrammes + Synthèse Vocale (`Web Speech API`) + Simulateur USSD `*855#`, Standard Citoyen, Professionnel/Collectivité, Gouvernemental/Décideur.
- **5 Langues intégrées** : Français (`fr`), English (`en`), Éwé (`ee`), Kabyè (`kbp`), Bambara (`bm`).
- **10 Modules Phase 1A + Innovations Phase 1B** :
  1. Identité Citoyenne Souveraine (DID `did:nenyo:...`, QR vectoriel, KYC 1–3, Trust Score 0–100, 14 rôles RBAC, Auth sécurisée).
  2. Crowdfunding Territorial + Smart Escrow + **Proof-of-Impact SHA-256 réel** (`Web Crypto API`) + Vérificateur Public 1-clic.
  3. Wallet & Mobile Money multi-rails (Tmoney/Mixx, Flooz/Moov, Orange Money, MTN MoMo, Wave, Stripe, PayPal) avec calcul transparent des frais (3 % / 1 %).
  4. SIG Territorial interactif (pilote **Préfecture de Danyi, Togo** + instance **Mali**) + Signalement Citoyen géolocalisé (mode anonyme & alertes prioritaires) + Télémétrie IoT **NENYO Energy & Water**.
  5. Observatoire & Impact (Scorecard, SROI, Simulateur Budgétaire IA, Assistant IA Territorial, Export CSV).
  6. Annuaires Territoriaux (Diaspora, Entreprises, Services Publics, Associations) + **Pont Natif EQUIPMALL**.
  7. Console **Feature Flags** live + **NENYO Replicator** (duplication multi-pays isolée en 10 secondes + export SQL/JSON).

## Installation & Déploiement (Termux -> GitHub -> Cloudflare Workers)

```bash
mkdir -p ~/nenyo-os && cd ~/nenyo-os
unzip -o ~/storage/downloads/NENYO_V1_0_SOVEREIGN_OS.zip
npm install
npm run build
```

Déploiement Cloudflare Workers :
```bash
git init && git branch -M main
git add -A && git commit -m "NENYO V1.0 Sovereign Territorial OS"
# Connecter votre dépôt GitHub puis déployer via Cloudflare Workers (wrangler.jsonc inclus)
```
