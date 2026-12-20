# Architecture Multi-Sous-Domaines — `nenyo.africa` & `nenyo.com`

Ce guide prépare le passage immédiat de votre déploiement actuel (`*.workers.dev`) vers les domaines souverains **`nenyo.africa`** (principal) et **`nenyo.com`** (international/redirection), afin que chaque **marketplace**, **région**, **préfecture**, **commune**, **ville**, **canton** et **village** dispose de son **lien unique et indépendant** sans réécrire le code.

## 1. Convention d’URLs uniques

### Marketplaces indépendantes
- `https://trade.nenyo.africa` (fallback : `/markets/products`)
- `https://agro.nenyo.africa` (fallback : `/markets/agri`)
- `https://industry.nenyo.africa` (fallback : `/markets/equipment`)
- `https://services.nenyo.africa` (fallback : `/markets/services`)
- `https://logistics.nenyo.africa` (fallback : `/markets/logistics`)
- `https://property.nenyo.africa` (fallback : `/markets/realestate`)
- `https://talent.nenyo.africa` (fallback : `/markets/careers`)
- `https://tourism.nenyo.africa` (fallback : `/markets/tourism`)
- `https://business.nenyo.africa` (fallback : `/markets/opportunities`)
- `https://academy.nenyo.africa` (fallback : `/markets/learning`)
- `https://rent.nenyo.africa` (fallback : `/markets/rent`)
- `https://events.nenyo.africa` (fallback : `/markets/events`)

### Portails territoriaux autonomes (du continent au village)
- `https://togo.nenyo.africa` (Pays)
- `https://plateaux.nenyo.africa` (Région)
- `https://danyi.nenyo.africa` (Préfecture pilote)
- `https://danyi-1.nenyo.africa` & `https://danyi-2.nenyo.africa` (Communes)
- `https://atigba.nenyo.africa` (Canton)
- `https://danyi-wetrope.nenyo.africa` (Village pilote)

### Services transversaux
- `https://nenyo.africa` / `https://hub.nenyo.africa` : Lanceur central
- `https://studio.nenyo.africa` : Centre d’administration & gouvernance
- `https://auth.nenyo.africa` : Identité unique (SSO)

## 2. Configuration Cloudflare DNS & Workers (à appliquer dès l’achat des domaines)
1. Transférer les nameservers de `nenyo.africa` et `nenyo.com` sur Cloudflare.
2. Créer un enregistrement wildcard proxifié (nuage orange) :
   - `A` ou `CNAME` `@` → worker NENYO
   - `CNAME` `*` → `nenyo.africa` (SSL Full/Strict + certificat Universal SSL wildcard)
3. Ajouter les routes Cloudflare Workers :
   - `nenyo.africa/*`
   - `*.nenyo.africa/*`
   - Redirection `301` de `*.nenyo.com/*` vers `https://$1.nenyo.africa/*` (ou miroir actif selon la stratégie internationale).
4. Dans `src/services/tenantRouter.ts`, `resolveTenantFromLocation(window.location.hostname, window.location.pathname)` identifie automatiquement le sous-domaine actif et ouvre la coque plein écran dédiée sans la barre globale du hub.

## 3. SSO cross-sous-domaines (Supabase Auth)
Pour partager la session connectée entre `nenyo.africa`, `trade.nenyo.africa` et `danyi.nenyo.africa` :
- Ajouter `https://*.nenyo.africa` et `https://nenyo.africa` dans **Supabase → Authentication → URL Configuration → Redirect URLs**.
- Configurer le cookie de session sur `Domain=.nenyo.africa; Secure; SameSite=Lax`.
