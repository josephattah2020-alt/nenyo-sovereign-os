import React, { useMemo, useState } from 'react';
import { ShoppingBag, FileText, Truck, Printer, CheckCircle2, ShieldCheck, Package } from 'lucide-react';
import { B2BInvoice, LogisticsShipment, MarketplaceProduct, SovereignInstance } from '../types/nenyo';
import { formatFcfa, generateDeterministicQrMatrix, sha256Hex } from '../services/cryptoEngine';

interface Props {
  instance: SovereignInstance;
  products: MarketplaceProduct[];
  shipments: LogisticsShipment[];
  invoices: B2BInvoice[];
  onCreateInvoice: (inv: B2BInvoice, shipment: LogisticsShipment) => void;
  onAdvanceShipment: (shipmentId: string) => void;
}

export const MarketplaceLogisticsModule: React.FC<Props> = ({
  instance,
  products,
  shipments,
  invoices,
  onCreateInvoice,
  onAdvanceShipment,
}) => {
  const [tradeMode, setTradeMode] = useState<'B2C' | 'B2B'>('B2B');
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id || '');
  const [qty, setQty] = useState(20);
  const [buyerName, setBuyerName] = useState('Épicerie Diaspora Danyi — Paris');
  const [buyerNif, setBuyerNif] = useState('FR-VAT-849201441');
  const [carrierMode, setCarrierMode] = useState<LogisticsShipment['mode']>('DHL Express');
  const [destination, setDestination] = useState('Paris 11e (Hub Diaspora)');
  const [activeInvoice, setActiveInvoice] = useState<B2BInvoice | null>(invoices[0] || null);

  const instProducts = products.filter((p) => p.instanceId === instance.id);
  const instShipments = shipments.filter((s) => s.instanceId === instance.id);
  const selectedProd = instProducts.find((p) => p.id === selectedProdId) || instProducts[0];

  const effectiveUnitPrice = selectedProd
    ? tradeMode === 'B2B' && qty >= selectedProd.b2bMoq
      ? selectedProd.b2bUnitPrice
      : selectedProd.b2cPrice
    : 0;
  const totalHt = effectiveUnitPrice * Math.max(1, qty);
  const tvaAmount = tradeMode === 'B2B' ? Math.round(totalHt * 0.18) : 0;
  const totalTtc = totalHt + tvaAmount;

  const qrMatrix = useMemo(
    () => generateDeterministicQrMatrix(activeInvoice?.sha256 || 'nenyo-b2b-invoice', 21),
    [activeInvoice]
  );

  const handleOrderAndInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProd) return;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const invNum = `NNY-${instance.countryCode}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const sha256 = await sha256Hex(`${invNum}|${selectedProd.vendorNif}|${buyerName}|${totalTtc}|${now}`);

    const invoice: B2BInvoice = {
      id: `inv-${Date.now().toString(36)}`,
      invoiceNumber: invNum,
      sellerName: selectedProd.vendorName,
      sellerNif: selectedProd.vendorNif,
      sellerRccm: selectedProd.vendorRccm,
      buyerName: buyerName.trim() || 'Client Territorial',
      buyerNif: buyerNif.trim() || 'N/A',
      productTitle: selectedProd.title,
      quantity: qty,
      unitPrice: effectiveUnitPrice,
      totalHt,
      tvaAmount,
      totalTtc,
      currency: instance.currency,
      sha256,
      createdAt: now,
    };

    const shipment: LogisticsShipment = {
      id: `shp-${Date.now().toString(36)}`,
      trackingCode: `NNY-${instance.countryCode}-${Math.floor(100000 + Math.random() * 899999)}`,
      instanceId: instance.id,
      mode: carrierMode,
      carrierName:
        carrierMode === 'Moto-Cargo Locale'
          ? 'Flotte Moto-Coop Danyi'
          : carrierMode === 'Bus / Minibus Plateaux'
            ? 'Trans-Plateaux Express'
            : carrierMode,
      origin: `${selectedProd.originVillage} (${selectedProd.canton})`,
      destination: destination.trim() || 'Lomé / Diaspora',
      weightKg: Math.max(1, Math.round(qty * 0.8)),
      status: 'Collecté',
      eta: carrierMode.includes('DHL') || carrierMode.includes('FedEx') ? 'J+3 à J+4' : 'Aujourd’hui',
    };

    onCreateInvoice(invoice, shipment);
    setActiveInvoice(invoice);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Catalogue Produits du Terroir B2C & B2B */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShoppingBag size={20} color="#6EE7B7" />
            <h3 style={{ fontSize: '1.1rem' }}>Marketplace Territoriale B2C &amp; B2B ({instance.flag})</h3>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className={`btn ${tradeMode === 'B2C' ? 'btn-emerald' : 'btn-ghost'}`}
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => {
                setTradeMode('B2C');
                setQty(2);
              }}
            >
              Mode B2C (Détail)
            </button>
            <button
              className={`btn ${tradeMode === 'B2B' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => {
                setTradeMode('B2B');
                setQty(selectedProd?.b2bMoq || 20);
              }}
            >
              Mode B2B (Gros &amp; Export MOQ)
            </button>
          </div>
        </div>

        <div className="grid-3">
          {instProducts.map((p) => {
            const isSelected = selectedProd?.id === p.id;
            return (
              <div
                key={p.id}
                onClick={() => {
                  setSelectedProdId(p.id);
                  if (tradeMode === 'B2B') setQty(p.b2bMoq);
                }}
                style={{
                  padding: 14,
                  borderRadius: 14,
                  cursor: 'pointer',
                  background: isSelected ? 'rgba(0,150,110,0.18)' : 'rgba(13,13,43,0.68)',
                  border: isSelected ? '1px solid #00966E' : '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span className="badge badge-violet">{p.category}</span>
                  <span className="badge badge-emerald">Stock : {p.stockQty}</span>
                </div>
                <strong style={{ display: 'block', marginTop: 8, fontSize: '0.94rem' }}>{p.title}</strong>
                <div style={{ fontSize: '0.76rem', color: '#A5B4D4', marginTop: 4 }}>
                  📍 {p.originVillage} • {p.canton}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#D2DDF5', marginTop: 4 }}>
                  Vendeur : {p.vendorName} (NIF: <span className="mono">{p.vendorNif}</span>)
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 10 }}>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#A5B4D4' }}>Prix B2C</div>
                    <strong>{formatFcfa(p.b2cPrice, instance.currency)}</strong>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.7rem', color: '#6EE7B7' }}>Tarif B2B (MOQ {p.b2bMoq}+)</div>
                    <strong style={{ color: '#6EE7B7' }}>{formatFcfa(p.b2bUnitPrice, instance.currency)}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Commande + Facturation Certifiée NIF/RCCM/QR */}
      <div className="grid-2">
        <div className="card card-highlight">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <FileText size={19} color="#FF6B35" />
            <h3 style={{ fontSize: '1.05rem' }}>Générateur de Commande &amp; Facture B2B Certifiée (NIF / RCCM / QR)</h3>
          </div>
          <form onSubmit={handleOrderAndInvoice} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="grid-2">
              <div>
                <label className="field-label">Produit sélectionné</label>
                <select className="input" value={selectedProd?.id || ''} onChange={(e) => setSelectedProdId(e.target.value)}>
                  {instProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label">
                  Quantité ({tradeMode === 'B2B' ? `MOQ B2B : ${selectedProd?.b2bMoq || 10}` : 'Détail'})
                </label>
                <input className="input" type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} />
              </div>
            </div>

            <div className="grid-2">
              <div>
                <label className="field-label">Acheteur / Entreprise / Diaspora</label>
                <input className="input" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} />
              </div>
              <div>
                <label className="field-label">NIF / TVA Acheteur</label>
                <input className="input mono" value={buyerNif} onChange={(e) => setBuyerNif(e.target.value)} />
              </div>
            </div>

            <div className="grid-2">
              <div>
                <label className="field-label">Transporteur &amp; Mode Logistique</label>
                <select className="input" value={carrierMode} onChange={(e) => setCarrierMode(e.target.value as LogisticsShipment['mode'])}>
                  <option value="Moto-Cargo Locale">Moto-Cargo Locale (Villages Danyi)</option>
                  <option value="Bus / Minibus Plateaux">Bus / Minibus Plateaux → Lomé</option>
                  <option value="DHL Express">DHL Express (Export Diaspora)</option>
                  <option value="FedEx International">FedEx International (Amérique / UE)</option>
                </select>
              </div>
              <div>
                <label className="field-label">Destination de livraison</label>
                <input className="input" value={destination} onChange={(e) => setDestination(e.target.value)} />
              </div>
            </div>

            <div style={{ padding: 12, borderRadius: 12, background: 'rgba(13,13,43,0.72)', fontSize: '0.82rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <span>HT : <strong>{formatFcfa(totalHt, instance.currency)}</strong></span>
              <span>TVA (18 % B2B) : <strong>{formatFcfa(tvaAmount, instance.currency)}</strong></span>
              <span style={{ color: '#6EE7B7' }}>Total TTC : <strong>{formatFcfa(totalTtc, instance.currency)}</strong></span>
            </div>

            <button className="btn btn-primary" type="submit">
              <CheckCircle2 size={16} /> Générer Facture NIF/RCCM + Bordereau Expédition
            </button>
          </form>
        </div>

        {/* Aperçu Facture B2B Signée + QR */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={19} color="#6EE7B7" />
              <h3 style={{ fontSize: '1.05rem' }}>Facture Digitale Certifiée &amp; QR Fiscal</h3>
            </div>
            {activeInvoice && (
              <button className="btn btn-violet" style={{ padding: '6px 10px', fontSize: '0.76rem' }} onClick={() => window.print()}>
                <Printer size={14} /> Imprimer / PDF
              </button>
            )}
          </div>

          {activeInvoice ? (
            <div style={{ padding: 14, borderRadius: 12, background: 'rgba(13,13,43,0.74)', border: '1px solid rgba(110,231,183,0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ flex: 1 }}>
                  <div className="badge badge-emerald">FACTURE CERTIFIÉE {activeInvoice.invoiceNumber}</div>
                  <div style={{ fontSize: '0.84rem', marginTop: 8 }}>
                    <strong>Vendeur :</strong> {activeInvoice.sellerName}
                  </div>
                  <div className="mono" style={{ fontSize: '0.73rem', color: '#A5B4D4' }}>
                    NIF : {activeInvoice.sellerNif} • RCCM : {activeInvoice.sellerRccm}
                  </div>
                  <div style={{ fontSize: '0.84rem', marginTop: 8 }}>
                    <strong>Acheteur :</strong> {activeInvoice.buyerName} ({activeInvoice.buyerNif})
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#D2DDF5', marginTop: 8 }}>
                    {activeInvoice.quantity} × {activeInvoice.productTitle} ({formatFcfa(activeInvoice.unitPrice, activeInvoice.currency)}/u)
                  </div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#6EE7B7', marginTop: 8 }}>
                    TOTAL TTC : {formatFcfa(activeInvoice.totalTtc, activeInvoice.currency)}
                  </div>
                </div>

                <div style={{ background: '#fff', padding: 8, borderRadius: 10, lineHeight: 0 }}>
                  <svg width={88} height={88} viewBox="0 0 21 21" aria-label="QR Facture B2B">
                    {qrMatrix.map((row, r) =>
                      row.map((cell, c) =>
                        cell ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0D0D2B" /> : null
                      )
                    )}
                  </svg>
                </div>
              </div>
              <div className="mono" style={{ fontSize: '0.7rem', color: '#D8B4FE', marginTop: 10 }}>
                Signature SHA-256 : {activeInvoice.sha256}
              </div>
            </div>
          ) : (
            <div style={{ padding: 20, borderRadius: 12, background: 'rgba(13,13,43,0.55)', fontSize: '0.84rem', color: '#A5B4D4' }}>
              Validez une commande à gauche pour émettre une facture fiscale B2B avec NIF, RCCM, QR code et empreinte SHA-256.
            </div>
          )}
        </div>
      </div>

      {/* Tableau de bord Transporteurs & Logistique Locale / Internationale */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Truck size={20} color="#FF8C61" />
          <h3 style={{ fontSize: '1.08rem' }}>Hub Logistique &amp; Transporteurs (Moto Locale • Bus Plateaux • DHL / FedEx Diaspora)</h3>
        </div>
        <div className="grid-2">
          {instShipments.map((s) => (
            <div
              key={s.id}
              style={{
                padding: 12,
                borderRadius: 12,
                background: 'rgba(13,13,43,0.68)',
                border: '1px solid rgba(255,255,255,0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="mono" style={{ color: '#6EE7B7', fontWeight: 700 }}>
                  <Package size={13} style={{ display: 'inline', marginRight: 5 }} />
                  {s.trackingCode}
                </span>
                <span className={`badge ${s.status === 'Livré' ? 'badge-emerald' : 'badge-orange'}`}>{s.status}</span>
              </div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>{s.carrierName} ({s.mode})</div>
              <div style={{ fontSize: '0.78rem', color: '#D2DDF5' }}>
                {s.origin} → <strong>{s.destination}</strong> • {s.weightKg} kg • ETA : {s.eta}
              </div>
              {s.status !== 'Livré' && (
                <button
                  className="btn btn-ghost"
                  style={{ alignSelf: 'flex-start', padding: '4px 10px', fontSize: '0.74rem', marginTop: 4 }}
                  onClick={() => onAdvanceShipment(s.id)}
                >
                  Mettre à jour étape transporteur →
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
