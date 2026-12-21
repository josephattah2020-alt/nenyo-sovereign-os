import { DataOriginBadge } from '../../../components/v6/DataOriginBadge';
import React, { useState } from 'react';
import { Briefcase, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { MarketPipelinePanel } from '../MarketPipelinePanel';
import { saveRecord } from '../../../services/dataRepository';

interface ServicesWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

const SERVICE_MILESTONES = [
  '1. Cadrage & cahier technique',
  '2. Devis & contrat validés',
  '3. Exécution par jalons',
  '4. Réception & évaluation',
];

const PROVIDERS = [
  { id: 'srv-btp', name: 'Cabinet Génie Civil Plateaux', domain: 'BTP & Topographie', lead: 'Devis sous 48h', verified: true },
  { id: 'srv-hydro', name: 'HydroTech Togo Sarl', domain: 'Forages & Eau solaire', lead: 'Audit terrain sous 5j', verified: true },
  { id: 'srv-audit', name: 'Horizon Advisory & Audit', domain: 'Gestion coopérative & Export', lead: 'Devis sous 24h', verified: true },
];

export const ServicesWorkspace: React.FC<ServicesWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [selected, setSelected] = useState(PROVIDERS[0]);
  const [clientName, setClientName] = useState('');
  const [scope, setScope] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'server_live' | 'local_saved' | null>(null);
  const [pipeRefresh, setPipeRefresh] = useState(0);

  const handleSubmitMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !scope.trim()) return;
    const res = await saveRecord('marketplace_requests', 'nenyo_services_mission_queue', {
      market_id: 'services',
      provider_name: selected.name,
      domain: selected.domain,
      client_name: clientName.trim(),
      scope: scope.trim(),
      territory: territoryName,
      created_at: new Date().toISOString(),
    });
    setSaveState(res.savedRemote ? 'server_live' : 'local_saved');
    const msg = res.savedRemote
      ? `Mission transmise à ${selected.name} (enregistrée sur Supabase).`
      : `Mission sauvegardée localement (mode hors-ligne / non authentifié).`;
    setStatusMsg(msg);
    onNotify?.(msg);
    setClientName('');
    setScope('');
    setPipeRefresh((n) => n + 1);
  };

  return (
    <section className="v22-pilot-box" style={{ borderColor: '#2563EB33' }}>
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker" style={{ color: '#2563EB' }}>
            <Briefcase size={12} /> PILOTE VERTICAL 3/3 · NENYO SERVICES (MISSIONS & JALONS)
          </span>
          <h3>Prestataires vérifiés, devis encadrés & exécution suivie par jalons</h3>
        </div>
      </div>

      <div className="v22-milestones-bar">
        {SERVICE_MILESTONES.map((step) => (
          <span key={step}><ClipboardCheck size={12} /> {step}</span>
        ))}
      </div>

      <div className="v22-pilot-grid">
        {PROVIDERS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`v22-spec-card ${p.id === selected.id ? 'active' : ''}`}
            onClick={() => setSelected(p)}
          >
            <strong>{p.name}</strong>
            <span className="v22-spec-price" style={{ color: '#2563EB' }}>{p.domain}</span>
            <small>{p.lead}</small>
            {p.verified && <small><CheckCircle2 size={11} style={{ verticalAlign: 'middle', color: '#00966E' }} /> Prestataire vérifié</small>}
          </button>
        ))}
      </div>

      <form className="v22-pilot-form" onSubmit={handleSubmitMission}>
        <div className="v22-form-title">Décrire une mission pour {selected.name}</div>
        <div className="v22-form-row">
          <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Organisation / Particulier *" required />
          <input type="text" value={scope} onChange={(e) => setScope(e.target.value)} placeholder="Objet de la prestation & délai souhaité *" required />
        </div>
        <button type="submit" className="v22-submit-btn" style={{ background: '#2563EB' }}>
          Envoyer la demande de mission
        </button>
        {statusMsg && <div className="v22-status-note" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}><span>{statusMsg}</span>{saveState && <DataOriginBadge state={saveState} />}</div>}
      </form>
      <MarketPipelinePanel marketId="services" localCacheKey="nenyo_services_mission_queue" title="Missions & interventions suivies" accentColor="#2563EB" refreshTrigger={pipeRefresh} />
    </section>
  );
};
