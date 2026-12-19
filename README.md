# NENYO Sovereign Territorial OS — V3.0 (« Danyi-First & Ossature Territoriale Universelle »)

Infrastructure numérique territoriale souveraine africaine, focalisée à 100 % sur la **Préfecture de Danyi (Togo)** pour son déploiement opérationnel immédiat et conçue sur une **ossature territoriale polymorphe** (`territory_schemas` + `territory_nodes` `ltree` + `territory_closure` + Architecture Cell-Based) permettant l'extension progressive sans friction :

1. **Phase 1A (`ACTIVE`) — Préfecture de Danyi (Togo)** :
   - **Commune Danyi 1** (Chef-lieu : **Danyi-Apéyémé**) → 3 Cantons : **Atigba**, **Yikpa**, **Kakpa** (49 villages).
   - **Commune Danyi 2** (Chef-lieu : **Danyi-Elavagnon**) → 3 Cantons : **Danyi-Elavagnon**, **Ahlon**, **Danyi-Kpéto-Evita** (incluant **Danyi-Wétropé**).
2. **Phase 1B (`STAGING`) — Région des Plateaux** (12 Préfectures).
3. **Phase 2 (`PLANNED`) — Togo National** (5 Régions, 39 Préfectures, 117 Communes).
4. **Phase 3 (`PILOT`) — Afrique de l'Ouest** (**Mali** : 19 Régions, 156 Cercles, 703 Communes ; Bénin, Ghana, Côte d'Ivoire, Sénégal).
5. **Phase 4 — Fédération Continentale ZLECAf (54 pays)**.

## Innovations & Modules Intégrés (V3.0)
- **Navigateur Territorial Polymorphe (`TerritorialNavigator`)** : drill-down hiérarchique, routes de sous-sites (`/tg/plateaux/danyi/danyi-2/elavagnon/wetrope`), chemins `ltree`, agrégation ascendante automatique et activation en 1 clic.
- **Proof-of-Impact 3 Nœuds Indépendants** : SHA-256 + ECDSA P-256 + consensus **NENYO • Université de Lomé • Préfecture de Danyi**.
- **Wallet 12 Rails & Grand-Livre Escrow en Partie Double** : Mixx by Yas (Tmoney), Moov Money (Flooz), MTN MoMo, Orange Money, Wave, Airtel Money, M-Pesa, PAPSS, Onafriq, Stripe, PayPal, Wise.
- **Marketplace B2C & B2B + Facturation NIF/RCCM/QR + Logistique** : tarification MOQ dégressive, factures fiscales signées SHA-256 + QR, suivi transporteurs (Moto-Cargo locale, Bus Plateaux–Lomé, DHL Express, FedEx).
- **Yield Oracle IA** : Sentinel-2 NDVI/SWI + IoT sol + Météo ACMAD + prédiction rendement J+90 & prix optimal bord-champ.
- **Trust Score Généalogique (0–100)** : Arbre validé (20 pts) + Ancrage village (30 pts) + Validation Chef de Canton (50 pts) pilotant les taux de micro-crédit (`1,0 % / 1,5 % / 2,0 %`).
- **18 Rôles RBAC + ABAC `ltree`, Conformité IPDCP / CNPD Togo (Loi n° 2019-014), Gamification des 6 Cantons & Mode Hors-Ligne IndexedDB + USSD `*855#`**.

## Déploiement Cloudflare Workers
`public/_redirects` a été supprimé (cause de l'erreur `Infinite loop detected`). Le routage SPA est géré nativement par `wrangler.jsonc` (`not_found_handling: "single-page-application"`).

```bash
npm install
npm run build
npx wrangler deploy
```
