import { withDemoFallback } from '../../../services/demoConfig';
import React, { useState } from 'react';
import { CheckCircle2, MapPin, PackageCheck, Truck } from 'lucide-react';
import { MarketPipelinePanel } from '../MarketPipelinePanel';
import { readLocalCache, saveRecord, writeLocalCache } from '../../../services/dataRepository';
import { DataOriginBadge } from '../../../components/v6/DataOriginBadge';

interface LogisticsWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

const CORRIDORS = [
  { id: 'cor-lome-danyi', label: 'Lomé → Kpalimé → Danyi', distanceKm: 185, ratePerKg: 95, transit: '12–24 h' },
  { id: 'cor-lome-kara', label: 'Corridor Lomé → Kara → Cinkassé', distanceKm: 650, ratePerKg: 180, transit: '24–48 h' },
  { id: 'cor-lome-cotonou', label: 'Corridor côtier Lomé → Cotonou → Lagos', distanceKm: 310, ratePerKg: 240, transit: '24–72 h' },
];

const SHIPMENT_STEPS = ['Enlèvement', 'Hub départ', 'En transit', 'Douane / Péage', 'Livré (POD)'];

interface ActiveShipment {
  trackingCode: string;
  corridor: string;
  weightKg: number;
  estimatedXof: number;
  stepIndex: number;
  podCode: string;
  isDemo?: boolean;
}

const TRACK_KEY = 'nenyo_v30_logistics_tracks';
const SEED_SHIPMENTS: ActiveShipment[] = [
  { trackingCode: 'NYO-FRET-40821', corridor: 'Lomé → Kpalimé → Danyi', weightKg: 450, estimatedXof: 42750, stepIndex: 2, podCode: 'POD-7194', isDemo: true },
];

export const LogisticsWorkspace: React.FC<LogisticsWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [corridor, setCorridor] = useState(CORRIDORS[0]);
  const [weightKg, setWeightKg] = useState('250');
  const [shipper, setShipper] = useState('');
  const [cargoDesc, setCargoDesc] = useState('');
  const [saveState, setSaveState] = useState<'server_live' | 'local_saved' | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [tracks, setTracks] = useState<ActiveShipment[]>(() => withDemoFallback(readLocalCache<ActiveShipment[]>(TRACK_KEY), SEED_SHIPMENTS));

  const parsedKg = Math.max(10, Number(weightKg) || 10);
  const estimatedXof = parsedKg * corridor.ratePerKg;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipper.trim()) return;
    const code = `NYO-FRET-${Math.floor(10000 + Math.random() * 89999)}`;
    const pod = `POD-${Math.floor(1000 + Math.random() * 8999)}`;
    const entry: ActiveShipment = { trackingCode: code, corridor: corridor.label, weightKg: parsedKg, estimatedXof, stepIndex: 0, podCode: pod, isDemo: false };
    const nextTracks = [entry, ...tracks];
    setTracks(nextTracks);
    writeLocalCache(TRACK_KEY, nextTracks);

    const res = await saveRecord('logistics_shipments', 'nenyo_v23_logistics_shipments', {
      market_id: 'logistics',
      tracking_code: code,
      corridor: corridor.label,
      weight_kg: parsedKg,
      estimated_fcfa: estimatedXof,
      shipper_name: shipper.trim(),
      cargo_description: cargoDesc.trim() || 'Fret général',
      pod_code: pod,
      territory: territoryName,
      status: 'enlevement',
      created_at: new Date().toISOString(),
    });
    setSaveState(res.savedRemote ? 'server_live' : 'local_saved');
    const msg = res.savedRemote
      ? `Expédition ${code} créée sur le serveur (code POD : ${pod}).`
      : `Expédition ${code} sauvegardée localement (en attente de sync).`;
    setStatusMsg(msg);
    onNotify?.(msg);
    setShipper('');
    setCargoDesc('');
    setRefreshTick((n) => n + 1);
  };

  const advanceShipment = (code: string) => {
    const next = tracks.map((t) =>
      t.trackingCode === code ? { ...t, stepIndex: Math.min(t.stepIndex + 1, SHIPMENT_STEPS.length - 1) } : t
    );
    setTracks(next);
    writeLocalCache(TRACK_KEY, next);
  };

  return (
    <section className="v22-pilot-box" style={{ borderColor: '#0F766E33' }}>
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker" style={{ color: '#0F766E' }}>
            <Truck size={12} /> NENYO LOGISTICS · CORRIDORS, FRET &amp; PREUVE DE LIVRAISON (POD)
          </span>
          <h3>Estimateur corridor, suivi 5 étapes &amp; code de confirmation livraison</h3>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8, marginBottom: 12 }}>
        {CORRIDORS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCorridor(c)}
            style={{
              textAlign: 'left',
              padding: 10,
              borderRadius: 10,
              cursor: 'pointer',
              border: corridor.id === c.id ? '2px solid #0F766E' : '1px solid #e2e8f0',
              background: corridor.id === c.id ? '#f0fdfa' : '#fff',
            }}
          >
            <strong style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={12} color="#0F766E" /> {c.label}
            </strong>
            <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: 3 }}>
              {c.distanceKm} km · {c.ratePerKg} FCFA/kg · Délai {c.transit}
            </div>
          </button>
        ))}
      </div>

      <form className="v22-pilot-form" onSubmit={handleBook}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <div className="v22-form-title">Réserver un enlèvement — {corridor.label}</div>
          {saveState && <DataOriginBadge state={saveState} />}
        </div>
        <div className="v22-form-row">
          <input type="text" value={shipper} onChange={(e) => setShipper(e.target.value)} placeholder="Expéditeur / Entreprise *" required />
          <input type="number" min={10} step={10} value={weightKg} onChange={(e) => setWeightKg(e.target.value)} placeholder="Poids (kg)" />
        </div>
        <input type="text" value={cargoDesc} onChange={(e) => setCargoDesc(e.target.value)} placeholder="Nature du fret (ex: sacs de café, équipements solaires…)" />
        <div className="v22-estimate-line">
          Estimation fret ({parsedKg} kg) : <strong>{estimatedXof.toLocaleString('fr-FR')} FCFA</strong>
        </div>
        <button type="submit" className="v22-submit-btn" style={{ background: '#0F766E' }}>
          Générer un ordre de transport &amp; code tracking
        </button>
        {statusMsg && <div className="v22-status-note">{statusMsg}</div>}
      </form>

      {/* Active tracking stepper */}
      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {tracks.slice(0, 4).map((t) => (
          <div key={t.trackingCode} style={{ padding: 10, borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '0.82rem', color: '#0f766e' }}>{t.trackingCode}</strong>
                <span style={{ fontSize: '0.72rem', color: '#475569' }}>{t.corridor} · {t.weightKg} kg · POD : <strong>{t.podCode}</strong></span>
                <DataOriginBadge state={t.isDemo ? 'demo_seed' : 'local_saved'} />
              </div>
              {t.stepIndex < SHIPMENT_STEPS.length - 1 ? (
                <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px' }} onClick={() => advanceShipment(t.trackingCode)}>
                  <PackageCheck size={12} /> Valider l’étape
                </button>
              ) : (
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#166534', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <CheckCircle2 size={12} /> Livré &amp; confirmé
                </span>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, marginTop: 8 }}>
              {SHIPMENT_STEPS.map((s, idx) => (
                <div key={s} style={{ fontSize: '0.64rem', padding: '3px 4px', borderRadius: 6, textAlign: 'center', fontWeight: 700, background: idx <= t.stepIndex ? '#ccfbf1' : '#f1f5f9', color: idx <= t.stepIndex ? '#115e59' : '#94a3b8' }}>
                  {s}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <MarketPipelinePanel marketId="logistics" tableName="logistics_shipments" localCacheKey="nenyo_v23_logistics_shipments" title="Expéditions & colis suivis" accentColor="#0F766E" refreshTrigger={refreshTick} />
    </section>
  );
};
