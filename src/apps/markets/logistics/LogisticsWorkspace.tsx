import { MarketPipelinePanel } from '../MarketPipelinePanel';
import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, Send } from 'lucide-react';
import { loadCollection, saveRecord } from '../../../services/dataRepository';

interface LogisticsWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

interface VerticalOffer {
  id: string;
  title: string;
  group: string;
  meta1: string;
  meta2: string;
  price: string;
}

const DEFAULT_OFFERS: VerticalOffer[] = [
  { id: 'log-lome-danyi', title: 'Corridor Lomé ↔ Danyi (Plateaux)', group: 'Routier', meta1: 'Délai : 4h – 6h', meta2: 'Capacité : 3,5T à 20T', price: '65 000 FCFA / course' },
  { id: 'log-cold-chain', title: 'Navette frigorifique produits frais', group: 'Frigorifique', meta1: 'Température : +2°C / +6°C', meta2: 'Départs : Lun, Mer, Ven', price: '95 000 FCFA / palette' },
  { id: 'log-port-lome', title: 'Groupage export Port Autonome de Lomé', group: 'Export Port', meta1: 'Conteneur : 20’ / 40’', meta2: 'Dédouanement inclus', price: 'Sur devis tonnage' }
];
const FILTERS = ['Tous', 'Routier', 'Frigorifique', 'Export Port'];

export const LogisticsWorkspace: React.FC<LogisticsWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [offers, setOffers] = useState<VerticalOffer[]>(DEFAULT_OFFERS);
  const [dataSource, setDataSource] = useState<'supabase' | 'local-fallback'>('local-fallback');
  const [activeFilter, setActiveFilter] = useState('Tous');
  const [selected, setSelected] = useState<VerticalOffer>(DEFAULT_OFFERS[0]);
  const [requester, setRequester] = useState('');
  const [extra1, setExtra1] = useState('');
  const [extra2, setExtra2] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadCollection<VerticalOffer>('logistics_shipments', 'nenyo_v23_logistics_shipments_catalog', DEFAULT_OFFERS).then((res) => {
      if (!active) return;
      if (Array.isArray(res.data) && res.data.length > 0 && 'title' in res.data[0]) {
        setOffers(res.data);
        setSelected(res.data[0]);
      }
      setDataSource(res.source);
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleOffers = activeFilter === 'Tous' ? offers : offers.filter((o) => o.group === activeFilter);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requester.trim()) return;
    const res = await saveRecord('logistics_shipments', 'nenyo_v23_logistics_shipments', {
      type: 'logistics_shipment',
      item_ref: selected.id,
      item_title: selected.title,
      requester_name: requester.trim(),
      detail_primary: extra1.trim() || undefined,
      detail_secondary: extra2.trim() || undefined,
      territory_name: territoryName,
      created_at: new Date().toISOString(),
    });
    setDataSource(res.source);
    const msg = res.savedRemote
      ? `Enregistré sur Supabase (${selected.title})`
      : `Enregistré en file locale synchronisable (${selected.title})`;
    setStatusMsg(msg);
    setRequester('');
    setExtra1('');
    setExtra2('');
    if (onNotify) onNotify(msg);
  };

  return (
    <section className="v22-pilot-box">
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker">NENYO Logistics · Fret & Chaîne du froid</span>
          <h3>Corridors, affrètement & suivi colis — {territoryName}</h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="v23-source-badge" data-source={dataSource}>
            <Database size={12} /> {dataSource === 'supabase' ? 'Catalogue actif' : 'Catalogue disponible'}
          </span>
          <div className="v22-filter-pills">
            {FILTERS.map((f) => (
              <button key={f} type="button" className={activeFilter === f ? 'active' : ''} onClick={() => setActiveFilter(f)}>
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="v22-pilot-grid">
        {visibleOffers.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`v22-spec-card ${item.id === selected.id ? 'active' : ''}`}
            onClick={() => setSelected(item)}
          >
            <strong>{item.title}</strong>
            <span>{item.group}</span>
            <span>{item.meta1}</span>
            <span>{item.meta2}</span>
            <span className="v22-spec-price">{item.price}</span>
          </button>
        ))}
      </div>

      <form className="v22-pilot-form" onSubmit={handleSubmit}>
        <div className="v22-form-title">
          <Send size={15} /> Réserver un enlèvement / devis fret : {selected.title}
        </div>
        <div className="v22-form-row">
          <input
            type="text"
            value={requester}
            onChange={(e) => setRequester(e.target.value)}
            placeholder="Expéditeur ou coopérative"
            required
          />
          <input
            type="text"
            value={extra1}
            onChange={(e) => setExtra1(e.target.value)}
            placeholder="Poids estimé (kg) (ex. 1200)"
          />
          <input
            type="text"
            value={extra2}
            onChange={(e) => setExtra2(e.target.value)}
            placeholder="Date d’enlèvement souhaitée (ex. 2026-12-28)"
          />
        </div>
        <button type="submit" className="v22-submit-btn">Demander la réservation fret</button>
        {statusMsg && (
          <p className="v22-status-note">
            <CheckCircle2 size={14} /> {statusMsg}
          </p>
        )}
      </form>
    
      <MarketPipelinePanel marketId="logistics" tableName="logistics_shipments" localCacheKey="nenyo_v23_logistics_shipments" title="Expéditions & colis suivis" accentColor="#0F766E" />
    </section>
  );
};
