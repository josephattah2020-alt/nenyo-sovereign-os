import React, { useState } from 'react';
import { Package, ShoppingCart, Tag } from 'lucide-react';
import { MarketPipelinePanel } from '../MarketPipelinePanel';
import { SellerAiAssistant } from '../SellerAiAssistant';
import { saveRecord } from '../../../services/dataRepository';
import { DataOriginBadge } from '../../../components/v6/DataOriginBadge';

interface ProductsWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

const CATALOG = [
  { sku: 'NYO-SKU-CAFE01', name: 'Café Robusta des Plateaux (Sac 25 kg)', stock: 140, b2cPrice: 68000, b2bPrice: 58500, origin: 'Danyi 1' },
  { sku: 'NYO-SKU-GARI02', name: 'Gari fin supérieur (Carton 10 kg)', stock: 310, b2cPrice: 8500, b2bPrice: 7100, origin: 'Atigba' },
  { sku: 'NYO-SKU-BEUR03', name: 'Beurre de karité brut bio (Seau 20 kg)', stock: 65, b2cPrice: 44000, b2bPrice: 38000, origin: 'Kara' },
];

export const ProductsWorkspace: React.FC<ProductsWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [tradeMode, setTradeMode] = useState<'b2b' | 'b2c'>('b2b');
  const [selected, setSelected] = useState(CATALOG[0]);
  const [qty, setQty] = useState('5');
  const [buyerName, setBuyerName] = useState('');
  const [saveState, setSaveState] = useState<'server_live' | 'local_saved' | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const unitPrice = tradeMode === 'b2b' ? selected.b2bPrice : selected.b2cPrice;
  const parsedQty = Math.max(1, Math.min(selected.stock, Number(qty) || 1));
  const totalXof = unitPrice * parsedQty;

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim()) return;
    const orderCode = `ORD-NYO-${Math.floor(10000 + Math.random() * 89999)}`;
    const res = await saveRecord('product_orders', 'nenyo_v23_product_orders', {
      market_id: 'products',
      order_code: orderCode,
      sku: selected.sku,
      product_name: selected.name,
      mode: tradeMode,
      quantity: parsedQty,
      unit_price_fcfa: unitPrice,
      total_fcfa: totalXof,
      buyer_name: buyerName.trim(),
      territory: territoryName,
      created_at: new Date().toISOString(),
    });
    setSaveState(res.savedRemote ? 'server_live' : 'local_saved');
    const msg = res.savedRemote
      ? `Commande ${orderCode} (${tradeMode.toUpperCase()}) enregistrée sur le serveur.`
      : `Commande ${orderCode} sauvegardée localement en attente de sync.`;
    setStatusMsg(msg);
    onNotify?.(msg);
    setBuyerName('');
    setRefreshTick((n) => n + 1);
  };

  return (
    <section className="v22-pilot-box" style={{ borderColor: '#EA580C33' }}>
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker" style={{ color: '#EA580C' }}>
            <Package size={12} /> NENYO TRADE &amp; PRODUITS · SKU, STOCK &amp; TARIFS B2B/B2C
          </span>
          <h3>Catalogue structuré, disponibilité stock &amp; commande directe</h3>
        </div>
        <div className="v22-filter-pills">
          <button type="button" className={tradeMode === 'b2b' ? 'active' : ''} onClick={() => setTradeMode('b2b')}>Mode B2B (Gros)</button>
          <button type="button" className={tradeMode === 'b2c' ? 'active' : ''} onClick={() => setTradeMode('b2c')}>Mode B2C (Détail)</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))', gap: 8, marginBottom: 12 }}>
        {CATALOG.map((item) => {
          const p = tradeMode === 'b2b' ? item.b2bPrice : item.b2cPrice;
          return (
            <button
              key={item.sku}
              type="button"
              onClick={() => setSelected(item)}
              style={{
                textAlign: 'left',
                padding: 10,
                borderRadius: 10,
                cursor: 'pointer',
                border: selected.sku === item.sku ? '2px solid #EA580C' : '1px solid #e2e8f0',
                background: selected.sku === item.sku ? '#fff7ed' : '#fff',
              }}
            >
              <div style={{ fontSize: '0.67rem', color: '#9a3412', fontWeight: 700 }}><Tag size={10} style={{ verticalAlign: 'middle' }} /> {item.sku} · {item.origin}</div>
              <strong style={{ fontSize: '0.82rem', display: 'block', marginTop: 2 }}>{item.name}</strong>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#EA580C', marginTop: 4 }}>{p.toLocaleString('fr-FR')} FCFA</div>
              <div style={{ fontSize: '0.68rem', color: '#166534' }}>En stock : {item.stock} unités</div>
            </button>
          );
        })}
      </div>

      <form className="v22-pilot-form" onSubmit={handleOrder}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <div className="v22-form-title">Commander — {selected.name} ({tradeMode.toUpperCase()})</div>
          {saveState && <DataOriginBadge state={saveState} />}
        </div>
        <div className="v22-form-row">
          <input type="text" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="Acheteur / Entreprise *" required />
          <input type="number" min={1} max={selected.stock} value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Quantité" />
        </div>
        <div className="v22-estimate-line">
          Total ({parsedQty} × {unitPrice.toLocaleString('fr-FR')}) : <strong>{totalXof.toLocaleString('fr-FR')} FCFA</strong>
        </div>
        <button type="submit" className="v22-submit-btn" style={{ background: '#EA580C' }}>
          <ShoppingCart size={13} /> Passer la commande
        </button>
        {statusMsg && <div className="v22-status-note">{statusMsg}</div>}
      </form>

      <MarketPipelinePanel marketId="products" tableName="product_orders" localCacheKey="nenyo_v23_product_orders" title="Commandes produits suivies" accentColor="#EA580C" refreshTrigger={refreshTick} />
      <SellerAiAssistant territoryName={territoryName} tableName="product_orders" localKey="nenyo_v24_products" onNotify={onNotify} />
    </section>
  );
};
