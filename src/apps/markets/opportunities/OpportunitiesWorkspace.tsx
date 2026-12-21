import React, { useState } from 'react';
import { CheckCircle2, ClipboardList, FileText, ShieldCheck } from 'lucide-react';
import { MarketPipelinePanel } from '../MarketPipelinePanel';
import { readLocalCache, saveRecord, writeLocalCache } from '../../../services/dataRepository';
import { withDemoFallback } from '../../../services/demoConfig';
import { DataOriginBadge } from '../../../components/v6/DataOriginBadge';

interface OpportunitiesWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

const TENDERS = [
  {
    id: 'ao-solar-danyi',
    ref: 'AO-2026-014',
    title: 'Fourniture & pose 12 lampadaires solaires autonomes — Atigba',
    buyer: 'Commune de Danyi 1',
    budgetXof: 9600000,
    deadline: '2027-01-25',
    criteria: 'Prix 40 % · Qualité technique 35 % · Garantie & SAV 25 %',
  },
  {
    id: 'ao-forage-kpalime',
    ref: 'AO-2026-019',
    title: 'Réhabilitation forage solaire + château d’eau 10 m³',
    buyer: 'Préfecture de Kloto',
    budgetXof: 14500000,
    deadline: '2027-02-10',
    criteria: 'Expérience BTP 40 % · Prix 35 % · Délai 25 %',
  },
];

type TenderStage = 'ouvert' | 'soumis' | 'evaluation' | 'attribue';
interface BidRecord {
  bidCode: string;
  tenderRef: string;
  companyName: string;
  bidAmountXof: number;
  stage: TenderStage;
  isDemo?: boolean;
}

const BID_KEY = 'nenyo_v304_tender_bids';
const SEED_BIDS: BidRecord[] = [
  { bidCode: 'SOUM-2026-8841', tenderRef: 'AO-2026-014', companyName: 'Énergie Plateaux SARL', bidAmountXof: 9150000, stage: 'evaluation', isDemo: true },
];

export const OpportunitiesWorkspace: React.FC<OpportunitiesWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [selected, setSelected] = useState(TENDERS[0]);
  const [companyName, setCompanyName] = useState('');
  const [bidAmount, setBidAmount] = useState('9200000');
  const [techNote, setTechNote] = useState('');
  const [saveState, setSaveState] = useState<'server_live' | 'local_saved' | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [bids, setBids] = useState<BidRecord[]>(() =>
    withDemoFallback(readLocalCache<BidRecord[]>(BID_KEY), SEED_BIDS)
  );

  const handleBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;
    const code = `SOUM-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const amt = Math.max(0, Number(bidAmount) || 0);
    const entry: BidRecord = {
      bidCode: code,
      tenderRef: selected.ref,
      companyName: companyName.trim(),
      bidAmountXof: amt,
      stage: 'soumis',
      isDemo: false,
    };
    const next = [entry, ...bids];
    setBids(next);
    writeLocalCache(BID_KEY, next);

    const res = await saveRecord('opportunity_applications', 'nenyo_v23_opportunity_applications', {
      market_id: 'opportunities',
      tender_ref: selected.ref,
      bid_code: code,
      company_name: companyName.trim(),
      bid_amount_fcfa: amt,
      technical_note: techNote.trim(),
      territory: territoryName,
      status: 'soumis',
      created_at: new Date().toISOString(),
    });
    setSaveState(res.savedRemote ? 'server_live' : 'local_saved');
    const msg = res.savedRemote
      ? `Soumission confidentielle ${code} enregistrée sur le serveur.`
      : `Soumission ${code} sauvegardée localement en attente de sync.`;
    setStatusMsg(msg);
    onNotify?.(msg);
    setCompanyName('');
    setTechNote('');
    setRefreshTick((n) => n + 1);
  };

  const advanceBid = (code: string) => {
    const order: TenderStage[] = ['ouvert', 'soumis', 'evaluation', 'attribue'];
    const next = bids.map((b) =>
      b.bidCode === code ? { ...b, stage: order[Math.min(order.indexOf(b.stage) + 1, order.length - 1)] } : b
    );
    setBids(next);
    writeLocalCache(BID_KEY, next);
  };

  return (
    <section className="v22-pilot-box" style={{ borderColor: '#7C3AED33' }}>
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker" style={{ color: '#7C3AED' }}>
            <ClipboardList size={12} /> NENYO APPELS D’OFFRES &amp; ACHATS PUBLICS / B2G
          </span>
          <h3>Consultations, critères pondérés, soumissions confidentielles &amp; attribution</h3>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 8, marginBottom: 12 }}>
        {TENDERS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelected(t)}
            style={{
              textAlign: 'left',
              padding: 10,
              borderRadius: 10,
              cursor: 'pointer',
              border: selected.id === t.id ? '2px solid #7C3AED' : '1px solid #e2e8f0',
              background: selected.id === t.id ? '#f5f3ff' : '#fff',
            }}
          >
            <strong style={{ fontSize: '0.78rem', color: '#6D28D9' }}>{t.ref} · {t.buyer}</strong>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginTop: 2 }}>{t.title}</div>
            <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: 3 }}>
              Plafond : <strong>{t.budgetXof.toLocaleString('fr-FR')} FCFA</strong> · Échéance {t.deadline}
            </div>
            <div style={{ fontSize: '0.67rem', color: '#64748b', marginTop: 3 }}>{t.criteria}</div>
          </button>
        ))}
      </div>

      <form className="v22-pilot-form" onSubmit={handleBid}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <div className="v22-form-title">Déposer une soumission confidentielle — {selected.ref}</div>
          {saveState && <DataOriginBadge state={saveState} />}
        </div>
        <div className="v22-form-row">
          <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Soumissionnaire / Entreprise *" required />
          <input type="number" min={0} step={50000} value={bidAmount} onChange={(e) => setBidAmount(e.target.value)} placeholder="Montant TTC (FCFA)" />
        </div>
        <input type="text" value={techNote} onChange={(e) => setTechNote(e.target.value)} placeholder="Références techniques, délai d’exécution & garantie…" />
        <button type="submit" className="v22-submit-btn" style={{ background: '#7C3AED' }}>
          <FileText size={13} /> Sceller et déposer la soumission
        </button>
        {statusMsg && <div className="v22-status-note">{statusMsg}</div>}
      </form>

      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {bids.slice(0, 4).map((b) => (
          <div key={b.bidCode} style={{ padding: 9, borderRadius: 10, border: '1px solid #ddd6fe', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '0.8rem', color: '#5b21b6' }}>{b.bidCode}</strong>
              <span style={{ fontSize: '0.72rem', color: '#475569' }}>{b.tenderRef} · {b.companyName} · {b.bidAmountXof.toLocaleString('fr-FR')} FCFA</span>
              <DataOriginBadge state={b.isDemo ? 'demo_seed' : 'local_saved'} />
            </div>
            {b.stage !== 'attribue' ? (
              <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px' }} onClick={() => advanceBid(b.bidCode)}>
                <ShieldCheck size={12} /> {b.stage === 'soumis' ? 'Passer en évaluation' : 'Attribuer le marché'}
              </button>
            ) : (
              <span style={{ fontSize: '0.7rem', color: '#166534', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <CheckCircle2 size={12} /> Attribué
              </span>
            )}
          </div>
        ))}
      </div>

      <MarketPipelinePanel marketId="opportunities" tableName="opportunity_applications" localCacheKey="nenyo_v23_opportunity_applications" title="Dossiers d’opportunités" accentColor="#7C3AED" refreshTrigger={refreshTick} />
    </section>
  );
};
