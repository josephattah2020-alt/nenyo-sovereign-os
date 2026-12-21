import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Plus, ShieldCheck, Users, Vote } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { persistToSupabaseTable } from '../../services/supabaseClient';

interface TontineGroup {
  id: string;
  title: string;
  contributionXof: number;
  frequency: 'weekly' | 'biweekly' | 'monthly';
  currentRound: number;
  members: string[];
}

interface BudgetProposal {
  id: string;
  title: string;
  category: string;
  estimatedCostXof: number;
  authorName: string;
  votes: number;
}

interface LedgerPair {
  txGroupId: string;
  reference: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amountXof: number;
  sha256: string;
  at: string;
}

interface GovWorkflowItem {
  id: string;
  title: string;
  amountXof: number;
  stage: 'village' | 'canton' | 'commune' | 'prefecture';
  approved: boolean;
}

const TONTINE_KEY = 'nenyo_v291_tontines';
const BUDGET_KEY = 'nenyo_v291_budget';
const VOTES_KEY = 'nenyo_v291_budget_votes';
const LEDGER_KEY = 'nenyo_v291_ledger';
const GOV_KEY = 'nenyo_v291_gov_queue';

const SEED_TONTINES: TontineGroup[] = [
  {
    id: 'ton-1',
    title: 'Tontine Coopérative Danyi-Wétropé',
    contributionXof: 25000,
    frequency: 'monthly',
    currentRound: 1,
    members: ['Komi A.', 'Afi M.', 'Kossi D.', 'Ama T.'],
  },
];

const SEED_BUDGET: BudgetProposal[] = [
  { id: 'bp-1', title: 'Éclairage solaire carrefour marché', category: 'Énergie', estimatedCostXof: 1800000, authorName: 'Comité Jeunes', votes: 14 },
  { id: 'bp-2', title: 'Réhabilitation borne-fontaine Nord', category: 'Eau', estimatedCostXof: 2400000, authorName: 'Association Femmes', votes: 19 },
];

const SEED_GOV: GovWorkflowItem[] = [
  { id: 'gv-1', title: 'Forage solaire communautaire Danyi 2', amountXof: 6500000, stage: 'commune', approved: false },
  { id: 'gv-2', title: 'Bibliothèque scolaire EPP Atigba', amountXof: 2100000, stage: 'canton', approved: false },
];

function quickHash(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `sha256-${(h >>> 0).toString(16).padStart(8, '0')}`;
}

function fmtXof(n: number): string {
  return `${Math.round(n).toLocaleString('fr-FR')} FCFA`;
}

interface CommunityCivicFintechHubProps {
  territoryId: string;
  territoryName: string;
}

export const CommunityCivicFintechHub: React.FC<CommunityCivicFintechHubProps> = ({
  territoryId,
  territoryName,
}) => {
  const [tab, setTab] = useState<'tontine' | 'budget' | 'ledger'>('tontine');
  const [tontines, setTontines] = useState<TontineGroup[]>(() => readLocalCache<TontineGroup[]>(TONTINE_KEY) || SEED_TONTINES);
  const [newTontineTitle, setNewTontineTitle] = useState('');
  const [newTontineAmount, setNewTontineAmount] = useState('10000');

  const [proposals, setProposals] = useState<BudgetProposal[]>(() => readLocalCache<BudgetProposal[]>(BUDGET_KEY) || SEED_BUDGET);
  const [votedIds, setVotedIds] = useState<string[]>(() => readLocalCache<string[]>(VOTES_KEY) || []);
  const [newPropTitle, setNewPropTitle] = useState('');
  const [newPropCost, setNewPropCost] = useState('500000');

  const [ledger, setLedger] = useState<LedgerPair[]>(() => readLocalCache<LedgerPair[]>(LEDGER_KEY) || []);
  const [govItems, setGovItems] = useState<GovWorkflowItem[]>(() => readLocalCache<GovWorkflowItem[]>(GOV_KEY) || SEED_GOV);

  const createTontine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTontineTitle.trim()) return;
    const item: TontineGroup = {
      id: `ton-${Date.now()}`,
      title: newTontineTitle.trim(),
      contributionXof: Math.max(1000, Number(newTontineAmount) || 10000),
      frequency: 'monthly',
      currentRound: 1,
      members: ['Membre fondateur', 'Membre 2', 'Membre 3'],
    };
    const next = [item, ...tontines];
    setTontines(next);
    writeLocalCache(TONTINE_KEY, next);
    void persistToSupabaseTable('digital_tontines', {
      title: item.title,
      territory_id: territoryId,
      contribution_xof: item.contributionXof,
      frequency: item.frequency,
      current_round: item.currentRound,
      total_rounds: item.members.length,
      status: 'active',
    });
    setNewTontineTitle('');
  };

  const advanceRound = (t: TontineGroup) => {
    const nextRound = (t.currentRound % t.members.length) + 1;
    const next = tontines.map((x) => (x.id === t.id ? { ...x, currentRound: nextRound } : x));
    setTontines(next);
    writeLocalCache(TONTINE_KEY, next);
    const beneficiary = t.members[nextRound - 1];
    const pot = t.contributionXof * t.members.length;
    const txId = `TX-TON-${Date.now()}`;
    const entry: LedgerPair = {
      txGroupId: txId,
      reference: `TONTINE-R${nextRound}`,
      description: `${t.title} → tour ${nextRound} (${beneficiary})`,
      debitAccount: 'tontine_pool',
      creditAccount: 'user_wallet',
      amountXof: pot,
      sha256: quickHash(`${txId}-${pot}-${beneficiary}`),
      at: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    const nextLedger = [entry, ...ledger];
    setLedger(nextLedger);
    writeLocalCache(LEDGER_KEY, nextLedger);
  };

  const addProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPropTitle.trim()) return;
    const prop: BudgetProposal = {
      id: `bp-${Date.now()}`,
      title: newPropTitle.trim(),
      category: 'Communauté',
      estimatedCostXof: Math.max(0, Number(newPropCost) || 0),
      authorName: `Citoyen (${territoryName})`,
      votes: 0,
    };
    const next = [prop, ...proposals];
    setProposals(next);
    writeLocalCache(BUDGET_KEY, next);
    void persistToSupabaseTable('participatory_budget_proposals', {
      territory_id: territoryId,
      title: prop.title,
      category: prop.category,
      estimated_cost_xof: prop.estimatedCostXof,
      description: prop.title,
      author_name: prop.authorName,
      votes_count: 0,
    });
    setNewPropTitle('');
  };

  const castVote = (id: string) => {
    if (votedIds.includes(id)) return;
    const nextVotes = [...votedIds, id];
    const nextProps = proposals.map((p) => (p.id === id ? { ...p, votes: p.votes + 1 } : p));
    setVotedIds(nextVotes);
    setProposals(nextProps);
    writeLocalCache(VOTES_KEY, nextVotes);
    writeLocalCache(BUDGET_KEY, nextProps);
  };

  const advanceGov = (gv: GovWorkflowItem) => {
    const order: GovWorkflowItem['stage'][] = ['village', 'canton', 'commune', 'prefecture'];
    const idx = order.indexOf(gv.stage);
    const needsPref = gv.amountXof >= 5000000;
    const maxIdx = needsPref ? 3 : 2;
    const nextStage = order[Math.min(idx + 1, maxIdx)];
    const done = idx >= maxIdx;
    const next = govItems.map((x) => (x.id === gv.id ? { ...x, stage: nextStage, approved: done } : x));
    setGovItems(next);
    writeLocalCache(GOV_KEY, next);
    void persistToSupabaseTable('governance_validation_log', {
      entity_type: 'campaign',
      entity_id: gv.id,
      entity_title: gv.title,
      amount_xof: gv.amountXof,
      requires_prefecture: needsPref,
      stage: nextStage,
      decision: done ? 'approved' : 'submitted',
      actor_name: 'Validateur NENYO',
      actor_role: nextStage,
      sha256_hash: quickHash(`${gv.id}-${nextStage}-${Date.now()}`),
    });
  };

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <div>
          <div className="v6-kicker">FINTECH &amp; DÉMOCRATIE LOCALE · {territoryName.toUpperCase()}</div>
          <h3 className="v6-h3">Tontine digitale, Budget participatif &amp; Grand livre</h3>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        <button type="button" className={`v6-pill-btn ${tab === 'tontine' ? 'active' : ''}`} onClick={() => setTab('tontine')}>
          <Users size={13} /> Tontine digitale
        </button>
        <button type="button" className={`v6-pill-btn ${tab === 'budget' ? 'active' : ''}`} onClick={() => setTab('budget')}>
          <Vote size={13} /> Budget participatif
        </button>
        <button type="button" className={`v6-pill-btn ${tab === 'ledger' ? 'active' : ''}`} onClick={() => setTab('ledger')}>
          <BookOpen size={13} /> Grand livre &amp; Validation
        </button>
      </div>

      {tab === 'tontine' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <form onSubmit={createTontine} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input className="v6-input" style={{ flex: 2 }} placeholder="Nom du groupe tontine..." value={newTontineTitle} onChange={(e) => setNewTontineTitle(e.target.value)} required />
            <input className="v6-input" style={{ flex: 1 }} type="number" min={1000} value={newTontineAmount} onChange={(e) => setNewTontineAmount(e.target.value)} />
            <button type="submit" className="v6-btn v6-btn-primary"><Plus size={14} /> Créer</button>
          </form>
          {tontines.map((t) => {
            const beneficiary = t.members[(t.currentRound - 1) % t.members.length];
            const pot = t.contributionXof * t.members.length;
            return (
              <div key={t.id} style={{ padding: 12, borderRadius: 12, border: '1px solid #e5e7eb', background: '#f8f7fc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <strong>{t.title}</strong>
                  <span style={{ fontSize: '0.78rem', color: '#ea580c', fontWeight: 700 }}>Cagnotte / tour : {fmtXof(pot)}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#4b5563', marginTop: 4 }}>
                  Tour {t.currentRound}/{t.members.length} · Bénéficiaire : <strong>{beneficiary}</strong> · Cotisation : {fmtXof(t.contributionXof)}
                </div>
                <button type="button" className="v6-btn v6-btn-ghost" style={{ marginTop: 8 }} onClick={() => advanceRound(t)}>
                  Valider le tour &amp; journaliser au Grand livre →
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'budget' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <form onSubmit={addProposal} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input className="v6-input" style={{ flex: 2 }} placeholder="Proposer un projet pour le budget participatif..." value={newPropTitle} onChange={(e) => setNewPropTitle(e.target.value)} required />
            <input className="v6-input" style={{ flex: 1 }} type="number" min={0} value={newPropCost} onChange={(e) => setNewPropCost(e.target.value)} />
            <button type="submit" className="v6-btn v6-btn-primary"><Plus size={14} /> Soumettre</button>
          </form>
          {[...proposals].sort((a, b) => b.votes - a.votes).map((p) => {
            const hasVoted = votedIds.includes(p.id);
            return (
              <div key={p.id} style={{ padding: 12, borderRadius: 12, border: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <strong>{p.title}</strong>
                  <div style={{ fontSize: '0.76rem', color: '#6b7280' }}>{p.category} · {fmtXof(p.estimatedCostXof)} · {p.votes} vote(s)</div>
                </div>
                <button type="button" className={`v6-btn ${hasVoted ? 'v6-btn-ghost' : 'v6-btn-primary'}`} disabled={hasVoted} onClick={() => castVote(p.id)}>
                  {hasVoted ? <><CheckCircle2 size={14} /> Voté</> : <><Vote size={14} /> Voter</>}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'ledger' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <strong style={{ fontSize: '0.84rem', color: '#1e1b4b' }}>File de validation multi-niveaux (Seuil Préfecture : 5 000 000 FCFA)</strong>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              {govItems.map((gv) => (
                <div key={gv.id} style={{ padding: 10, borderRadius: 10, border: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <div>
                    <strong style={{ fontSize: '0.82rem' }}>{gv.title}</strong>
                    <div style={{ fontSize: '0.74rem', color: '#6b7280' }}>
                      {fmtXof(gv.amountXof)} · Étape : <strong>{gv.stage.toUpperCase()}</strong> {gv.amountXof >= 5000000 ? '· Visa Préfecture requis' : ''}
                    </div>
                  </div>
                  <button type="button" className="v6-btn v6-btn-ghost" disabled={gv.approved} onClick={() => advanceGov(gv)}>
                    {gv.approved ? <><ShieldCheck size={14} /> Approuvé</> : 'Approuver étape →'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div style={{ borderTop: '1px dashed #d1d5db', paddingTop: 10 }}>
            <strong style={{ fontSize: '0.84rem', color: '#1e1b4b' }}>Écritures double-entrée (Débit / Crédit) — {ledger.length}</strong>
            {ledger.length === 0 ? (
              <p style={{ fontSize: '0.78rem', color: '#6b7280', margin: '6px 0 0' }}>
                Aucune écriture locale enregistrée. Validez un tour de tontine pour générer une écriture double-entrée scellée.
              </p>
            ) : (
              ledger.slice(0, 6).map((l) => (
                <div key={l.txGroupId} style={{ padding: 8, marginTop: 6, borderRadius: 8, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '0.75rem' }}>
                  <div><strong>{l.reference}</strong> — {l.description}</div>
                  <div style={{ color: '#475569' }}>Débit : <code>{l.debitAccount}</code> / Crédit : <code>{l.creditAccount}</code> · <strong>{fmtXof(l.amountXof)}</strong> · <code>{l.sha256}</code></div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
