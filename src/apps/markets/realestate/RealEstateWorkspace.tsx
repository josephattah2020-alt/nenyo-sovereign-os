import { withDemoFallback } from '../../../services/demoConfig';
import React, { useState } from 'react';
import { Building2, Calendar, CheckCircle2, FileCheck2, ShieldCheck } from 'lucide-react';
import { MarketPipelinePanel } from '../MarketPipelinePanel';
import { readLocalCache, saveRecord, writeLocalCache } from '../../../services/dataRepository';
import { DataOriginBadge } from '../../../components/v6/DataOriginBadge';

interface RealEstateWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

type DealStage = 'annonce' | 'visite' | 'offre' | 'juridique' | 'signe';
const DEAL_STAGES: { id: DealStage; label: string }[] = [
  { id: 'annonce', label: 'Annonce' },
  { id: 'visite', label: 'Visite' },
  { id: 'offre', label: 'Offre' },
  { id: 'juridique', label: 'Vérif. foncière' },
  { id: 'signe', label: 'Signé' },
];

const PROPERTIES = [
  {
    id: 're-lot-atigba',
    title: 'Terrain viabilisé 1 200 m² — axe Atigba',
    priceXof: 8500000,
    type: 'Terrain',
    docs: { titreFoncier: true, planTopo: true, permis: false },
  },
  {
    id: 're-villa-lome',
    title: 'Villa moderne F4 — Golfe 2, Lomé',
    priceXof: 62000000,
    type: 'Habitation',
    docs: { titreFoncier: true, planTopo: true, permis: true },
  },
  {
    id: 're-entrepot-kpalime',
    title: 'Entrepôt agro-industriel 400 m² — Kpalimé',
    priceXof: 38000000,
    type: 'Commercial',
    docs: { titreFoncier: true, planTopo: true, permis: true },
  },
];

interface VisitDossier {
  id: string;
  propertyTitle: string;
  buyerName: string;
  visitDate: string;
  stage: DealStage;
  isDemo?: boolean;
}

const DOSSIER_KEY = 'nenyo_v301_re_dossiers';
const SEED_DOSSIERS: VisitDossier[] = [
  { id: 're-demo-1', propertyTitle: 'Terrain viabilisé 1 200 m² — axe Atigba', buyerName: 'SCI Plateaux', visitDate: '2026-12-28', stage: 'juridique', isDemo: true },
];

export const RealEstateWorkspace: React.FC<RealEstateWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [selected, setSelected] = useState(PROPERTIES[0]);
  const [buyerName, setBuyerName] = useState('');
  const [visitDate, setVisitDate] = useState('2026-12-29');
  const [saveState, setSaveState] = useState<'server_live' | 'local_saved' | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [dossiers, setDossiers] = useState<VisitDossier[]>(() => withDemoFallback(readLocalCache<VisitDossier[]>(DOSSIER_KEY), SEED_DOSSIERS));

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim()) return;
    const item: VisitDossier = {
      id: `re-${Date.now()}`,
      propertyTitle: selected.title,
      buyerName: buyerName.trim(),
      visitDate,
      stage: 'visite',
      isDemo: false,
    };
    const next = [item, ...dossiers];
    setDossiers(next);
    writeLocalCache(DOSSIER_KEY, next);

    const res = await saveRecord('realestate_inquiries', 'nenyo_v23_realestate_inquiries', {
      market_id: 'realestate',
      property_id: selected.id,
      property_title: selected.title,
      buyer_name: buyerName.trim(),
      visit_date: visitDate,
      price_fcfa: selected.priceXof,
      territory: territoryName,
      status: 'visite',
      created_at: new Date().toISOString(),
    });
    setSaveState(res.savedRemote ? 'server_live' : 'local_saved');
    const msg = res.savedRemote
      ? `Visite planifiée le ${visitDate} et enregistrée sur le serveur.`
      : `Visite enregistrée localement en attente de sync (${visitDate}).`;
    setStatusMsg(msg);
    onNotify?.(msg);
    setBuyerName('');
    setRefreshTick((n) => n + 1);
  };

  const advanceStage = (id: string) => {
    const order: DealStage[] = ['annonce', 'visite', 'offre', 'juridique', 'signe'];
    const next = dossiers.map((d) =>
      d.id === id ? { ...d, stage: order[Math.min(order.indexOf(d.stage) + 1, order.length - 1)] } : d
    );
    setDossiers(next);
    writeLocalCache(DOSSIER_KEY, next);
  };

  return (
    <section className="v22-pilot-box" style={{ borderColor: '#1D4ED833' }}>
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker" style={{ color: '#1D4ED8' }}>
            <Building2 size={12} /> NENYO REAL ESTATE · DOSSIER FONCIER, VISITES &amp; TRANSACTION
          </span>
          <h3>Vérification documentaire, planification de visites &amp; suivi 5 étapes</h3>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8, marginBottom: 12 }}>
        {PROPERTIES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelected(p)}
            style={{
              textAlign: 'left',
              padding: 10,
              borderRadius: 10,
              cursor: 'pointer',
              border: selected.id === p.id ? '2px solid #1D4ED8' : '1px solid #e2e8f0',
              background: selected.id === p.id ? '#eff6ff' : '#fff',
            }}
          >
            <strong style={{ fontSize: '0.82rem', display: 'block' }}>{p.title}</strong>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1D4ED8', marginTop: 3 }}>
              {p.priceXof.toLocaleString('fr-FR')} FCFA · {p.type}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 5, fontSize: '0.66rem' }}>
              <span style={{ padding: '1px 6px', borderRadius: 99, background: p.docs.titreFoncier ? '#dcfce7' : '#fee2e2', color: p.docs.titreFoncier ? '#166534' : '#991b1b' }}>
                <FileCheck2 size={10} style={{ verticalAlign: 'middle' }} /> Titre foncier
              </span>
              <span style={{ padding: '1px 6px', borderRadius: 99, background: p.docs.planTopo ? '#dcfce7' : '#fee2e2', color: p.docs.planTopo ? '#166534' : '#991b1b' }}>
                Plan topo
              </span>
              <span style={{ padding: '1px 6px', borderRadius: 99, background: p.docs.permis ? '#dcfce7' : '#fef3c7', color: p.docs.permis ? '#166534' : '#92400e' }}>
                {p.docs.permis ? 'Permis OK' : 'Permis à obtenir'}
              </span>
            </div>
          </button>
        ))}
      </div>

      <form className="v22-pilot-form" onSubmit={handleSchedule}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <div className="v22-form-title">Planifier une visite &amp; ouvrir un dossier — {selected.title}</div>
          {saveState && <DataOriginBadge state={saveState} />}
        </div>
        <div className="v22-form-row">
          <input type="text" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="Acquéreur / Agence / Société *" required />
          <input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} />
        </div>
        <button type="submit" className="v22-submit-btn" style={{ background: '#1D4ED8' }}>
          <Calendar size={13} /> Confirmer la visite &amp; réserver un créneau
        </button>
        {statusMsg && <div className="v22-status-note">{statusMsg}</div>}
      </form>

      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {dossiers.slice(0, 4).map((d) => {
          const idx = DEAL_STAGES.findIndex((s) => s.id === d.stage);
          return (
            <div key={d.id} style={{ padding: 10, borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '0.8rem' }}>{d.propertyTitle}</strong>
                  <span style={{ fontSize: '0.7rem', color: '#475569' }}>{d.buyerName} · Visite {d.visitDate}</span>
                  <DataOriginBadge state={d.isDemo ? 'demo_seed' : 'local_saved'} />
                </div>
                {d.stage !== 'signe' ? (
                  <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px' }} onClick={() => advanceStage(d.id)}>
                    <ShieldCheck size={12} /> Étape suivante
                  </button>
                ) : (
                  <span style={{ fontSize: '0.7rem', color: '#166534', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle2 size={12} /> Transaction signée
                  </span>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, marginTop: 7 }}>
                {DEAL_STAGES.map((s, sIdx) => (
                  <div key={s.id} style={{ fontSize: '0.64rem', padding: '3px 4px', borderRadius: 6, textAlign: 'center', fontWeight: 700, background: sIdx <= idx ? '#dbeafe' : '#f1f5f9', color: sIdx <= idx ? '#1e40af' : '#94a3b8' }}>
                    {s.label}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <MarketPipelinePanel marketId="realestate" tableName="realestate_inquiries" localCacheKey="nenyo_v23_realestate_inquiries" title="Demandes & visites immobilières" accentColor="#1D4ED8" refreshTrigger={refreshTick} />
    </section>
  );
};
