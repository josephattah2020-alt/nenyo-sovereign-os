import { DataOriginBadge } from '../../../components/v6/DataOriginBadge';
import React, { useState } from 'react';
import { CheckCircle2, FileText, ShieldCheck, Wrench } from 'lucide-react';
import { MarketPipelinePanel } from '../MarketPipelinePanel';
import { saveRecord } from '../../../services/dataRepository';

interface EquipmentWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

const EQUIPMENT_SPECS = [
  {
    id: 'eq-gari-line',
    name: 'Ligne complète transformation manioc / gari (inox 304)',
    capacity: '1,2 tonne / jour',
    power: '15 kW (Triphasé ou Solaire hybride)',
    warranty: '24 mois constructeur',
    spares: 'En stock (Lomé & Danyi)',
    install: 'Montage & formation 5 jours inclus',
    priceFcfa: '4 850 000 FCFA',
  },
  {
    id: 'eq-solar-pump',
    name: 'Kit pompage solaire forage agricole (15 m³ / h)',
    capacity: '15 000 L / h',
    power: '4,8 kWc panneaux monocristallins',
    warranty: '36 mois pompe / 10 ans panneaux',
    spares: 'Onduleur & sondes disponibles',
    install: 'Installation terrain + mise en service',
    priceFcfa: '2 650 000 FCFA',
  },
];

export const EquipmentWorkspace: React.FC<EquipmentWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [selectedId, setSelectedId] = useState(EQUIPMENT_SPECS[0].id);
  const [includeInstall, setIncludeInstall] = useState(true);
  const [includeSpares, setIncludeSpares] = useState(true);
  const [buyerOrg, setBuyerOrg] = useState('');
  const [nifRccm, setNifRccm] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'server_live' | 'local_saved' | null>(null);
  const [pipeRefresh, setPipeRefresh] = useState(0);

  const active = EQUIPMENT_SPECS.find((e) => e.id === selectedId) || EQUIPMENT_SPECS[0];

  const handleRequestProforma = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerOrg.trim()) return;
    const res = await saveRecord('marketplace_requests', 'nenyo_eq_proforma_queue', {
      market_id: 'equipment',
      listing_title: active.name,
      buyer_name: buyerOrg.trim(),
      territory: territoryName,
      nif_rccm: nifRccm.trim() || 'Non renseigné',
      include_install: includeInstall,
      include_spares: includeSpares,
      created_at: new Date().toISOString(),
    });
    setSaveState(res.savedRemote ? 'server_live' : 'local_saved');
    const msg = res.savedRemote
      ? `Demande de proforma enregistrée sur Supabase pour ${active.name}.`
      : `Demande sauvegardée localement (mode hors-ligne / non authentifié) pour ${active.name}.`;
    setStatusMsg(msg);
    onNotify?.(msg);
    setBuyerOrg('');
    setNifRccm('');
    setPipeRefresh((n) => n + 1);
  };

  return (
    <section className="v22-pilot-box" style={{ borderColor: '#6D28D933' }}>
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker" style={{ color: '#6D28D9' }}>
            <Wrench size={12} /> PILOTE VERTICAL 1/3 · NENYO EQUIPMENT (PRO)
          </span>
          <h3>Spécifications constructeur, garanties, pièces détachées & proforma B2B</h3>
        </div>
      </div>

      <div className="v22-pilot-grid">
        {EQUIPMENT_SPECS.map((eq) => (
          <button
            key={eq.id}
            type="button"
            className={`v22-spec-card ${eq.id === selectedId ? 'active' : ''}`}
            onClick={() => setSelectedId(eq.id)}
          >
            <strong>{eq.name}</strong>
            <span className="v22-spec-price">{eq.priceFcfa}</span>
            <small>Capacité : {eq.capacity} · {eq.power}</small>
            <small><ShieldCheck size={11} style={{ verticalAlign: 'middle' }} /> {eq.warranty}</small>
            <small><CheckCircle2 size={11} style={{ verticalAlign: 'middle', color: '#00966E' }} /> Pièces : {eq.spares}</small>
          </button>
        ))}
      </div>

      <form className="v22-pilot-form" onSubmit={handleRequestProforma}>
        <div className="v22-form-title"><FileText size={14} /> Demander une facture proforma technique — {active.name}</div>
        <div className="v22-form-row">
          <input
            type="text"
            value={buyerOrg}
            onChange={(e) => setBuyerOrg(e.target.value)}
            placeholder="Entreprise / Coopérative / Mairie *"
            required
          />
          <input
            type="text"
            value={nifRccm}
            onChange={(e) => setNifRccm(e.target.value)}
            placeholder="NIF / RCCM (optionnel)"
          />
        </div>
        <div className="v22-checks">
          <label><input type="checkbox" checked={includeInstall} onChange={(e) => setIncludeInstall(e.target.checked)} /> Inclure montage & formation ({active.install})</label>
          <label><input type="checkbox" checked={includeSpares} onChange={(e) => setIncludeSpares(e.target.checked)} /> Inclure kit pièces détachées de démarrage</label>
        </div>
        <button type="submit" className="v22-submit-btn" style={{ background: '#6D28D9' }}>
          Générer la demande de proforma B2B
        </button>
        {statusMsg && <div className="v22-status-note" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}><span>{statusMsg}</span>{saveState && <DataOriginBadge state={saveState} />}</div>}
      </form>
      <MarketPipelinePanel marketId="equipment" localCacheKey="nenyo_eq_proforma_queue" title="Demandes de proforma équipements" accentColor="#6D28D9" refreshTrigger={pipeRefresh} />
    </section>
  );
};
