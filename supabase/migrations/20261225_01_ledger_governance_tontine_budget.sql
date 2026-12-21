-- ============================================================================
-- NENYO V29.1.0 — Grand Livre Double-Entrée, Gouvernance Multi-Niveaux,
--                 Tontine Digitale & Budget Participatif
-- Projet : NENYO AFRICA (jotstjqnqgycerlenlev)
-- Propriétaire exclusif : HorizonXpert
-- ============================================================================

-- 1. GRAND LIVRE COMPTABLE DOUBLE-ENTRÉE (IMMUTABLE SHA-256)
CREATE TABLE IF NOT EXISTS public.financial_ledger_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tx_group_id text NOT NULL,
  reference_code text NOT NULL,
  account_code text NOT NULL CHECK (
    account_code IN ('escrow', 'platform', 'village', 'organisation', 'user_wallet', 'tontine_pool')
  ),
  direction text NOT NULL CHECK (direction IN ('debit', 'credit')),
  amount_xof numeric(14,2) NOT NULL CHECK (amount_xof > 0),
  currency text NOT NULL DEFAULT 'XOF',
  description text NOT NULL,
  sha256_hash text NOT NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. WORKFLOW DE VALIDATION MULTI-NIVEAUX (VILLAGE -> CANTON -> COMMUNE -> PRÉFECTURE)
CREATE TABLE IF NOT EXISTS public.governance_validation_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL CHECK (entity_type IN ('campaign', 'project', 'kyc', 'proof')),
  entity_id text NOT NULL,
  entity_title text NOT NULL,
  amount_xof numeric(14,2) NOT NULL DEFAULT 0,
  requires_prefecture boolean NOT NULL DEFAULT false,
  stage text NOT NULL CHECK (stage IN ('village', 'canton', 'commune', 'prefecture')),
  decision text NOT NULL CHECK (decision IN ('submitted', 'approved', 'rejected', 'changes_requested')),
  actor_name text NOT NULL,
  actor_role text NOT NULL,
  actor_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  comments text,
  sha256_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. TONTINE DIGITALE (GROUPES, MEMBRES & TOURS DE ROTATION)
CREATE TABLE IF NOT EXISTS public.digital_tontines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  territory_id text NOT NULL,
  contribution_xof numeric(14,2) NOT NULL CHECK (contribution_xof > 0),
  frequency text NOT NULL DEFAULT 'monthly' CHECK (frequency IN ('weekly', 'biweekly', 'monthly')),
  current_round integer NOT NULL DEFAULT 1,
  total_rounds integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'completed', 'paused')),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tontine_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tontine_id uuid NOT NULL REFERENCES public.digital_tontines(id) ON DELETE CASCADE,
  member_name text NOT NULL,
  rotation_order integer NOT NULL CHECK (rotation_order >= 1),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  has_received_payout boolean NOT NULL DEFAULT false,
  UNIQUE (tontine_id, rotation_order)
);

CREATE TABLE IF NOT EXISTS public.tontine_rounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tontine_id uuid NOT NULL REFERENCES public.digital_tontines(id) ON DELETE CASCADE,
  round_number integer NOT NULL,
  beneficiary_name text NOT NULL,
  pot_amount_xof numeric(14,2) NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'disbursed', 'closed')),
  disbursed_at timestamptz,
  UNIQUE (tontine_id, round_number)
);

-- 4. BUDGET PARTICIPATIF (PROPOSITIONS & VOTE UNIQUE)
CREATE TABLE IF NOT EXISTS public.participatory_budget_proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  territory_id text NOT NULL,
  title text NOT NULL,
  category text NOT NULL,
  estimated_cost_xof numeric(14,2) NOT NULL CHECK (estimated_cost_xof >= 0),
  description text NOT NULL,
  author_name text NOT NULL,
  votes_count integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'shortlisted', 'funded', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.participatory_budget_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id uuid NOT NULL REFERENCES public.participatory_budget_proposals(id) ON DELETE CASCADE,
  voter_key text NOT NULL,
  voter_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (proposal_id, voter_key)
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_ledger_tx_group ON public.financial_ledger_entries(tx_group_id);
CREATE INDEX IF NOT EXISTS idx_gov_log_entity ON public.governance_validation_log(entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tontine_territory ON public.digital_tontines(territory_id);
CREATE INDEX IF NOT EXISTS idx_budget_territory ON public.participatory_budget_proposals(territory_id, votes_count DESC);

-- RLS STRICT
ALTER TABLE public.financial_ledger_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.governance_validation_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digital_tontines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tontine_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tontine_rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participatory_budget_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participatory_budget_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read ledger transparency" ON public.financial_ledger_entries FOR SELECT USING (true);
CREATE POLICY "Public read governance log" ON public.governance_validation_log FOR SELECT USING (true);
CREATE POLICY "Public read tontines" ON public.digital_tontines FOR SELECT USING (true);
CREATE POLICY "Public read tontine members" ON public.tontine_members FOR SELECT USING (true);
CREATE POLICY "Public read tontine rounds" ON public.tontine_rounds FOR SELECT USING (true);
CREATE POLICY "Public read budget proposals" ON public.participatory_budget_proposals FOR SELECT USING (true);

CREATE POLICY "Insert budget proposal" ON public.participatory_budget_proposals FOR INSERT WITH CHECK (true);
CREATE POLICY "Insert budget vote" ON public.participatory_budget_votes FOR INSERT WITH CHECK (true);
CREATE POLICY "Authenticated insert ledger" ON public.financial_ledger_entries FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated insert governance log" ON public.governance_validation_log FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated insert tontine" ON public.digital_tontines FOR INSERT WITH CHECK (auth.role() = 'authenticated');

GRANT SELECT ON public.financial_ledger_entries, public.governance_validation_log, public.digital_tontines, public.tontine_members, public.tontine_rounds, public.participatory_budget_proposals TO anon, authenticated;
GRANT INSERT ON public.participatory_budget_proposals, public.participatory_budget_votes TO anon, authenticated;
GRANT INSERT ON public.financial_ledger_entries, public.governance_validation_log, public.digital_tontines, public.tontine_members, public.tontine_rounds TO authenticated;
