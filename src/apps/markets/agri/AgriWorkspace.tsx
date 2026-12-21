import { DataOriginBadge } from '../../../components/v6/DataOriginBadge';
import { MarketPipelinePanel } from '../MarketPipelinePanel';
import { SellerAiAssistant } from '../SellerAiAssistant';
import React, { useState } from 'react';
import { Calendar, Leaf, MapPin, Scale } from 'lucide-react';
import { saveRecord } from '../../../services/dataRepository';

interface AgriWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

const HARVEST_LOTS = [
  { id: 'lot-cafe-danyi', crop: 'Café Robusta lavé', grade: 'Export Grade A', origin: 'Canton d’Atigba · Danyi 1', season: 'Déc – Mars', unitPrice: 2450, unit: 'kg', available: '12 500 kg' },
  { id: 'lot-cacao-plateaux', crop: 'Cacao fermenté séché', grade: 'Standard Export', origin: 'Danyi / Plateaux', season: 'Oct – Fév', unitPrice: 2150, unit: 'kg', available: '28 000 kg' },
  { id: 'lot-gari-nyeko', crop: 'Gari fin supérieur', grade: 'Agro-transformé', origin: 'Coop. Nyékonakpoè · Atigba', season: 'Toute l’année', unitPrice: 740, unit: 'kg', available: '9 000 kg' },
];

export const AgriWorkspace: React.FC<AgriWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [gradeFilter, setGradeFilter] = useState('Tous');
  const [selectedLot, setSelectedLot] = useState(HARVEST_LOTS[0]);
  const [qtyKg, setQtyKg] = useState('500');
  const [buyerName, setBuyerName] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'server_live' | 'local_saved' | null>(null);
  const [pipeRefresh, setPipeRefresh] = useState(0);

  const visibleLots = gradeFilter === 'Tous' ? HARVEST_LOTS : HARVEST_LOTS.filter((l) => l.grade === gradeFilter);
  const parsedQty = Math.max(50, parseInt(qtyKg.replace(/\D/g, ''), 10) || 50);
  const estimatedFcfa = parsedQty * selectedLot.unitPrice;

  const handleContractRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim()) return;
    const res = await saveRecord('marketplace_requests', 'nenyo_agri_contract_queue', {
      market_id: 'agri',
      lot_id: selectedLot.id,
      crop: selectedLot.crop,
      grade: selectedLot.grade,
      quantity_kg: parsedQty,
      estimated_fcfa: estimatedFcfa,
      buyer_name: buyerName.trim(),
      territory: territoryName,
      created_at: new Date().toISOString(),
    });
    setSaveState(res.savedRemote ? 'server_live' : 'local_saved');
    const msg = res.savedRemote
      ? `Offre de contrat d’achat (${parsedQty} kg) envoyée sur Supabase.`
      : `Offre de contrat sauvegardée localement (mode hors-ligne / non authentifié).`;
    setStatusMsg(msg);
    onNotify?.(msg);
    setBuyerName('');
    setPipeRefresh((n) => n + 1);
  };

  return (
    <section className="v22-pilot-box" style={{ borderColor: '#15803D33' }}>
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker" style={{ color: '#15803D' }}>
            <Leaf size={12} /> PILOTE VERTICAL 2/3 · NENYO AGRO (FILIÈRES & LOTS)
          </span>
          <h3>Traçabilité coopérative, calendrier des récoltes & contrats d’achat à terme</h3>
        </div>
        <div className="v22-filter-pills">
          {['Tous', 'Export Grade A', 'Standard Export', 'Agro-transformé'].map((g) => (
            <button key={g} type="button" className={gradeFilter === g ? 'active' : ''} onClick={() => setGradeFilter(g)}>
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="v22-pilot-grid">
        {visibleLots.map((lot) => (
          <button
            key={lot.id}
            type="button"
            className={`v22-spec-card ${lot.id === selectedLot.id ? 'active' : ''}`}
            onClick={() => setSelectedLot(lot)}
          >
            <strong>{lot.crop}</strong>
            <span className="v22-spec-price" style={{ color: '#15803D' }}>{lot.unitPrice.toLocaleString('fr-FR')} FCFA / {lot.unit}</span>
            <small><Scale size={11} style={{ verticalAlign: 'middle' }} /> Dispo : {lot.available} · {lot.grade}</small>
            <small><Calendar size={11} style={{ verticalAlign: 'middle' }} /> Saison : {lot.season}</small>
            <small><MapPin size={11} style={{ verticalAlign: 'middle' }} /> {lot.origin}</small>
          </button>
        ))}
      </div>

      <form className="v22-pilot-form" onSubmit={handleContractRequest}>
        <div className="v22-form-title">Contrat d’approvisionnement indicatif — {selectedLot.crop}</div>
        <div className="v22-form-row">
          <input type="text" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="Acheteur / Exportateur / Transformateur *" required />
          <input type="number" min={50} step={50} value={qtyKg} onChange={(e) => setQtyKg(e.target.value)} placeholder="Quantité (kg)" />
        </div>
        <div className="v22-estimate-line">
          Estimation indicative ({parsedQty.toLocaleString('fr-FR')} kg) : <strong>{estimatedFcfa.toLocaleString('fr-FR')} FCFA</strong>
        </div>
        <button type="submit" className="v22-submit-btn" style={{ background: '#15803D' }}>
          Soumettre une intention d’achat par lot
        </button>
        {statusMsg && <div className="v22-status-note" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}><span>{statusMsg}</span>{saveState && <DataOriginBadge state={saveState} />}</div>}
      </form>
      <MarketPipelinePanel marketId="agri" localCacheKey="nenyo_agri_contract_queue" title="Contrats & pré-commandes agricoles" accentColor="#15803D" refreshTrigger={pipeRefresh} />
      <SellerAiAssistant territoryName={territoryName} tableName="agri_lot_contracts" localKey="nenyo_v24_agri" onNotify={onNotify} />
    </section>
  );
};
