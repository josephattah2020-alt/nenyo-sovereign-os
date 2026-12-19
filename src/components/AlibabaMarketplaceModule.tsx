import React, { useMemo, useState } from 'react';
import {
  ShoppingBag,
  ShoppingCart,
  Search,
  ShieldCheck,
  FileText,
  Truck,
  Store,
  PlusCircle,
  CheckCircle2,
  Printer,
  Star,
  Package,
  Award,
  Send,
} from 'lucide-react';
import {
  B2BInvoice,
  CartItem,
  LogisticsShipment,
  MarketplaceProduct,
  PaymentRail,
  RfqRequest,
  SovereignInstance,
} from '../types/nenyo';
import { formatFcfa, generateDeterministicQrMatrix, sha256Hex } from '../services/cryptoEngine';

interface Props {
  instance: SovereignInstance;
  products: MarketplaceProduct[];
  rfqs: RfqRequest[];
  shipments: LogisticsShipment[];
  invoices: B2BInvoice[];
  onAddProduct: (prod: MarketplaceProduct) => void;
  onCheckoutOrder: (inv: B2BInvoice, shipment: LogisticsShipment, rail: PaymentRail) => void;
  onCreateRfq: (rfq: RfqRequest) => void;
  onAddRfqQuote: (rfqId: string, sellerName: string, unitPrice: number, leadDays: number, notes: string) => void;
  onAcceptRfqQuote: (rfqId: string, quoteId: string) => void;
  onAdvanceShipment: (shipmentId: string) => void;
}

const MARKET_RAILS: PaymentRail[] = [
  'Mixx by Yas (Tmoney)',
  'Moov Money (Flooz)',
  'Orange Money',
  'MTN MoMo',
  'Wave',
  'PAPSS',
  'Onafriq',
  'Stripe / Carte',
  'PayPal',
  'Wise',
];

const CATEGORIES: MarketplaceProduct['category'][] = [
  'Café & Cacao',
  'Épices & Bio',
  'Miel & Forêt',
  'Artisanat',
  'Agro-Transfo',
];

export const AlibabaMarketplaceModule: React.FC<Props> = ({
  instance,
  products,
  rfqs,
  shipments,
  invoices,
  onAddProduct,
  onCheckoutOrder,
  onCreateRfq,
  onAddRfqQuote,
  onAcceptRfqQuote,
  onAdvanceShipment,
}) => {
  const [subTab, setSubTab] = useState<'catalog' | 'cart' | 'rfq' | 'seller' | 'logistics'>('catalog');
  const [tradeMode, setTradeMode] = useState<'B2B' | 'B2C'>('B2B');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('ALL');
  const [onlyVerified, setOnlyVerified] = useState(false);

  // Panier multi-vendeurs
  const [cart, setCart] = useState<CartItem[]>([]);
  const [buyerName, setBuyerName] = useState('Diaspora Import Danyi — Paris');
  const [buyerNif, setBuyerNif] = useState('FR-VAT-849201441');
  const [destination, setDestination] = useState('Paris 11e / Hub Diaspora');
  const [carrierMode, setCarrierMode] = useState<LogisticsShipment['mode']>('DHL Express');
  const [payRail, setPayRail] = useState<PaymentRail>('PAPSS');
  const [activeInvoice, setActiveInvoice] = useState<B2BInvoice | null>(invoices[0] || null);

  // Formulaire RFQ (Appel d'offres B2B)
  const [rfqTitle, setRfqTitle] = useState('');
  const [rfqQty, setRfqQty] = useState('1 000 kg');
  const [rfqBudget, setRfqBudget] = useState(2500000);
  const [rfqIncoterm, setRfqIncoterm] = useState('FOB Port Autonome de Lomé');
  const [quoteInputs, setQuoteInputs] = useState<Record<string, { price: number; days: number }>>({});

  // Formulaire Seller Center (Ajout produit)
  const [newTitle, setNewTitle] = useState('');
  const [newVendor, setNewVendor] = useState('Coopérative Pilote de Danyi');
  const [newVillage, setNewVillage] = useState('Danyi-Apéyémé');
  const [newCanton, setNewCanton] = useState('Canton d’Atigba (Danyi 1)');
  const [newCat, setNewCat] = useState<MarketplaceProduct['category']>('Café & Cacao');
  const [newB2cPrice, setNewB2cPrice] = useState(5000);
  const [newB2bPrice, setNewB2bPrice] = useState(3900);
  const [newMoq, setNewMoq] = useState(20);
  const [newStock, setNewStock] = useState(250);

  const instProducts = products.filter((p) => p.instanceId === instance.id);
  const instRfqs = rfqs.filter((r) => r.instanceId === instance.id);
  const instShipments = shipments.filter((s) => s.instanceId === instance.id);

  const filteredProducts = useMemo(() => {
    return instProducts.filter((p) => {
      if (selectedCat !== 'ALL' && p.category !== selectedCat) return false;
      if (onlyVerified && !p.verified) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.vendorName.toLowerCase().includes(q) ||
          p.originVillage.toLowerCase().includes(q) ||
          p.canton.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [instProducts, selectedCat, onlyVerified, searchQuery]);

  const addToCart = (prod: MarketplaceProduct) => {
    const qtyToAdd = tradeMode === 'B2B' ? prod.b2bMoq : 1;
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === prod.id);
      if (existing) {
        return prev.map((c) => (c.product.id === prod.id ? { ...c, quantity: c.quantity + qtyToAdd } : c));
      }
      return [...prev, { product: prod, quantity: qtyToAdd, mode: tradeMode }];
    });
    setSubTab('cart');
  };

  const getLineUnitPrice = (item: CartItem) => {
    const p = item.product;
    if (p.b2bBulkMoq && p.b2bBulkPrice && item.quantity >= p.b2bBulkMoq) return p.b2bBulkPrice;
    if (item.quantity >= p.b2bMoq) return p.b2bUnitPrice;
    return p.b2cPrice;
  };

  const cartSubtotal = cart.reduce((s, item) => s + getLineUnitPrice(item) * item.quantity, 0);
  const shippingCost = cart.length === 0 ? 0 : carrierMode.includes('DHL') || carrierMode.includes('FedEx') ? 35000 : carrierMode.includes('Bus') ? 5000 : 1500;
  const tvaAmount = tradeMode === 'B2B' ? Math.round(cartSubtotal * 0.18) : 0;
  const cartTotal = cartSubtotal + shippingCost + tvaAmount;

  const qrMatrix = useMemo(
    () => generateDeterministicQrMatrix(activeInvoice?.sha256 || 'nenyo-trade-assurance', 21),
    [activeInvoice]
  );

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const lead = cart[0].product;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const invNum = `NNY-TA-${instance.countryCode}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const summaryLabel = cart.map((c) => `${c.quantity}x ${c.product.title}`).join(' + ');
    const sha256 = await sha256Hex(`${invNum}|${buyerName}|${cartTotal}|${payRail}|${now}`);

    const invoice: B2BInvoice = {
      id: `inv-${Date.now().toString(36)}`,
      invoiceNumber: invNum,
      sellerName: lead.vendorName,
      sellerNif: lead.vendorNif,
      sellerRccm: lead.vendorRccm,
      buyerName: buyerName.trim() || 'Acheteur International',
      buyerNif: buyerNif.trim() || 'N/A',
      productTitle: summaryLabel,
      quantity: cart.reduce((s, c) => s + c.quantity, 0),
      unitPrice: Math.round(cartSubtotal / Math.max(1, cart.reduce((s, c) => s + c.quantity, 0))),
      totalHt: cartSubtotal,
      tvaAmount,
      totalTtc: cartTotal,
      currency: instance.currency,
      sha256,
      createdAt: now,
    };

    const shipment: LogisticsShipment = {
      id: `shp-${Date.now().toString(36)}`,
      trackingCode: `NNY-${instance.countryCode}-${Math.floor(100000 + Math.random() * 899999)}`,
      instanceId: instance.id,
      mode: carrierMode,
      carrierName: carrierMode === 'Moto-Cargo Locale' ? 'Flotte Moto-Coop Danyi' : carrierMode === 'Bus / Minibus Plateaux' ? 'Trans-Plateaux Express' : carrierMode,
      origin: `${lead.originVillage} (${lead.canton})`,
      destination: destination.trim() || 'Lomé / Diaspora',
      weightKg: Math.max(2, Math.round(cart.reduce((s, c) => s + c.quantity, 0) * 0.7)),
      status: 'Collecté',
      eta: carrierMode.includes('DHL') || carrierMode.includes('FedEx') ? 'J+3 à J+4' : 'Aujourd’hui',
    };

    onCheckoutOrder(invoice, shipment, payRail);
    setActiveInvoice(invoice);
    setCart([]);
  };

  const handlePublishRfq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfqTitle.trim()) return;
    onCreateRfq({
      id: `rfq-${Date.now().toString(36)}`,
      instanceId: instance.id,
      buyerName: buyerName.trim() || 'Acheteur B2B Vérifié',
      buyerCountry: 'International / Diaspora',
      title: rfqTitle.trim(),
      category: 'Café & Cacao',
      targetQty: rfqQty,
      targetBudgetFcfa: rfqBudget,
      incoterm: rfqIncoterm,
      deadline: '2026-07-30',
      status: 'OPEN',
      quotes: [],
    });
    setRfqTitle('');
  };

  const handleAddSellerProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddProduct({
      id: `prod-${Date.now().toString(36)}`,
      instanceId: instance.id,
      ltreePath: 'af.wa.tg.plateaux.danyi.danyi_1.atigba',
      originVillage: newVillage.trim() || 'Danyi-Apéyémé',
      canton: newCanton,
      vendorName: newVendor.trim() || 'Coopérative Locale',
      vendorNif: `TG-NIF-${Math.floor(100000000 + Math.random() * 899999999)}`,
      vendorRccm: `TG-ATA-2026-B-${Math.floor(1000 + Math.random() * 8999)}`,
      vendorTier: 'VERIFIED_COOP',
      rating: 4.9,
      reviewsCount: 1,
      leadTimeDays: 5,
      certifications: ['Origine Danyi', 'Traçabilité GPS'],
      title: newTitle.trim(),
      category: newCat,
      unitLabel: 'Unité / Lot',
      b2cPrice: newB2cPrice,
      b2bMoq: newMoq,
      b2bUnitPrice: newB2bPrice,
      b2bBulkMoq: newMoq * 5,
      b2bBulkPrice: Math.round(newB2bPrice * 0.88),
      stockQty: newStock,
      verified: true,
    });
    setNewTitle('');
    setSubTab('catalog');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* En-tête Marketplace Internationale Alibaba-Grade */}
      <div className="card card-highlight">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-emerald"><ShieldCheck size={12} /> Trade Assurance Escrow</span>
              <span className="badge badge-orange"><Award size={12} /> Coopératives KYB Certifiées</span>
              <span className="badge badge-violet">B2C • B2B MOQ • RFQ Export • PAPSS</span>
            </div>
            <h2 style={{ fontSize: '1.3rem', marginTop: 8 }}>
              NENYO Global Trade — Marketplace Internationale B2B &amp; B2C ({instance.flag})
            </h2>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className={`btn ${subTab === 'catalog' ? 'btn-emerald' : 'btn-ghost'}`} style={{ fontSize: '0.8rem' }} onClick={() => setSubTab('catalog')}>
              <ShoppingBag size={15} /> Catalogue ({instProducts.length})
            </button>
            <button className={`btn ${subTab === 'cart' ? 'btn-primary' : 'btn-ghost'}`} style={{ fontSize: '0.8rem' }} onClick={() => setSubTab('cart')}>
              <ShoppingCart size={15} /> Panier Escrow ({cart.length})
            </button>
            <button className={`btn ${subTab === 'rfq' ? 'btn-violet' : 'btn-ghost'}`} style={{ fontSize: '0.8rem' }} onClick={() => setSubTab('rfq')}>
              <Send size={15} /> RFQ B2B ({instRfqs.length})
            </button>
            <button className={`btn ${subTab === 'seller' ? 'btn-primary' : 'btn-ghost'}`} style={{ fontSize: '0.8rem' }} onClick={() => setSubTab('seller')}>
              <Store size={15} /> Seller Center &amp; Factures
            </button>
            <button className={`btn ${subTab === 'logistics' ? 'btn-violet' : 'btn-ghost'}`} style={{ fontSize: '0.8rem' }} onClick={() => setSubTab('logistics')}>
              <Truck size={15} /> Logistique ({instShipments.length})
            </button>
          </div>
        </div>
      </div>

      {/* 1. CATALOGUE & RECHERCHE MULTICRITÈRES */}
      {subTab === 'catalog' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 8, flex: 1, minWidth: 240, alignItems: 'center' }}>
              <Search size={18} color="#6EE7B7" />
              <input
                className="input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher café, gingembre Wétropé, miel Yikpa, pagne Ahlon, vendeur..."
              />
            </div>

            <select className="nenyo-select" value={selectedCat} onChange={(e) => setSelectedCat(e.target.value)}>
              <option value="ALL">Toutes catégories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={onlyVerified} onChange={(e) => setOnlyVerified(e.target.checked)} />
              KYB Vérifiés uniquement
            </label>

            <div style={{ display: 'flex', gap: 6 }}>
              <button className={`btn ${tradeMode === 'B2B' ? 'btn-primary' : 'btn-ghost'}`} style={{ padding: '6px 12px', fontSize: '0.78rem' }} onClick={() => setTradeMode('B2B')}>
                Mode B2B (Gros MOQ)
              </button>
              <button className={`btn ${tradeMode === 'B2C' ? 'btn-emerald' : 'btn-ghost'}`} style={{ padding: '6px 12px', fontSize: '0.78rem' }} onClick={() => setTradeMode('B2C')}>
                Mode B2C (Détail)
              </button>
            </div>
          </div>

          <div className="grid-3">
            {filteredProducts.map((p) => (
              <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span className="badge badge-violet">{p.category}</span>
                    <span className="badge badge-emerald">
                      {p.vendorTier === 'GOLD_EXPORT' ? '⭐ Gold Export KYB' : '✓ Coopérative Vérifiée'}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1rem', marginTop: 8 }}>{p.title}</h3>
                  <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>
                    📍 {p.originVillage} • {p.canton}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-text-secondary)', marginTop: 4 }}>
                    {p.vendorName} • <Star size={12} color="#FF8C61" style={{ display: 'inline' }} /> {p.rating || 4.8}/5 ({p.reviewsCount || 24} avis)
                  </div>
                  <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--nenyo-muted)', marginTop: 3 }}>
                    NIF: {p.vendorNif} • RCCM: {p.vendorRccm}
                  </div>

                  {/* Grille tarifaire 3 paliers style Alibaba */}
                  <div className="grid-3" style={{ marginTop: 10, gap: 6 }}>
                    <div style={{ padding: 7, borderRadius: 8, background: 'rgba(13,13,43,0.72)' }}>
                      <div style={{ fontSize: '0.66rem', color: 'var(--nenyo-muted)' }}>1–{p.b2bMoq - 1} u.</div>
                      <strong style={{ fontSize: '0.8rem' }}>{formatFcfa(p.b2cPrice, instance.currency)}</strong>
                    </div>
                    <div style={{ padding: 7, borderRadius: 8, background: 'rgba(0,150,110,0.18)', border: '1px solid rgba(110,231,183,0.3)' }}>
                      <div style={{ fontSize: '0.66rem', color: 'var(--nenyo-emerald)' }}>MOQ {p.b2bMoq}+</div>
                      <strong style={{ fontSize: '0.8rem', color: 'var(--nenyo-emerald)' }}>{formatFcfa(p.b2bUnitPrice, instance.currency)}</strong>
                    </div>
                    <div style={{ padding: 7, borderRadius: 8, background: 'rgba(142,45,226,0.18)' }}>
                      <div style={{ fontSize: '0.66rem', color: 'var(--nenyo-violet-deep)' }}>Export {p.b2bBulkMoq || p.b2bMoq * 5}+</div>
                      <strong style={{ fontSize: '0.8rem', color: 'var(--nenyo-violet-deep)' }}>{formatFcfa(p.b2bBulkPrice || Math.round(p.b2bUnitPrice * 0.88), instance.currency)}</strong>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                  <button className="btn btn-primary" style={{ flex: 1, fontSize: '0.8rem' }} onClick={() => addToCart(p)}>
                    <ShoppingCart size={15} /> Ajouter ({tradeMode === 'B2B' ? `MOQ ${p.b2bMoq}` : '1 u.'})
                  </button>
                  <button className="btn btn-ghost" style={{ fontSize: '0.78rem' }} onClick={() => { setRfqTitle(`Demande gros — ${p.title}`); setSubTab('rfq'); }}>
                    RFQ
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. PANIER MULTI-VENDEURS & CHECKOUT TRADE ASSURANCE ESCROW */}
      {subTab === 'cart' && (
        <div className="grid-2">
          <div className="card">
            <h3 style={{ fontSize: '1.08rem', marginBottom: 12 }}>Panier Multi-Vendeurs (Protection Trade Assurance Escrow)</h3>
            {cart.length === 0 ? (
              <div style={{ padding: 20, borderRadius: 12, background: 'var(--nenyo-surface-soft)', color: 'var(--nenyo-muted)', fontSize: '0.86rem' }}>
                Votre panier est vide. Ajoutez des produits depuis le Catalogue pour déclencher un paiement sécurisé Trade Assurance Escrow.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {cart.map((item) => {
                  const unit = getLineUnitPrice(item);
                  return (
                    <div key={item.product.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(13,13,43,0.72)', border: '1px solid var(--nenyo-border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <strong style={{ fontSize: '0.88rem' }}>{item.product.title}</strong>
                        <button
                          className="btn btn-ghost"
                          style={{ padding: '3px 8px', fontSize: '0.72rem' }}
                          onClick={() => setCart((prev) => prev.filter((c) => c.product.id !== item.product.id))}
                        >
                          Retirer
                        </button>
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>
                        Vendeur : {item.product.vendorName} • Prix unitaire palier : <strong style={{ color: 'var(--nenyo-emerald)' }}>{formatFcfa(unit, instance.currency)}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                        <input
                          className="input"
                          type="number"
                          min={1}
                          style={{ width: 96 }}
                          value={item.quantity}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value));
                            setCart((prev) => prev.map((c) => (c.product.id === item.product.id ? { ...c, quantity: val } : c)));
                          }}
                        />
                        <strong style={{ color: 'var(--nenyo-orange)' }}>{formatFcfa(unit * item.quantity, instance.currency)}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card card-highlight">
            <h3 style={{ fontSize: '1.08rem', marginBottom: 10 }}>Checkout Escrow, Logistique &amp; Facture Fiscale</h3>
            <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="grid-2">
                <div>
                  <label className="field-label">Acheteur / Entreprise</label>
                  <input className="input" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">NIF / TVA Acheteur</label>
                  <input className="input mono" value={buyerNif} onChange={(e) => setBuyerNif(e.target.value)} />
                </div>
              </div>
              <div className="grid-2">
                <div>
                  <label className="field-label">Rail de paiement (12 rails)</label>
                  <select className="input" value={payRail} onChange={(e) => setPayRail(e.target.value as PaymentRail)}>
                    {MARKET_RAILS.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="field-label">Transporteur</label>
                  <select className="input" value={carrierMode} onChange={(e) => setCarrierMode(e.target.value as LogisticsShipment['mode'])}>
                    <option value="Moto-Cargo Locale">Moto-Cargo Locale (Danyi)</option>
                    <option value="Bus / Minibus Plateaux">Bus Plateaux → Lomé</option>
                    <option value="DHL Express">DHL Express (Europe / Monde)</option>
                    <option value="FedEx International">FedEx International</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="field-label">Destination finale</label>
                <input className="input" value={destination} onChange={(e) => setDestination(e.target.value)} />
              </div>

              <div style={{ padding: 12, borderRadius: 12, background: 'var(--nenyo-surface-soft)', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Sous-total HT :</span><strong>{formatFcfa(cartSubtotal, instance.currency)}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Livraison ({carrierMode}) :</span><strong>{formatFcfa(shippingCost, instance.currency)}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>TVA (18 % B2B) :</span><strong>{formatFcfa(tvaAmount, instance.currency)}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--nenyo-emerald)', fontSize: '0.96rem', marginTop: 4 }}>
                  <strong>TOTAL ESCROW TRADE ASSURANCE :</strong><strong>{formatFcfa(cartTotal, instance.currency)}</strong>
                </div>
              </div>

              <button className="btn btn-emerald" type="submit" disabled={cart.length === 0}>
                <ShieldCheck size={16} /> Payer en Escrow &amp; Générer Facture NIF/RCCM + Suivi
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. RFQ — APPELS D'OFFRES B2B INTERNATIONAUX */}
      {subTab === 'rfq' && (
        <div className="grid-2">
          <div className="card card-highlight">
            <h3 style={{ fontSize: '1.08rem', marginBottom: 10 }}>Publier un Appel d’Offres B2B (RFQ Alibaba-Style)</h3>
            <form onSubmit={handlePublishRfq} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <label className="field-label">Intitulé du besoin / Produit recherché</label>
                <input className="input" value={rfqTitle} onChange={(e) => setRfqTitle(e.target.value)} placeholder="Ex : 5 tonnes Café torréfié de Danyi certifié EUDR" />
              </div>
              <div className="grid-2">
                <div>
                  <label className="field-label">Quantité cible</label>
                  <input className="input" value={rfqQty} onChange={(e) => setRfqQty(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">Budget cible ({instance.currency})</label>
                  <input className="input" type="number" value={rfqBudget} onChange={(e) => setRfqBudget(Number(e.target.value))} />
                </div>
              </div>
              <div>
                <label className="field-label">Incoterm &amp; Port / Destination</label>
                <input className="input" value={rfqIncoterm} onChange={(e) => setRfqIncoterm(e.target.value)} />
              </div>
              <button className="btn btn-primary" type="submit">
                <Send size={16} /> Diffuser le RFQ aux Coopératives Certifiées
              </button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.08rem', marginBottom: 10 }}>Appels d’Offres Actifs &amp; Devis Comparatifs ({instRfqs.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 460, overflowY: 'auto' }}>
              {instRfqs.map((r) => {
                const qi = quoteInputs[r.id] || { price: 2100, days: 12 };
                return (
                  <div key={r.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(13,13,43,0.7)', border: '1px solid var(--nenyo-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: '0.9rem' }}>{r.title}</strong>
                      <span className={`badge ${r.status === 'AWARDED' ? 'badge-emerald' : 'badge-orange'}`}>{r.status}</span>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>
                      Acheteur : {r.buyerName} ({r.buyerCountry}) • Qté : {r.targetQty} • {r.incoterm}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--nenyo-emerald)', marginTop: 3 }}>
                      Budget indicatif : {formatFcfa(r.targetBudgetFcfa, instance.currency)} • Échéance : {r.deadline}
                    </div>

                    {r.quotes.length > 0 && (
                      <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {r.quotes.map((q) => (
                          <div key={q.id} style={{ padding: 8, borderRadius: 8, background: q.accepted ? 'rgba(0,150,110,0.22)' : 'var(--nenyo-surface-soft)', fontSize: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                              <strong>{q.sellerName} ({formatFcfa(q.totalPriceFcfa, instance.currency)})</strong>
                              {q.accepted ? (
                                <span className="badge badge-emerald">✓ Attribué</span>
                              ) : (
                                <button className="btn btn-emerald" style={{ padding: '3px 8px', fontSize: '0.7rem' }} onClick={() => onAcceptRfqQuote(r.id, q.id)}>
                                  Accepter devis
                                </button>
                              )}
                            </div>
                            <div style={{ color: 'var(--nenyo-muted)', marginTop: 2 }}>Délai {q.leadTimeDays} j — {q.notes}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {r.status !== 'AWARDED' && (
                      <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                        <input
                          className="input"
                          type="number"
                          style={{ width: 110, padding: '5px 8px', fontSize: '0.76rem' }}
                          value={qi.price}
                          onChange={(e) => setQuoteInputs({ ...quoteInputs, [r.id]: { ...qi, price: Number(e.target.value) } })}
                          placeholder="Prix/u"
                        />
                        <button
                          className="btn btn-violet"
                          style={{ padding: '5px 10px', fontSize: '0.74rem' }}
                          onClick={() => onAddRfqQuote(r.id, newVendor, qi.price, qi.days, 'Offre coopérative certifiée avec contrôle qualité Danyi')}
                        >
                          Soumettre un devis vendeur
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4. SELLER CENTER & FACTURATION FISCALE NIF/RCCM/QR */}
      {subTab === 'seller' && (
        <div className="grid-2">
          <div className="card card-highlight">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Store size={19} color="#FF6B35" />
              <h3 style={{ fontSize: '1.08rem' }}>Seller Center — Publier un Produit au Catalogue International</h3>
            </div>
            <form onSubmit={handleAddSellerProduct} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <label className="field-label">Nom du produit (B2C &amp; Export B2B)</label>
                <input className="input" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Ex : Cacao Fin Fermenté de Danyi-Kakpa (Sac 25 kg)" />
              </div>
              <div className="grid-2">
                <div>
                  <label className="field-label">Coopérative / Vendeur</label>
                  <input className="input" value={newVendor} onChange={(e) => setNewVendor(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">Catégorie</label>
                  <select className="input" value={newCat} onChange={(e) => setNewCat(e.target.value as MarketplaceProduct['category'])}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div>
                  <label className="field-label">Village d’origine</label>
                  <input className="input" value={newVillage} onChange={(e) => setNewVillage(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">Canton</label>
                  <input className="input" value={newCanton} onChange={(e) => setNewCanton(e.target.value)} />
                </div>
              </div>
              <div className="grid-4">
                <div>
                  <label className="field-label">Prix B2C</label>
                  <input className="input" type="number" value={newB2cPrice} onChange={(e) => setNewB2cPrice(Number(e.target.value))} />
                </div>
                <div>
                  <label className="field-label">Prix B2B</label>
                  <input className="input" type="number" value={newB2bPrice} onChange={(e) => setNewB2bPrice(Number(e.target.value))} />
                </div>
                <div>
                  <label className="field-label">MOQ B2B</label>
                  <input className="input" type="number" value={newMoq} onChange={(e) => setNewMoq(Number(e.target.value))} />
                </div>
                <div>
                  <label className="field-label">Stock</label>
                  <input className="input" type="number" value={newStock} onChange={(e) => setNewStock(Number(e.target.value))} />
                </div>
              </div>
              <button className="btn btn-emerald" type="submit">
                <PlusCircle size={16} /> Publier dans le Catalogue B2B/B2C
              </button>
            </form>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileText size={19} color="#6EE7B7" />
                <h3 style={{ fontSize: '1.05rem' }}>Factures Fiscales Certifiées (NIF / RCCM / QR)</h3>
              </div>
              {activeInvoice && (
                <button className="btn btn-violet" style={{ padding: '5px 10px', fontSize: '0.75rem' }} onClick={() => window.print()}>
                  <Printer size={14} /> Imprimer / PDF
                </button>
              )}
            </div>

            {activeInvoice ? (
              <div style={{ padding: 14, borderRadius: 12, background: 'rgba(13,13,43,0.74)', border: '1px solid rgba(110,231,183,0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1 }}>
                    <span className="badge badge-emerald">{activeInvoice.invoiceNumber}</span>
                    <div style={{ fontSize: '0.82rem', marginTop: 8 }}><strong>Vendeur :</strong> {activeInvoice.sellerName}</div>
                    <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--nenyo-muted)' }}>NIF : {activeInvoice.sellerNif} • RCCM : {activeInvoice.sellerRccm}</div>
                    <div style={{ fontSize: '0.82rem', marginTop: 6 }}><strong>Acheteur :</strong> {activeInvoice.buyerName} ({activeInvoice.buyerNif})</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--nenyo-text-secondary)', marginTop: 6 }}>{activeInvoice.productTitle}</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--nenyo-emerald)', marginTop: 8 }}>
                      TOTAL TTC : {formatFcfa(activeInvoice.totalTtc, activeInvoice.currency)}
                    </div>
                  </div>
                  <div style={{ background: '#fff', padding: 8, borderRadius: 10, lineHeight: 0 }}>
                    <svg width={84} height={84} viewBox="0 0 21 21" aria-label="QR Facture">
                      {qrMatrix.map((row, r) => row.map((cell, c) => (cell ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0D0D2B" /> : null)))}
                    </svg>
                  </div>
                </div>
                <div className="mono" style={{ fontSize: '0.69rem', color: 'var(--nenyo-violet-deep)', marginTop: 8 }}>SHA-256 : {activeInvoice.sha256}</div>
              </div>
            ) : (
              <div style={{ padding: 16, borderRadius: 12, background: 'var(--nenyo-surface-soft)', fontSize: '0.82rem', color: 'var(--nenyo-muted)' }}>
                Validez une commande dans le Panier Escrow pour émettre une facture fiscale certifiée NIF/RCCM/QR.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. HUB LOGISTIQUE MULTI-TRANSPORTEURS */}
      {subTab === 'logistics' && (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Truck size={20} color="#FF8C61" />
            <h3 style={{ fontSize: '1.08rem' }}>Hub Logistique &amp; Transporteurs (Moto Locale • Bus Plateaux • DHL / FedEx Diaspora)</h3>
          </div>
          <div className="grid-2">
            {instShipments.map((s) => (
              <div key={s.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(13,13,43,0.68)', border: '1px solid var(--nenyo-border)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="mono" style={{ color: 'var(--nenyo-emerald)', fontWeight: 700 }}><Package size={13} style={{ display: 'inline', marginRight: 5 }} />{s.trackingCode}</span>
                  <span className={`badge ${s.status === 'Livré' ? 'badge-emerald' : 'badge-orange'}`}>{s.status}</span>
                </div>
                <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>{s.carrierName} ({s.mode})</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--nenyo-text-secondary)' }}>{s.origin} → <strong>{s.destination}</strong> • {s.weightKg} kg • ETA : {s.eta}</div>
                {s.status !== 'Livré' && (
                  <button className="btn btn-ghost" style={{ alignSelf: 'flex-start', padding: '4px 10px', fontSize: '0.74rem' }} onClick={() => onAdvanceShipment(s.id)}>
                    <CheckCircle2 size={13} /> Avancer étape livraison →
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
