import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  Layers,
  MapPin,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { persistToSupabaseTable } from '../../services/supabaseClient';

export interface B2BModalItem {
  id: string;
  marketId: string;
  category: string;
  title: string;
  supplier: string;
  supplierYears: number;
  responseRate: string;
  rating: number;
  reviewsCount: number;
  territory: string;
  priceLabel: string;
  priceNumeric: number;
  moq: string;
  leadTime: string;
  spec: string;
  imageUrl: string;
  verified: boolean;
}

interface PriceTier {
  label: string;
  minQty: number;
  maxQty: number | null;
  discountPct: number;
  leadDays: number;
}

interface SkuVariant {
  sku: string;
  label: string;
  packaging: string;
  stock: number;
  priceDelta: number;
}

export interface B2BRfqRecord {
  id: string;
  referenceCode: string;
  productId: string;
  productTitle: string;
  supplier: string;
  variantLabel: string;
  quantity: number;
  unitPriceXof: number;
  subtotalHtXof: number;
  tvaXof: number;
  shippingXof: number;
  totalTtcXof: number;
  incoterm: string;
  destination: string;
  buyerName: string;
  buyerContact: string;
  status: 'rfq_sent' | 'proforma_issued';
  createdAt: string;
}

interface B2BProductDetailModalProps {
  open: boolean;
  item: B2BModalItem | null;
  resolvedImageUrl: string;
  subdomain: string;
  trustScore: number;
  onClose: () => void;
  onAddToCart: (qty: number, unitPriceXof: number, variantLabel: string) => void;
  onOpenChat: (supplier: string) => void;
}

const RFQ_CACHE_KEY = 'nenyo_v29_b2b_rfqs';

function fmtXof(n: number): string {
  return `${Math.round(n).toLocaleString('fr-FR')} FCFA`;
}

function parseMoqNumber(moq: string): number {
  const m = String(moq || '').match(/\d+/);
  return m ? Math.max(1, Number(m[0])) : 1;
}

function buildPriceTiers(baseQty: number): PriceTier[] {
  const t1 = Math.max(1, baseQty);
  const t2 = t1 * 5;
  const t3 = t1 * 20;
  const t4 = t1 * 50;
  return [
    { label: `${t1} – ${t2 - 1}`, minQty: t1, maxQty: t2 - 1, discountPct: 0, leadDays: 7 },
    { label: `${t2} – ${t3 - 1}`, minQty: t2, maxQty: t3 - 1, discountPct: 6, leadDays: 10 },
    { label: `${t3} – ${t4 - 1}`, minQty: t3, maxQty: t4 - 1, discountPct: 12, leadDays: 14 },
    { label: `${t4}+`, minQty: t4, maxQty: null, discountPct: 18, leadDays: 21 },
  ];
}

function buildVariants(item: B2BModalItem): SkuVariant[] {
  const baseCode = item.id.slice(0, 6).toUpperCase();
  return [
    { sku: `NNY-${baseCode}-STD`, label: 'Standard export', packaging: 'Lot standard scellé', stock: 240, priceDelta: 0 },
    { sku: `NNY-${baseCode}-PRO`, label: 'Qualité Premium triée', packaging: 'Emballage renforcé + certificat', stock: 120, priceDelta: Math.round(item.priceNumeric * 0.12) },
    { sku: `NNY-${baseCode}-BLK`, label: 'Vrac palette / gros volume', packaging: 'Conditionnement industriel', stock: 500, priceDelta: -Math.round(item.priceNumeric * 0.05) },
  ];
}

export const B2BProductDetailModal: React.FC<B2BProductDetailModalProps> = ({
  open,
  item,
  resolvedImageUrl,
  subdomain,
  trustScore,
  onClose,
  onAddToCart,
  onOpenChat,
}) => {
  const [activeTab, setActiveTab] = useState<'pricing' | 'specs' | 'kyc' | 'escrow'>('pricing');
  const [qty, setQty] = useState<number>(1);
  const [variantIdx, setVariantIdx] = useState<number>(0);
  const [incoterm, setIncoterm] = useState<'EXW' | 'FOB' | 'CIF' | 'DDP'>('FOB');
  const [destination, setDestination] = useState<string>('Lomé, Togo');
  const [buyerName, setBuyerName] = useState<string>('');
  const [buyerContact, setBuyerContact] = useState<string>('');
  const [includeTva, setIncludeTva] = useState<boolean>(true);
  const [lastRfq, setLastRfq] = useState<B2BRfqRecord | null>(null);
  const [rfqHistory, setRfqHistory] = useState<B2BRfqRecord[]>(() => {
    return readLocalCache<B2BRfqRecord[]>(RFQ_CACHE_KEY) || [];
  });

  const basePrice = item ? Math.max(1000, Number(item.priceNumeric) || 10000) : 10000;
  const minMoq = item ? parseMoqNumber(item.moq) : 1;

  const tiers = useMemo(() => buildPriceTiers(minMoq), [minMoq]);
  const variants = useMemo(() => (item ? buildVariants(item) : []), [item]);

  if (!open || !item) return null;

  const effectiveQty = Math.max(minMoq, qty);
  const activeTier =
    tiers.find((t) => effectiveQty >= t.minQty && (t.maxQty === null || effectiveQty <= t.maxQty)) || tiers[0];
  const activeVariant = variants[variantIdx] || variants[0];

  const unitPriceXof = Math.max(100, Math.round(basePrice * (1 - activeTier.discountPct / 100) + activeVariant.priceDelta));
  const subtotalHtXof = unitPriceXof * effectiveQty;
  const tvaXof = includeTva ? Math.round(subtotalHtXof * 0.18) : 0;
  const shippingRate = incoterm === 'EXW' ? 0 : incoterm === 'FOB' ? 0.04 : incoterm === 'CIF' ? 0.08 : 0.11;
  const shippingXof = Math.round(subtotalHtXof * shippingRate);
  const totalTtcXof = subtotalHtXof + tvaXof + shippingXof;

  const escrowSteps = [
    { step: 1, label: 'Acompte sécurisé à la commande', pct: 30, amount: Math.round(totalTtcXof * 0.3), trigger: 'Validation de la proforma' },
    { step: 2, label: 'Expédition & bordereau vérifié', pct: 40, amount: Math.round(totalTtcXof * 0.4), trigger: 'Preuve de chargement / transporteur' },
    { step: 3, label: 'Réception conforme & déblocage final', pct: 30, amount: totalTtcXof - Math.round(totalTtcXof * 0.3) - Math.round(totalTtcXof * 0.4), trigger: 'Confirmation acheteur (ou délai litige)' },
  ];

  const kycFactors = [
    { label: 'Identité & KYC légal (RCCM/NIF)', score: item.verified ? 92 : 48 },
    { label: 'Taux d’exécution & délais', score: item.verified ? 88 : 65 },
    { label: 'Réactivité fournisseur', score: Math.min(98, parseInt(item.responseRate, 10) || 82) },
    { label: 'Faible taux de litiges', score: item.verified ? 95 : 75 },
    { label: 'Ancienneté sur le réseau', score: Math.min(100, 45 + item.supplierYears * 10) },
  ];

  const handleSubmitRfq = (e: React.FormEvent, status: 'rfq_sent' | 'proforma_issued') => {
    e.preventDefault();
    const ref = `PRO-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
    const record: B2BRfqRecord = {
      id: `rfq-${Date.now()}`,
      referenceCode: ref,
      productId: item.id,
      productTitle: item.title,
      supplier: item.supplier,
      variantLabel: activeVariant.label,
      quantity: effectiveQty,
      unitPriceXof,
      subtotalHtXof,
      tvaXof,
      shippingXof,
      totalTtcXof,
      incoterm,
      destination: destination.trim() || 'Lomé, Togo',
      buyerName: buyerName.trim() || 'Acheteur NENYO',
      buyerContact: buyerContact.trim() || 'Non précisé',
      status,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const next = [record, ...rfqHistory].slice(0, 30);
    setRfqHistory(next);
    setLastRfq(record);
    writeLocalCache(RFQ_CACHE_KEY, next);
    void persistToSupabaseTable('b2b_rfq_quotes', {
      reference_code: record.referenceCode,
      market_id: item.marketId,
      product_ref: item.id,
      product_title: item.title,
      supplier_name: item.supplier,
      buyer_name: record.buyerName,
      buyer_contact: record.buyerContact,
      variant_label: record.variantLabel,
      quantity: record.quantity,
      unit_price_xof: record.unitPriceXof,
      subtotal_ht_xof: record.subtotalHtXof,
      tva_xof: record.tvaXof,
      shipping_estimate_xof: record.shippingXof,
      total_ttc_xof: record.totalTtcXof,
      incoterm: record.incoterm,
      destination_city: record.destination,
      status: record.status,
    });
  };

  return (
    <div className="v273-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="v273-modal"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 680, width: '96%', maxHeight: '90vh', overflowY: 'auto', padding: 0 }}
      >
        {/* EN-TÊTE PRODUIT STYLE ALIBABA */}
        <div style={{ position: 'relative', background: '#16112d', color: '#fff', padding: '14px 16px' }}>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            style={{
              position: 'absolute', right: 12, top: 12, background: 'rgba(255,255,255,0.16)',
              color: '#fff', border: 0, borderRadius: 99, width: 32, height: 32, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <X size={16} />
          </button>
          <div style={{ fontSize: '0.7rem', letterSpacing: '0.06em', opacity: 0.85, textTransform: 'uppercase' }}>
            {subdomain} · {item.category} · {activeVariant.sku}
          </div>
          <h3 style={{ margin: '4px 36px 4px 0', fontSize: '1.05rem', lineHeight: 1.3 }}>{item.title}</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: '0.75rem', opacity: 0.92 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={12} /> {item.territory}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Star size={12} color="#fbbf24" fill="#fbbf24" /> {item.rating.toFixed(1)} ({item.reviewsCount})
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <ShieldCheck size={12} color="#4ade80" /> Trust Score {trustScore}/100
            </span>
          </div>
        </div>

        {/* IMAGE + APERÇU PRIX */}
        <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: 12, padding: '14px 16px', background: '#f8f7fc', borderBottom: '1px solid #e9e4f5' }}>
          <img
            src={resolvedImageUrl}
            alt={item.title}
            style={{ width: 110, height: 110, objectFit: 'cover', borderRadius: 10, border: '1px solid #e5e0f0' }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 6 }}>
            <div>
              <div style={{ fontSize: '0.72rem', color: '#6b6580' }}>Prix unitaire actif (palier {activeTier.label})</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ea580c' }}>{fmtXof(unitPriceXof)}</div>
              <div style={{ fontSize: '0.72rem', color: '#4b5563' }}>
                Fournisseur : <strong>{item.supplier}</strong> {item.verified ? '· Vérifié' : '· En attente KYC'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.68rem', padding: '2px 8px', borderRadius: 99, background: '#ede9fe', color: '#4c1d95', fontWeight: 600 }}>
                MOQ : {minMoq}
              </span>
              <span style={{ fontSize: '0.68rem', padding: '2px 8px', borderRadius: 99, background: '#dcfce7', color: '#166534', fontWeight: 600 }}>
                Délai : {activeTier.leadDays} j
              </span>
              <span style={{ fontSize: '0.68rem', padding: '2px 8px', borderRadius: 99, background: '#ffedd5', color: '#9a3412', fontWeight: 600 }}>
                Incoterm : {incoterm}
              </span>
            </div>
          </div>
        </div>

        {/* ONGLETS MÉTIER */}
        <div style={{ display: 'flex', gap: 6, padding: '10px 16px', overflowX: 'auto', borderBottom: '1px solid #ede9fe' }}>
          {[
            { id: 'pricing', label: 'Prix & Paliers', icon: ShoppingBag },
            { id: 'specs', label: 'Fiche technique', icon: Layers },
            { id: 'kyc', label: 'Fournisseur & KYC', icon: ShieldCheck },
            { id: 'escrow', label: 'Escrow & Jalons', icon: FileText },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as typeof activeTab)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap',
                  padding: '6px 12px', borderRadius: 99, fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer',
                  border: active ? '1px solid #ea580c' : '1px solid #ddd6fe',
                  background: active ? '#ea580c' : '#fff',
                  color: active ? '#fff' : '#312e81',
                }}
              >
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </div>

        <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {activeTab === 'pricing' && (
            <>
              {/* TABLEAU PALIERS MOQ */}
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1e1b4b', marginBottom: 6 }}>
                  Grille dégressive par quantité (modèle de simulation B2B)
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
                  {tiers.map((t) => {
                    const isActive = t.minQty === activeTier.minQty;
                    const tierPrice = Math.max(100, Math.round(basePrice * (1 - t.discountPct / 100) + activeVariant.priceDelta));
                    return (
                      <button
                        key={t.label}
                        type="button"
                        onClick={() => setQty(t.minQty)}
                        style={{
                          padding: '8px 6px', borderRadius: 10, cursor: 'pointer', textAlign: 'center',
                          border: isActive ? '2px solid #ea580c' : '1px solid #e5e7eb',
                          background: isActive ? '#fff7ed' : '#fff',
                        }}
                      >
                        <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>{t.label}</div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: isActive ? '#ea580c' : '#111827', marginTop: 2 }}>
                          {Math.round(tierPrice).toLocaleString('fr-FR')}
                        </div>
                        <div style={{ fontSize: '0.62rem', color: '#16a34a' }}>
                          {t.discountPct > 0 ? `-${t.discountPct} %` : 'Base'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SÉLECTEUR DE VARIANTE SKU */}
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1e1b4b', marginBottom: 6 }}>
                  Variante / Conditionnement (SKU)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {variants.map((v, i) => (
                    <button
                      key={v.sku}
                      type="button"
                      onClick={() => setVariantIdx(i)}
                      style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8,
                        padding: '8px 10px', borderRadius: 10, cursor: 'pointer', textAlign: 'left',
                        border: i === variantIdx ? '2px solid #4c1d95' : '1px solid #e5e7eb',
                        background: i === variantIdx ? '#f5f3ff' : '#fff',
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '0.8rem', display: 'block', color: '#1e1b4b' }}>{v.label}</strong>
                        <span style={{ fontSize: '0.69rem', color: '#6b7280' }}>{v.packaging} · Stock indicatif : {v.stock}</span>
                      </div>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: v.priceDelta > 0 ? '#b45309' : v.priceDelta < 0 ? '#15803d' : '#4b5563' }}>
                        {v.priceDelta === 0 ? 'Inclus' : v.priceDelta > 0 ? `+${fmtXof(v.priceDelta)}` : fmtXof(v.priceDelta)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* CALCULATEUR INSTANTANÉ HT / TVA / LIVRAISON / TTC */}
              <div style={{ padding: 12, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                  <label style={{ fontSize: '0.74rem', color: '#334155' }}>
                    Quantité (min. {minMoq})
                    <input
                      type="number"
                      min={minMoq}
                      value={effectiveQty}
                      onChange={(e) => setQty(Math.max(minMoq, Number(e.target.value) || minMoq))}
                      style={{ width: '100%', marginTop: 4, padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                    />
                  </label>
                  <label style={{ fontSize: '0.74rem', color: '#334155' }}>
                    Incoterm &amp; estimation fret
                    <select
                      value={incoterm}
                      onChange={(e) => setIncoterm(e.target.value as typeof incoterm)}
                      style={{ width: '100%', marginTop: 4, padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                    >
                      <option value="EXW">EXW — Départ usine (0 %)</option>
                      <option value="FOB">FOB — Port / Hub (+4 %)</option>
                      <option value="CIF">CIF — Fret + assurance (+8 %)</option>
                      <option value="DDP">DDP — Rendu destination (+11 %)</option>
                    </select>
                  </label>
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', color: '#334155', marginBottom: 8 }}>
                  <input type="checkbox" checked={includeTva} onChange={(e) => setIncludeTva(e.target.checked)} />
                  Inclure TVA Togo (18 %)
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem', borderTop: '1px dashed #cbd5e1', paddingTop: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Sous-total HT ({effectiveQty} × {fmtXof(unitPriceXof)})</span><strong>{fmtXof(subtotalHtXof)}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>TVA (18 %)</span><span>{fmtXof(tvaXof)}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Estimation logistique ({incoterm})</span><span>{fmtXof(shippingXof)}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', fontWeight: 800, color: '#ea580c', marginTop: 4 }}>
                    <span>Total estimatif TTC</span><span>{fmtXof(totalTtcXof)}</span>
                  </div>
                </div>
              </div>

              {/* FORMULAIRE RFQ / PROFORMA */}
              <form onSubmit={(e) => handleSubmitRfq(e, 'proforma_issued')} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <input
                    type="text"
                    required
                    placeholder="Nom / Entreprise *"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: '0.82rem' }}
                  />
                  <input
                    type="text"
                    required
                    placeholder="Téléphone / WhatsApp / Email *"
                    value={buyerContact}
                    onChange={(e) => setBuyerContact(e.target.value)}
                    style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: '0.82rem' }}
                  />
                </div>
                <input
                  type="text"
                  placeholder="Ville de livraison (ex : Lomé, Kara, Abidjan...)"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: '0.82rem' }}
                />
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="v273-action-btn"
                    onClick={() => { onAddToCart(effectiveQty, unitPriceXof, activeVariant.label); }}
                  >
                    <ShoppingBag size={14} /> + Panier ({effectiveQty})
                  </button>
                  <button
                    type="button"
                    className="v273-action-btn"
                    onClick={() => onOpenChat(item.supplier)}
                  >
                    Négocier (Chat)
                  </button>
                  <button
                    type="submit"
                    className="v273-action-btn primary"
                    style={{ background: '#ea580c', borderColor: '#ea580c', flex: 1, justifyContent: 'center' }}
                  >
                    <FileText size={14} /> Générer Proforma / RFQ
                  </button>
                </div>
              </form>

              {lastRfq && (
                <div style={{ padding: 12, borderRadius: 10, background: '#f0fdf4', border: '1px solid #86efac', fontSize: '0.8rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong style={{ color: '#166534', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <CheckCircle2 size={15} /> Proforma {lastRfq.referenceCode} enregistrée
                    </strong>
                    <button type="button" className="v273-action-btn" onClick={() => window.print()}>
                      <Printer size={13} /> Imprimer / PDF
                    </button>
                  </div>
                  <div style={{ color: '#15803d', marginTop: 4 }}>
                    {lastRfq.quantity} × {lastRfq.variantLabel} · Total {fmtXof(lastRfq.totalTtcXof)} ({lastRfq.incoterm} → {lastRfq.destination}).
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'specs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.82rem' }}>
              <div style={{ padding: 10, borderRadius: 10, background: '#f8f7fc', border: '1px solid #e9e4f5' }}>
                <strong>Spécification produit :</strong>
                <p style={{ margin: '4px 0 0', color: '#374151' }}>{item.spec}</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div style={{ padding: 10, borderRadius: 10, border: '1px solid #e5e7eb' }}>
                  <span style={{ color: '#6b7280', fontSize: '0.72rem' }}>Origine</span>
                  <strong style={{ display: 'block' }}>{item.territory}</strong>
                </div>
                <div style={{ padding: 10, borderRadius: 10, border: '1px solid #e5e7eb' }}>
                  <span style={{ color: '#6b7280', fontSize: '0.72rem' }}>Délai annoncé</span>
                  <strong style={{ display: 'block' }}>{item.leadTime}</strong>
                </div>
                <div style={{ padding: 10, borderRadius: 10, border: '1px solid #e5e7eb' }}>
                  <span style={{ color: '#6b7280', fontSize: '0.72rem' }}>MOQ</span>
                  <strong style={{ display: 'block' }}>{item.moq}</strong>
                </div>
                <div style={{ padding: 10, borderRadius: 10, border: '1px solid #e5e7eb' }}>
                  <span style={{ color: '#6b7280', fontSize: '0.72rem' }}>Plateforme autonome</span>
                  <strong style={{ display: 'block' }}>{subdomain}</strong>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'kyc' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 10, background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
                <div>
                  <strong style={{ fontSize: '0.9rem', color: '#312e81' }}>{item.supplier}</strong>
                  <div style={{ fontSize: '0.74rem', color: '#5b21b6' }}>
                    {item.verified ? 'Statut KYC vérifié' : 'Dossier KYC en attente de contrôle'} · {item.supplierYears} an(s) d’activité
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#4c1d95' }}>{trustScore}/100</div>
                  <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>Trust Score</div>
                </div>
              </div>
              {kycFactors.map((f) => (
                <div key={f.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', marginBottom: 3 }}>
                    <span>{f.label}</span>
                    <strong>{f.score}/100</strong>
                  </div>
                  <div style={{ height: 7, borderRadius: 99, background: '#e5e7eb', overflow: 'hidden' }}>
                    <div style={{ width: `${f.score}%`, height: '100%', background: f.score >= 80 ? '#16a34a' : '#ea580c', borderRadius: 99 }} />
                  </div>
                </div>
              ))}
              <p style={{ fontSize: '0.72rem', color: '#6b7280', margin: 0 }}>
                Modèle 5 facteurs aligné sur le cahier des charges InfoCentroid. Les pièces RCCM/NIF et notes définitives seront confirmées côté serveur dès activation des dossiers KYC réels.
              </p>
            </div>
          )}

          {activeTab === 'escrow' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: '0.78rem', color: '#334155', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Truck size={15} color="#ea580c" />
                <strong>Échéancier Escrow par jalons sur {fmtXof(totalTtcXof)} TTC</strong>
              </div>
              {escrowSteps.map((s) => (
                <div key={s.step} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff' }}>
                  <div>
                    <strong style={{ fontSize: '0.82rem', color: '#1e1b4b' }}>Jalon {s.step} — {s.label} ({s.pct} %)</strong>
                    <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>Déclencheur : {s.trigger}</div>
                  </div>
                  <strong style={{ fontSize: '0.82rem', color: '#ea580c', whiteSpace: 'nowrap' }}>{fmtXof(s.amount)}</strong>
                </div>
              ))}
              <div style={{ padding: 10, borderRadius: 10, background: '#fffbeb', border: '1px solid #fde68a', fontSize: '0.72rem', color: '#92400e' }}>
                <strong>Transparence :</strong> aucun fonds réel n’est bloqué ni débité tant qu’un opérateur PSP / Escrow agréé n’est pas connecté en production.
              </div>
            </div>
          )}

          {rfqHistory.length > 0 && (
            <div style={{ borderTop: '1px solid #ede9fe', paddingTop: 10 }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#4c1d95', marginBottom: 6 }}>
                Mes demandes &amp; proformas récentes ({rfqHistory.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 120, overflowY: 'auto' }}>
                {rfqHistory.slice(0, 4).map((r) => (
                  <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', padding: '5px 8px', background: '#f8f7fc', borderRadius: 8 }}>
                    <span><strong>{r.referenceCode}</strong> · {r.productTitle}</span>
                    <span style={{ color: '#ea580c', fontWeight: 700 }}>{fmtXof(r.totalTtcXof)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
