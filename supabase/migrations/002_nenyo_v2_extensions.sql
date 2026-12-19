-- ============================================================================
-- NENYO OS V2.0 — EXTENSIONS SOUVERAINES (E-GOV, TONTINES, MICRO-CRÉDIT,
-- CROWDEQUITY, MÉDIAS, GÉNÉALOGIE, IOT TÉLÉMÉTRIE & ANCRAGE MERKLE)
-- ============================================================================

CREATE TABLE IF NOT EXISTS egov_civil_acts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instance_id UUID NOT NULL REFERENCES sovereign_instances(id) ON DELETE CASCADE,
  citizen_did TEXT NOT NULL,
  act_type VARCHAR(48) NOT NULL,
  applicant_name TEXT NOT NULL,
  municipality TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'en_traitement',
  ecdsa_signature TEXT,
  sha256_cert CHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS participatory_budget_votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instance_id UUID NOT NULL REFERENCES sovereign_instances(id) ON DELETE CASCADE,
  proposal_code VARCHAR(48) NOT NULL,
  citizen_did TEXT NOT NULL,
  vote_weight SMALLINT NOT NULL DEFAULT 1,
  signature_hex TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(instance_id, proposal_code, citizen_did)
);

CREATE TABLE IF NOT EXISTS community_tontines (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instance_id UUID NOT NULL REFERENCES sovereign_instances(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  contribution_amount BIGINT NOT NULL,
  currency VARCHAR(6) NOT NULL DEFAULT 'XOF',
  frequency VARCHAR(24) NOT NULL DEFAULT 'mensuel',
  members_count INT NOT NULL DEFAULT 12,
  current_cycle INT NOT NULL DEFAULT 1,
  pot_amount BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS microcredit_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instance_id UUID NOT NULL REFERENCES sovereign_instances(id) ON DELETE CASCADE,
  citizen_did TEXT NOT NULL,
  trust_score SMALLINT NOT NULL,
  amount BIGINT NOT NULL,
  duration_months SMALLINT NOT NULL,
  interest_rate NUMERIC(4,2) NOT NULL DEFAULT 1.50,
  purpose TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'pre_approuve',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS iot_telemetry_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instance_id UUID NOT NULL REFERENCES sovereign_instances(id) ON DELETE CASCADE,
  asset_code VARCHAR(48) NOT NULL,
  asset_type VARCHAR(16) NOT NULL,
  metric_payload JSONB NOT NULL,
  battery_soc NUMERIC(5,2),
  flow_rate_m3h NUMERIC(6,2),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_merkle_anchors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instance_id UUID NOT NULL REFERENCES sovereign_instances(id) ON DELETE CASCADE,
  merkle_root CHAR(64) NOT NULL,
  leaf_count INT NOT NULL,
  anchored_by_did TEXT NOT NULL,
  ecdsa_signature TEXT NOT NULL,
  anchored_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE egov_civil_acts ENABLE ROW LEVEL SECURITY;
ALTER TABLE participatory_budget_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_tontines ENABLE ROW LEVEL SECURITY;
ALTER TABLE microcredit_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE iot_telemetry_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_merkle_anchors ENABLE ROW LEVEL SECURITY;
