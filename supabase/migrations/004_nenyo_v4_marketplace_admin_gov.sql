-- ============================================================================
-- NENYO Sovereign Territorial OS — Migration 004 (V4.0)
-- Marketplace Internationale B2B/B2C (Alibaba-Grade : RFQ, Trade Assurance,
-- Seller Center, KYB), Espaces Administration Multi-Niveaux & Hub X-Road Gov
-- ============================================================================

-- 1. Demandes d'agrément Vendeur / Coopérative (KYB - Gold Supplier)
CREATE TABLE IF NOT EXISTS public.seller_kyb_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  territory_path LTREE NOT NULL,
  business_name TEXT NOT NULL,
  nif TEXT NOT NULL,
  rccm TEXT NOT NULL,
  canton_or_city TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('STANDARD', 'VERIFIED_COOP', 'GOLD_EXPORT')),
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')) DEFAULT 'PENDING',
  reviewed_by_did TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Appels d'offres B2B (RFQ - Request for Quotation)
CREATE TABLE IF NOT EXISTS public.rfq_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  territory_path LTREE NOT NULL,
  buyer_name TEXT NOT NULL,
  buyer_country TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  target_qty TEXT NOT NULL,
  target_budget_fcfa BIGINT NOT NULL,
  incoterm TEXT NOT NULL DEFAULT 'FOB Lomé',
  deadline DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('OPEN', 'QUOTED', 'AWARDED', 'CLOSED')) DEFAULT 'OPEN',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.rfq_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id UUID NOT NULL REFERENCES public.rfq_requests(id) ON DELETE CASCADE,
  seller_name TEXT NOT NULL,
  seller_nif TEXT NOT NULL,
  unit_price_fcfa BIGINT NOT NULL,
  total_price_fcfa BIGINT NOT NULL,
  lead_time_days INT NOT NULL,
  notes TEXT,
  accepted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Commandes Marketplace protégées par Trade Assurance Escrow
CREATE TABLE IF NOT EXISTS public.trade_orders_escrow (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  territory_path LTREE NOT NULL,
  buyer_name TEXT NOT NULL,
  items_json JSONB NOT NULL,
  subtotal_fcfa BIGINT NOT NULL,
  shipping_fcfa BIGINT NOT NULL DEFAULT 0,
  tva_fcfa BIGINT NOT NULL DEFAULT 0,
  total_fcfa BIGINT NOT NULL,
  payment_rail TEXT NOT NULL,
  escrow_status TEXT NOT NULL CHECK (escrow_status IN ('HELD_IN_ESCROW', 'SHIPPED', 'INSPECTED', 'RELEASED_TO_SELLER', 'DISPUTED')) DEFAULT 'HELD_IN_ESCROW',
  sha256_contract TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Connecteurs d'Interopérabilité Écosystèmes Gouvernementaux (X-Road / API Gateway)
CREATE TABLE IF NOT EXISTS public.gov_interop_connectors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code CHAR(2) NOT NULL,
  scope TEXT NOT NULL CHECK (scope IN ('NATIONAL_GOV', 'REGIONAL_WA', 'CONTINENTAL_AF', 'DONOR_UN')),
  institution_name TEXT NOT NULL,
  service_name TEXT NOT NULL,
  protocol TEXT NOT NULL, -- REST OAuth2, X-Road, W3C VC, ISO 20022, OGC WMS
  official_url TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('CONNECTED', 'SANDBOX', 'PLANNED')) DEFAULT 'SANDBOX',
  last_ping_ms INT DEFAULT 120,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Journal d'Audit Administratif Immuable (Multi-niveaux)
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_did TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  territory_path LTREE NOT NULL,
  action_type TEXT NOT NULL,
  target_ref TEXT NOT NULL,
  summary TEXT NOT NULL,
  sha256_seal TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.seller_kyb_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rfq_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trade_orders_escrow ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rfq_public_read ON public.rfq_requests;
CREATE POLICY rfq_public_read ON public.rfq_requests FOR SELECT USING (TRUE);
