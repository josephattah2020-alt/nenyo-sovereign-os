import React, { useState } from 'react';
import { CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import { MarketPipelinePanel } from '../MarketPipelinePanel';
import { readLocalCache, saveRecord, writeLocalCache } from '../../../services/dataRepository';
import { DataOriginBadge } from '../../../components/v6/DataOriginBadge';

interface RentWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

const RENTALS = [
  { id: 'rnt-tricycle', title: 'Tricycle utilitaire charge 1T', dailyRate: 18000, deposit: 50000 },
  { id: 'rnt-group-elect', title: 'Groupe électrogène 25 kVA silencieux', dailyRate: 45000, deposit: 150000 },
  { id: 'rnt-salle', title: 'Salle de conférence équipée (120 places)', dailyRate: 75000, deposit: 100000 },
];

type RentStage = 'reserve' | 'remis' | 'restitue';
interface RentContract {
  contractCode: string;
  itemTitle: string;
  renterName: string;
  days: number;
  totalXof: number;
  depositXof: number;
  stage: RentStage;
}

const RENT_KEY = 'nenyo_v301_rent_contracts';

export const RentWorkspace: React.FC<RentWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [selected, setSelected] = useState(RENTALS[0]);
  const [days, setDays] = useState('3');
  const [renter, setRenter] = useState('');
  const [saveState, setSaveState] = useState<'server_live' | 'local_saved' | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [contracts, setContracts] = useState<RentContract[]>(() => readLocalCache<RentContract[]>(RENT_KEY) || []);

  const parsedDays = Math.max(1, Number(days) || 1);
  const totalXof = parsedDays * selected.dailyRate;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renter.trim()) return;
    const code = `NYO-LOC-${Math.floor(10000 + Math.random() * 89999)}`;
    const c: RentContract = { contractCode: code, itemTitle: selected.title, renterName: renter.trim(), days: parsedDays, totalXof, depositXof: selected.deposit, stage: 'reserve' };
    const next = [c, ...contracts];
    setContracts(next);
    writeLocalCache(RENT_KEY, next);

    const res = await saveRecord('rental_bookings', 'nenyo_v23_rental_bookings', {
      market_id: 'rent',
      contract_code: code,
      item_title: selected.title,
      renter_name: renter.trim(),
      days: parsedDays,
      total_fcfa: totalXof,
      deposit_fcfa: selected.deposit,
      territory: territoryName,
      status: 'reserve',
      created_at: new Date().toISOString(),
    });
    setSaveState(res.savedRemote ? 'server_live' : 'local_saved');
    const msg = res.savedRemote
      ? `Contrat de location ${code} créé sur le serveur.`
      : `Contrat ${code} sauvegardé localement en attente de sync.`;
    setStatusMsg(msg);
    onNotify?.(msg);
    setRenter('');
    setRefreshTick((n) => n + 1);
  };

  const advanceContract = (code: string) => {
    const order: RentStage[] = ['reserve', 'remis', 'restitue'];
    const next = contracts.map((c) =>
      c.contractCode === code ? { ...c, stage: order[Math.min(order.indexOf(c.stage) + 1, order.length - 1)] } : c
    );
    setContracts(next);
    writeLocalCache(RENT_KEY, next);
  };

  return (
    <section className="v22-pilot-box" style={{ borderColor: '#0D948833' }}>
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker" style={{ color: '#0D9488' }}>
            <KeyRound size={12} /> NENYO RENT · CONTRAT, CAUTION &amp; RESTITUTION
          </span>
          <h3>Calcul durée/caution séquestre &amp; état des lieux</h3>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8, marginBottom: 12 }}>
        {RENTALS.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setSelected(r)}
            style={{
              textAlign: 'left',
              padding: 10,
              borderRadius: 10,
              cursor: 'pointer',
              border: selected.id === r.id ? '2px solid #0D9488' : '1px solid #e2e8f0',
              background: selected.id === r.id ? '#f0fdfa' : '#fff',
            }}
          >
            <strong style={{ fontSize: '0.82rem', display: 'block' }}>{r.title}</strong>
            <div style={{ fontSize: '0.72rem', color: '#0D9488', fontWeight: 700, marginTop: 2 }}>
              {r.dailyRate.toLocaleString('fr-FR')} FCFA / jour
            </div>
            <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Caution : {r.deposit.toLocaleString('fr-FR')} FCFA</div>
          </button>
        ))}
      </div>

      <form className="v22-pilot-form" onSubmit={handleBook}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <div className="v22-form-title">Contrat de location — {selected.title}</div>
          {saveState && <DataOriginBadge state={saveState} />}
        </div>
        <div className="v22-form-row">
          <input type="text" value={renter} onChange={(e) => setRenter(e.target.value)} placeholder="Locataire / Entreprise *" required />
          <input type="number" min={1} value={days} onChange={(e) => setDays(e.target.value)} placeholder="Nombre de jours" />
        </div>
        <div className="v22-estimate-line">
          Location ({parsedDays} j) : <strong>{totalXof.toLocaleString('fr-FR')} FCFA</strong> · Caution remboursable : <strong>{selected.deposit.toLocaleString('fr-FR')} FCFA</strong>
        </div>
        <button type="submit" className="v22-submit-btn" style={{ background: '#0D9488' }}>
          Générer le contrat de location
        </button>
        {statusMsg && <div className="v22-status-note">{statusMsg}</div>}
      </form>

      {contracts.length > 0 && (
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {contracts.slice(0, 4).map((c) => (
            <div key={c.contractCode} style={{ padding: 9, borderRadius: 10, border: '1px solid #99f6e4', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <div>
                <strong style={{ fontSize: '0.8rem', color: '#0f766e' }}>{c.contractCode} — {c.itemTitle}</strong>
                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{c.renterName} · {c.days} j · Statut : <strong>{c.stage === 'reserve' ? 'Réservé' : c.stage === 'remis' ? 'Remis (en cours)' : 'Restitué & caution libérée'}</strong></div>
              </div>
              {c.stage !== 'restitue' ? (
                <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px' }} onClick={() => advanceContract(c.contractCode)}>
                  <ShieldCheck size={12} /> {c.stage === 'reserve' ? 'Remettre le bien' : 'Restituer & libérer caution'}
                </button>
              ) : (
                <span style={{ fontSize: '0.7rem', color: '#166534', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <CheckCircle2 size={12} /> Clôturé
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      <MarketPipelinePanel marketId="rent" tableName="rental_bookings" localCacheKey="nenyo_v23_rental_bookings" title="Réservations de location" accentColor="#0D9488" refreshTrigger={refreshTick} />
    </section>
  );
};
