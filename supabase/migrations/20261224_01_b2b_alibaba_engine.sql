-- ============================================================================
-- NENYO V29.0.0 — Moteur B2B Alibaba (Paliers MOQ, Variantes, KYC, RFQ, Escrow)
-- Projet : NENYO AFRICA (jotstjqnqgycerlenlev)
-- Propriétaire exclusif : HorizonXpert
-- Conformité : RLS strict activé sur chaque table + séparation publique/privée
-- ============================================================================

-- 1. PROFILS KYC & TRUST SCORE 5 FACTEURS (FOURNISSEURS)
CREATE TABLE IF NOT EXISTS public.b2b_supplier_kyc (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  supplier_name text NOT NULL,
  territory_id text,
  rccm_number text,
  nif_number text,
  kyc_status text NOT NULL DEFAULT 'pending' CHECK (kyc_status IN ('pending', 'verified', 'rejected', 'suspended')),
  kyc_score numeric(5,2) NOT NULL DEFAULT 50 CHECK (kyc_score BETWEEN 0 AND 100),
  fulfillment_score numeric(5,2) NOT NULL DEFAULT 80 CHECK (fulfillment_score BETWEEN 0 AND 100),
  response_score numeric(5,2) NOT NULL DEFAULT 85 CHECK (response_score BETWEEN 0 AND 100),
  dispute_score numeric(5,2) NOT NULL DEFAULT 95 CHECK (dispute_score BETWEEN 0 AND 100),
  longevity_score numeric(5,2) NOT NULL DEFAULT 60 CHECK (longevity_score BETWEEN 0 AND 100),
  years_active integer NOT NULL DEFAULT 1,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. CATALOGUE PRODUITS B2B ENRICHI
CREATE TABLE IF NOT EXISTS public.b2b_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  market_id text NOT NULL,
  supplier_id uuid REFERENCES public.b2b_supplier_kyc(id) ON DELETE SET NULL,
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  category text NOT NULL,
  origin_territory text NOT NULL,
  incoterm text NOT NULL DEFAULT 'EXW' CHECK (incoterm IN ('EXW', 'FOB', 'CIF', 'DDP', 'DAP')),
  lead_time_days integer NOT NULL DEFAULT 7,
  sample_price_xof numeric(14,2),
  warranty_months integer DEFAULT 0,
  certifications text[] NOT NULL DEFAULT '{}',
  specs jsonb NOT NULL DEFAULT '{}'::jsonb,
  images text[] NOT NULL DEFAULT '{}',
  is_verified boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. PALIERS DE PRIX DÉGRESSIFS (WHOLESALE MOQ)
CREATE TABLE IF NOT EXISTS public.b2b_product_price_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.b2b_products(id) ON DELETE CASCADE,
  min_qty integer NOT NULL CHECK (min_qty >= 1),
  max_qty integer CHECK (max_qty IS NULL OR max_qty >= min_qty),
  unit_price_xof numeric(14,2) NOT NULL CHECK (unit_price_xof >= 0),
  lead_time_days integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. VARIANTES & SKU
CREATE TABLE IF NOT EXISTS public.b2b_product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.b2b_products(id) ON DELETE CASCADE,
  sku_code text NOT NULL,
  label text NOT NULL,
  packaging text,
  stock_qty integer NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  price_delta_xof numeric(14,2) NOT NULL DEFAULT 0,
  UNIQUE (product_id, sku_code)
);

-- 5. DEMANDES DE DEVIS (RFQ), CONTRE-OFFRES & PROFORMAS
CREATE TABLE IF NOT EXISTS public.b2b_rfq_quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text UNIQUE NOT NULL,
  market_id text NOT NULL,
  product_ref text NOT NULL,
  product_title text NOT NULL,
  supplier_name text NOT NULL,
  buyer_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  buyer_name text NOT NULL,
  buyer_contact text NOT NULL,
  variant_label text,
  quantity integer NOT NULL CHECK (quantity >= 1),
  unit_price_xof numeric(14,2) NOT NULL,
  subtotal_ht_xof numeric(14,2) NOT NULL,
  tva_xof numeric(14,2) NOT NULL DEFAULT 0,
  shipping_estimate_xof numeric(14,2) NOT NULL DEFAULT 0,
  total_ttc_xof numeric(14,2) NOT NULL,
  incoterm text NOT NULL DEFAULT 'EXW',
  destination_city text,
  notes text,
  status text NOT NULL DEFAULT 'rfq_sent' CHECK (
    status IN ('rfq_sent', 'quoted', 'counter_offer', 'accepted', 'proforma_issued', 'escrow_funded', 'shipped', 'delivered', 'disputed', 'cancelled')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 6. COMMANDES B2B & JALONS ESCROW
CREATE TABLE IF NOT EXISTS public.b2b_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  rfq_id uuid REFERENCES public.b2b_rfq_quotes(id) ON DELETE SET NULL,
  buyer_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  supplier_id uuid REFERENCES public.b2b_supplier_kyc(id) ON DELETE SET NULL,
  total_ttc_xof numeric(14,2) NOT NULL CHECK (total_ttc_xof >= 0),
  escrow_status text NOT NULL DEFAULT 'awaiting_deposit' CHECK (
    escrow_status IN ('awaiting_deposit', 'deposit_held', 'partially_released', 'fully_released', 'refunded', 'disputed')
  ),
  psp_provider text,
  psp_reference text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.b2b_order_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.b2b_orders(id) ON DELETE CASCADE,
  step_index integer NOT NULL,
  label text NOT NULL,
  share_pct numeric(5,2) NOT NULL CHECK (share_pct > 0 AND share_pct <= 100),
  amount_xof numeric(14,2) NOT NULL CHECK (amount_xof >= 0),
  status text NOT NULL DEFAULT 'locked' CHECK (status IN ('locked', 'ready_for_release', 'released', 'disputed')),
  proof_url text,
  released_at timestamptz
);

-- INDEXES DE PERFORMANCE (< 300 ms)
CREATE INDEX IF NOT EXISTS idx_b2b_products_market ON public.b2b_products(market_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_b2b_tiers_product ON public.b2b_product_price_tiers(product_id, min_qty);
CREATE INDEX IF NOT EXISTS idx_b2b_variants_product ON public.b2b_product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_b2b_rfq_buyer ON public.b2b_rfq_quotes(buyer_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_b2b_orders_buyer ON public.b2b_orders(buyer_user_id, created_at DESC);

-- ACTIVATION RLS STRICT
ALTER TABLE public.b2b_supplier_kyc ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.b2b_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.b2b_product_price_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.b2b_product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.b2b_rfq_quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.b2b_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.b2b_order_milestones ENABLE ROW LEVEL SECURITY;

-- Lecture publique contrôlée (catalogue, paliers, variantes, profils KYC vérifiés)
CREATE POLICY "Public read verified KYC" ON public.b2b_supplier_kyc
  FOR SELECT USING (kyc_status = 'verified' OR auth.uid() = owner_user_id);

CREATE POLICY "Public read active B2B products" ON public.b2b_products
  FOR SELECT USING (is_active = true);

CREATE POLICY "Public read B2B tiers" ON public.b2b_product_price_tiers
  FOR SELECT USING (true);

CREATE POLICY "Public read B2B variants" ON public.b2b_product_variants
  FOR SELECT USING (true);

-- RFQ : insertion publique ou authentifiée, lecture strictement propriétaire
CREATE POLICY "Insert RFQ" ON public.b2b_rfq_quotes
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Buyer read own RFQ" ON public.b2b_rfq_quotes
  FOR SELECT USING (auth.uid() = buyer_user_id);

-- Commandes & Escrow : lecture strictement acheteur
CREATE POLICY "Buyer read own orders" ON public.b2b_orders
  FOR SELECT USING (auth.uid() = buyer_user_id);

CREATE POLICY "Buyer read own milestones" ON public.b2b_order_milestones
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.b2b_orders o
      WHERE o.id = b2b_order_milestones.order_id
        AND o.buyer_user_id = auth.uid()
    )
  );

-- GRANTS explicites
GRANT SELECT ON public.b2b_supplier_kyc, public.b2b_products, public.b2b_product_price_tiers, public.b2b_product_variants TO anon, authenticated;
GRANT INSERT ON public.b2b_rfq_quotes TO anon, authenticated;
GRANT SELECT ON public.b2b_rfq_quotes, public.b2b_orders, public.b2b_order_milestones TO authenticated;
