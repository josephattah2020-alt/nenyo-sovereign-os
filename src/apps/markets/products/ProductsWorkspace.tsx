import { MarketPipelinePanel } from '../MarketPipelinePanel';
import { SellerAiAssistant } from '../SellerAiAssistant';
import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, Send } from 'lucide-react';
import { loadCollection, saveRecord } from '../../../services/dataRepository';

interface ProductsWorkspaceProps {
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
  { id: 'prd-beurre-karite', title: 'Beurre de karité brut certifié', group: 'Agro-industrie', meta1: 'MOQ : 100 kg', meta2: 'Incoterm : EXW / FOB Lomé', price: '3 200 FCFA / kg' },
  { id: 'prd-kente-plateaux', title: 'Pagnes tissés artisanaux Plateaux', group: 'Artisanat', meta1: 'MOQ : 25 pièces', meta2: 'Origine : Danyi & Kpalimé', price: '18 500 FCFA / u' },
  { id: 'prd-briques-btc', title: 'Briques en terre compressée (BTC)', group: 'Matériaux', meta1: 'MOQ : 1 000 unités', meta2: 'Livraison : chantier régional', price: '195 FCFA / u' }
];
const FILTERS = ['Tous', 'Agro-industrie', 'Artisanat', 'Matériaux'];

export const ProductsWorkspace: React.FC<ProductsWorkspaceProps> = ({ territoryName, onNotify }) => {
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
    loadCollection<VerticalOffer>('product_orders', 'nenyo_v23_product_orders_catalog', DEFAULT_OFFERS).then((res) => {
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
    const res = await saveRecord('product_orders', 'nenyo_v23_product_orders', {
      type: 'product_order',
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
          <span className="v22-pilot-kicker">NENYO Products · Ventes B2B & Export</span>
          <h3>Commandes gros, MOQ & incoterms — {territoryName}</h3>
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
          <Send size={15} /> Passer une commande / demande B2B : {selected.title}
        </div>
        <div className="v22-form-row">
          <input
            type="text"
            value={requester}
            onChange={(e) => setRequester(e.target.value)}
            placeholder="Entreprise ou acheteur"
            required
          />
          <input
            type="text"
            value={extra1}
            onChange={(e) => setExtra1(e.target.value)}
            placeholder="Quantité (ex. 100)"
          />
          <input
            type="text"
            value={extra2}
            onChange={(e) => setExtra2(e.target.value)}
            placeholder="Incoterm / livraison (ex. FOB Lomé / Retrait Danyi)"
          />
        </div>
        <button type="submit" className="v22-submit-btn">Enregistrer la commande B2B</button>
        {statusMsg && (
          <p className="v22-status-note">
            <CheckCircle2 size={14} /> {statusMsg}
          </p>
        )}
      </form>
      <SellerAiAssistant territoryName={territoryName} tableName="product_orders" localKey="nenyo_v24_products" onNotify={onNotify} />
    
      <MarketPipelinePanel marketId="products" tableName="product_orders" localCacheKey="nenyo_v23_product_orders" title="Commandes produits suivies" accentColor="#EA580C" />
    </section>
  );
};
