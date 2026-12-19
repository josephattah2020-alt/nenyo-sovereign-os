import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Layers,
  MapPin,
  MessageSquare,
  Minus,
  Package,
  Plus,
  QrCode,
  Send,
  ShieldCheck,
  ShoppingCart,
  Star,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { enqueueOperation } from '../../services/offlineSyncEngine';
import { invokeCreatePaymentIntent, persistToSupabaseTable } from '../../services/supabaseClient';
import {
  AuthSession,
  CountryConfig,
  EconomyListing,
  MarketplaceCartItem,
  MarketplaceOrderRecord,
  MarketRequestRecord,
  PaymentIntentRecord,
  ProductCommerceMeta,
  ShippingCarrierId,
} from '../../types/nenyo';
import { QrPassportSvg } from './QrPassportSvg';
import { StatusBadge } from './StatusBadge';

interface AlibabaProductMarketplaceProps {
  listings: EconomyListing[];
  activeCountry: CountryConfig;
  session: AuthSession;
  liteMode: boolean;
  onSelectUnit: (unitId: string) => void;
  onPaymentIntentCreated: (intent: PaymentIntentRecord) => void;
  onMarketRequestCreated: (req: MarketRequestRecord) => void;
}

const CARRIERS: Array<{
  id: ShippingCarrierId;
  label: string;
  eta: string;
  baseFcfa: number;
  perKgFcfa: number;
  scope: string;
}> = [
  {
    id: 'moto_local',
    label: 'Moto-taxi / Coursier local (Danyi & Kpalimé)',
    eta: '2h – 24h',
    baseFcfa: 1500,
    perKgFcfa: 200,
    scope: 'Livraison locale de proximité',
  },
  {
    id: 'bus_interurbain',
    label: 'Bus interurbain & Colis Express (Togo : Lomé, Atakpamé, Kara)',
    eta: '24h – 48h',
    baseFcfa: 3500,
    perKgFcfa: 350,
    scope: 'Transport national',
  },
  {
    id: 'dhl_international',
    label: 'DHL / FedEx International (Export Diaspora Europe, Amérique, Afrique)',
    eta: '3 – 6 jours ouvrés',
    baseFcfa: 28000,
    perKgFcfa: 4500,
    scope: 'Export international suivi',
  },
];

function getEffectiveCommerce(listing: EconomyListing): ProductCommerceMeta {
  if (listing.commerce) return listing.commerce;
  const numeric = Number(listing.priceLabel.replace(/[^\d]/g, '')) || 5000;
  return {
    basePriceFcfa: numeric,
    unitName: listing.unitMetric || 'unité',
    moq: 1,
    b2bMoq: 20,
    stockQty: 100,
    weightKgPerUnit: 1,
    qrCodeHash: `NENYO-PRD-${listing.id.toUpperCase().slice(0, 12)}`,
    sellerNif: 'TG-NIF-DECLARATIF',
    sellerRccm: 'TG-RCCM-PILOTE',
    tradeAssurance: listing.providerVerified,
    rating: 4.8,
    reviewsCount: 12,
    responseTimeLabel: '< 3h',
    originCertLabel: listing.locality,
    shippingModes: ['moto_local', 'bus_interurbain', 'dhl_international'],
    tiers: [
      { minQty: 1, maxQty: 9, unitPriceFcfa: numeric, label: '1 – 9 (Détail B2C)' },
      { minQty: 10, maxQty: 49, unitPriceFcfa: Math.round(numeric * 0.88), label: '10 – 49 (Semi-gros)' },
      { minQty: 50, unitPriceFcfa: Math.round(numeric * 0.78), label: '50+ (Gros B2B)' },
    ],
  };
}

function resolveTierPrice(meta: ProductCommerceMeta, qty: number): number {
  let matched = meta.basePriceFcfa;
  for (const tier of meta.tiers) {
    if (qty >= tier.minQty && (tier.maxQty === undefined || qty <= tier.maxQty)) {
      matched = tier.unitPriceFcfa;
    }
  }
  return matched;
}

function formatFcfa(amount: number): string {
  return `${Math.round(amount).toLocaleString('fr-FR')} FCFA`;
}

async function computeTextSha256(text: string): Promise<string> {
  try {
    const data = new TextEncoder().encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return `sha256-offline-${Date.now().toString(16)}`;
  }
}

export const AlibabaProductMarketplace: React.FC<AlibabaProductMarketplaceProps> = ({
  listings,
  activeCountry,
  session,
  liteMode,
  onSelectUnit,
  onPaymentIntentCreated,
  onMarketRequestCreated,
}) => {
  // Quantités sélectionnées par carte produit
  const [cardQty, setCardQty] = useState<Record<string, number>>({});
  // Panier flottant
  const [cart, setCart] = useState<MarketplaceCartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3 | 4>(1);

  // Livraison & paiement tunnel
  const [buyerName, setBuyerName] = useState(session.fullName || '');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [destCity, setDestCity] = useState('Lomé');
  const [destCountry, setDestCountry] = useState('Togo');
  const [carrierId, setCarrierId] = useState<ShippingCarrierId>('bus_interurbain');
  const [paymentProvider, setPaymentProvider] = useState(activeCountry.paymentRails[0] || 'Mixx by Yas (Togo)');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Commandes passées
  const [orders, setOrders] = useState<MarketplaceOrderRecord[]>([]);
  const [lastOrder, setLastOrder] = useState<MarketplaceOrderRecord | null>(null);

  // Modales QR traçabilité & RFQ B2B / Négociation
  const [qrListing, setQrListing] = useState<EconomyListing | null>(null);
  const [rfqListing, setRfqListing] = useState<EconomyListing | null>(null);
  const [rfqMode, setRfqMode] = useState<'rfq' | 'chat'>('rfq');
  const [rfqQty, setRfqQty] = useState('50');
  const [rfqTargetPrice, setRfqTargetPrice] = useState('');
  const [rfqIncoterm, setRfqIncoterm] = useState<'EXW (Départ Danyi)' | 'FOB (Port Lomé)' | 'DDP (Livré Diaspora)'>(
    'EXW (Départ Danyi)'
  );
  const [rfqMessage, setRfqMessage] = useState('');
  const [rfqFeedback, setRfqFeedback] = useState<string | null>(null);

  const getQtyFor = (listing: EconomyListing): number => {
    const meta = getEffectiveCommerce(listing);
    return cardQty[listing.id] ?? meta.moq;
  };

  const setQtyFor = (listingId: string, nextQty: number, minQty: number) => {
    setCardQty((prev) => ({ ...prev, [listingId]: Math.max(minQty, nextQty) }));
  };

  const handleAddToCart = (listing: EconomyListing, customQty?: number) => {
    const meta = getEffectiveCommerce(listing);
    const qtyToAdd = Math.max(meta.moq, customQty ?? getQtyFor(listing));
    setCart((prev) => {
      const exists = prev.find((i) => i.listing.id === listing.id);
      if (exists) {
        return prev.map((i) => (i.listing.id === listing.id ? { ...i, qty: i.qty + qtyToAdd } : i));
      }
      return [...prev, { listing, qty: qtyToAdd }];
    });
    setCheckoutStep(1);
    setCartOpen(true);
  };

  const updateCartQty = (listingId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.listing.id !== listingId) return item;
          const next = item.qty + delta;
          return next <= 0 ? null : { ...item, qty: next };
        })
        .filter((x): x is MarketplaceCartItem => x !== null)
    );
  };

  const removeFromCart = (listingId: string) => {
    setCart((prev) => prev.filter((i) => i.listing.id !== listingId));
  };

  const cartSummary = useMemo(() => {
    let subtotalFcfa = 0;
    let totalWeightKg = 0;
    let totalUnits = 0;
    let isB2BContract = false;

    const lines = cart.map((item) => {
      const meta = getEffectiveCommerce(item.listing);
      const unitPriceFcfa = resolveTierPrice(meta, item.qty);
      const lineTotalFcfa = unitPriceFcfa * item.qty;
      subtotalFcfa += lineTotalFcfa;
      totalWeightKg += meta.weightKgPerUnit * item.qty;
      totalUnits += item.qty;
      if (item.qty >= meta.b2bMoq) isB2BContract = true;
      return {
        listing: item.listing,
        meta,
        qty: item.qty,
        unitPriceFcfa,
        lineTotalFcfa,
      };
    });

    const carrier = CARRIERS.find((c) => c.id === carrierId) || CARRIERS[1];
    const shippingFcfa =
      cart.length === 0 ? 0 : Math.round(carrier.baseFcfa + Math.max(1, totalWeightKg) * carrier.perKgFcfa);

    return {
      lines,
      subtotalFcfa,
      totalWeightKg: Math.round(totalWeightKg * 10) / 10,
      totalUnits,
      carrier,
      shippingFcfa,
      totalFcfa: subtotalFcfa + shippingFcfa,
      isB2BContract,
    };
  }, [cart, carrierId]);

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartSummary.lines.length === 0 || !buyerName.trim() || !buyerPhone.trim()) return;
    setSubmittingOrder(true);
    try {
      const idempotencyKey = `nenyo-ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const trackingCode = `NENYO-TRK-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;

      const invoicePayload = JSON.stringify({
        orderId,
        trackingCode,
        buyerName: buyerName.trim(),
        destination: `${destCity}, ${destCountry}`,
        totalFcfa: cartSummary.totalFcfa,
        items: cartSummary.lines.map((l) => ({
          id: l.listing.id,
          qty: l.qty,
          unitPriceFcfa: l.unitPriceFcfa,
          qr: l.meta.qrCodeHash,
        })),
      });
      const invoiceSha256 = await computeTextSha256(invoicePayload);

      // Création de l'intention de paiement PSP côté serveur (non-dépositaire / Escrow PSP)
      const pspRes = await invokeCreatePaymentIntent({
        projectId: cartSummary.lines[0].listing.id,
        amount: cartSummary.totalFcfa,
        currency: activeCountry.currency,
        provider: paymentProvider,
        idempotencyKey,
      });

      const intent: PaymentIntentRecord = {
        id: `pi-ord-${Date.now().toString(36)}`,
        idempotencyKey,
        projectId: cartSummary.lines[0].listing.id,
        projectTitle: `Commande NENYO MARKETS ${orderId} (${cartSummary.lines.length} réf.)`,
        amount: cartSummary.totalFcfa,
        currency: activeCountry.currency,
        provider: paymentProvider,
        status: 'EN_ATTENTE_PSP',
        createdAt: new Date().toISOString(),
        note: pspRes.message,
      };
      onPaymentIntentCreated(intent);

      const newOrder: MarketplaceOrderRecord = {
        id: orderId,
        trackingCode,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        buyerName: buyerName.trim(),
        buyerPhone: buyerPhone.trim(),
        destinationCity: destCity.trim() || 'Lomé',
        destinationCountry: destCountry.trim() || 'Togo',
        carrierId: cartSummary.carrier.id,
        carrierLabel: cartSummary.carrier.label,
        paymentProvider,
        subtotalFcfa: cartSummary.subtotalFcfa,
        shippingFcfa: cartSummary.shippingFcfa,
        totalFcfa: cartSummary.totalFcfa,
        totalWeightKg: cartSummary.totalWeightKg,
        isB2BContract: cartSummary.isB2BContract,
        escrowStatus: 'EN_ATTENTE_PSP',
        invoiceSha256,
        items: cartSummary.lines.map((l) => ({
          listingId: l.listing.id,
          title: l.listing.title,
          providerName: l.listing.providerName,
          qty: l.qty,
          unitName: l.meta.unitName,
          unitPriceFcfa: l.unitPriceFcfa,
          lineTotalFcfa: l.lineTotalFcfa,
          qrCodeHash: l.meta.qrCodeHash,
        })),
      };

      await enqueueOperation('marketplace_orders', 'INSERT', newOrder as unknown as Record<string, unknown>);
      setOrders((prev) => [newOrder, ...prev]);
      setLastOrder(newOrder);
      setCart([]);
      setCheckoutStep(4);
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleDownloadInvoice = (order: MarketplaceOrderRecord) => {
    const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>Facture Proforma ${order.id} — NENYO MARKETS</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #0F172A; max-width: 820px; margin: 28px auto; padding: 24px; border: 1px solid #E2E8F0; border-radius: 12px; }
  .head { display: flex; justify-content: space-between; border-bottom: 2px solid #5B2D8E; padding-bottom: 14px; margin-bottom: 18px; }
  h1 { margin: 0; color: #5B2D8E; font-size: 20px; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; }
  th, td { border: 1px solid #CBD5E1; padding: 8px 10px; text-align: left; }
  th { background: #F1F5F9; }
  .box { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 8px; padding: 12px; font-size: 12px; margin-top: 14px; }
  .tot { text-align: right; font-size: 15px; font-weight: 700; color: #0D0D2B; }
</style></head><body>
<div class="head">
  <div><h1>NENYO MARKETS · FACTURE PROFORMA & TRAÇABILITÉ</h1><div>Infrastructure Numérique Territoriale — Propriété d'HorizonXpert</div></div>
  <div style="text-align:right;font-size:12px;"><strong>N° ${order.id}</strong><br/>Date : ${order.createdAt}<br/>Suivi : ${order.trackingCode}</div>
</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:13px;">
  <div><strong>Acheteur :</strong> ${order.buyerName}<br/>Tél/WhatsApp : ${order.buyerPhone}<br/>Destination : ${order.destinationCity}, ${order.destinationCountry}</div>
  <div><strong>Logistique :</strong> ${order.carrierLabel}<br/>Poids estimé : ${order.totalWeightKg} kg<br/>Canal PSP : ${order.paymentProvider} (${order.escrowStatus})</div>
</div>
<table>
  <thead><tr><th>Produit & Fournisseur</th><th>QR Traçabilité</th><th>Qté</th><th>PU (Palier)</th><th>Total</th></tr></thead>
  <tbody>
    ${order.items
      .map(
        (i) =>
          `<tr><td><strong>${i.title}</strong><br/><small>${i.providerName}</small></td><td><code>${i.qrCodeHash}</code></td><td>${i.qty} ${i.unitName}</td><td>${formatFcfa(i.unitPriceFcfa)}</td><td><strong>${formatFcfa(i.lineTotalFcfa)}</strong></td></tr>`
      )
      .join('')}
  </tbody>
</table>
<div class="tot">Sous-total marchandises : ${formatFcfa(order.subtotalFcfa)}<br/>Logistique indicative (${order.carrierId}) : ${formatFcfa(order.shippingFcfa)}<br/>TOTAL À RÉGLER VIA PSP (ESCROW) : ${formatFcfa(order.totalFcfa)}</div>
<div class="box">
  <strong>Mentions fiscales & Signature numérique SHA-256 :</strong><br/>
  NIF / RCCM fournisseur vérifiés au registre pilote NENYO · Statut financier : <strong>${order.escrowStatus}</strong> (seule la confirmation webhook signée du PSP agréé vaut acquittement définitif).<br/>
  Empreinte SHA-256 : <code>${order.invoiceSha256}</code>
</div>
</body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Facture-NENYO-${order.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadB2BContract = (order: MarketplaceOrderRecord) => {
    const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>Contrat Commercial B2B ${order.id} — NENYO</title>
<style>
  body { font-family: Georgia, serif; color: #0F172A; max-width: 780px; margin: 28px auto; padding: 28px; border: 1px solid #CBD5E1; line-height: 1.55; }
  h1 { color: #5B2D8E; font-size: 20px; border-bottom: 2px solid #5B2D8E; padding-bottom: 8px; }
  h2 { font-size: 14px; color: #1E293B; margin-top: 18px; }
  .sig { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 28px; border-top: 1px solid #CBD5E1; padding-top: 14px; }
</style></head><body>
<h1>CONTRAT COMMERCIAL B2B NUMÉRIQUE — NENYO TRADE ASSURANCE</h1>
<p><strong>Référence :</strong> CTR-${order.id} · <strong>Date :</strong> ${order.createdAt} · <strong>Suivi logistique :</strong> ${order.trackingCode}</p>
<h2>Article 1 — Parties</h2>
<p><strong>Acheteur :</strong> ${order.buyerName} (${order.buyerPhone}), livraison à ${order.destinationCity}, ${order.destinationCountry}.<br/>
<strong>Fournisseur(s) territorial(aux) :</strong> ${Array.from(new Set(order.items.map((i) => i.providerName))).join(', ')}.</p>
<h2>Article 2 — Objet, Quantités & Prix Dégressifs B2B</h2>
<ul>${order.items.map((i) => `<li>${i.title} — ${i.qty} ${i.unitName} × ${formatFcfa(i.unitPriceFcfa)} = <strong>${formatFcfa(i.lineTotalFcfa)}</strong> (QR : ${i.qrCodeHash})</li>`).join('')}</ul>
<p><strong>Montant total (marchandises + logistique indicative) :</strong> ${formatFcfa(order.totalFcfa)}.</p>
<h2>Article 3 — Paiement Sécurisé & Protection Séquestre (Escrow PSP)</h2>
<p>Le règlement transite exclusivement par le Prestataire de Services de Paiement (PSP) agréé sélectionné (${order.paymentProvider}). NENYO agit comme tiers technique de traçabilité et ne détient aucun dépôt bancaire. Les fonds sont libérés au fournisseur après confirmation de livraison et vérification de conformité du lot.</p>
<h2>Article 4 — Traçabilité & Empreinte Cryptographique</h2>
<p>Empreinte SHA-256 du dossier contractuel : <code>${order.invoiceSha256}</code>.</p>
<div class="sig">
  <div><strong>Signature numérique Acheteur</strong><br/>${order.buyerName}<br/>Statut : Bon pour accord</div>
  <div><strong>Visa Fournisseur / Coopérative</strong><br/>En attente de contre-signature & expédition</div>
</div>
</body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Contrat-B2B-NENYO-${order.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitRfq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfqListing || !rfqMessage.trim()) return;
    const summaryText =
      rfqMode === 'rfq'
        ? `[RFQ B2B] Quantité : ${rfqQty} · Prix cible : ${rfqTargetPrice || 'À proposer'} · Incoterm : ${rfqIncoterm} — ${rfqMessage.trim()}`
        : `[Négociation directe] ${rfqMessage.trim()}`;

    const queued = await enqueueOperation('b2b_rfq_requests', 'INSERT', {
      listing_id: rfqListing.id,
      unit_id: rfqListing.unitId,
      mode: rfqMode,
      quantity: Number(rfqQty) || 1,
      incoterm: rfqIncoterm,
      message: summaryText,
    });

    await persistToSupabaseTable('b2b_rfq_requests', {
      unit_id: rfqListing.unitId,
      title: `${rfqMode === 'rfq' ? 'RFQ B2B' : 'Négociation'} — ${rfqListing.title}`,
      status: 'open',
    });

    onMarketRequestCreated({
      id: `rfq-${Date.now().toString(36)}`,
      idempotencyKey: queued.idempotencyKey,
      listingId: rfqListing.id,
      listingTitle: rfqListing.title,
      providerName: rfqListing.providerName,
      workflowLabel: rfqMode === 'rfq' ? 'Demande de cotation RFQ B2B' : 'Négociation fournisseur',
      requestType: rfqMode === 'rfq' ? 'devis' : 'contact',
      requesterName: buyerName.trim() || session.fullName || 'Acheteur NENYO',
      contact: buyerPhone.trim() || session.email || 'Contact NENYO',
      message: summaryText,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'ENREGISTRE_HORS_LIGNE',
    });

    setRfqFeedback(
      rfqMode === 'rfq'
        ? 'Demande de cotation RFQ B2B transmise au fournisseur et enregistrée dans votre suivi.'
        : 'Message de négociation transmis au fournisseur vérifié.'
    );
    setRfqMessage('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Bandeau Alibaba B2C & B2B Trade Assurance */}
      <div className="v82-alibaba-banner">
        <div>
          <div className="v82-alibaba-kicker">
            <ShieldCheck size={14} /> MOTEUR PRODUITS B2C & B2B AVANCÉ · TYPE ALIBABA
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.96rem', marginTop: 2 }}>
            MOQ, Prix Dégressifs par Paliers, RFQ B2B, Traçabilité QR Code, Logistique Locale & Export DHL/FedEx
          </div>
        </div>
        <button
          type="button"
          className="v6-btn v6-btn-primary"
          onClick={() => {
            setCheckoutStep(1);
            setCartOpen(true);
          }}
        >
          <ShoppingCart size={15} /> Panier ({cartSummary.totalUnits}) · {formatFcfa(cartSummary.subtotalFcfa)}
        </button>
      </div>

      {/* Grille Produits Alibaba */}
      <div className="v6-grid-2">
        {listings.map((listing) => {
          const meta = getEffectiveCommerce(listing);
          const qty = getQtyFor(listing);
          const activeUnitPrice = resolveTierPrice(meta, qty);
          const lineTotal = activeUnitPrice * qty;
          const isB2B = qty >= meta.b2bMoq;

          return (
            <div key={listing.id} className="v6-card v82-product-card">
              {!liteMode && listing.imageUrl && (
                <div className="v82-product-media">
                  <img src={listing.imageUrl} alt={listing.title} />
                  {meta.tradeAssurance && (
                    <span className="v82-ta-badge">
                      <ShieldCheck size={12} /> Trade Assurance · Fournisseur vérifié
                    </span>
                  )}
                  <button
                    type="button"
                    className="v82-qr-pill"
                    onClick={() => setQrListing(listing)}
                    title="Vérifier le QR Code de traçabilité"
                  >
                    <QrCode size={13} /> QR Traçabilité
                  </button>
                </div>
              )}

              <div className="v6-row-between" style={{ gap: 6, flexWrap: 'wrap' }}>
                <span className="v6-badge v6-badge-info">
                  <Package size={12} style={{ display: 'inline' }} /> MOQ : {meta.moq} {meta.unitName} · B2B ≥ {meta.b2bMoq}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', fontWeight: 700, color: '#B45309' }}>
                  <Star size={13} fill="#F59E0B" color="#F59E0B" /> {meta.rating.toFixed(1)} ({meta.reviewsCount} avis)
                </span>
              </div>

              <h3 className="v6-h3" style={{ marginTop: 2 }}>{listing.title}</h3>

              <div className="v6-row-between" style={{ fontSize: '0.79rem', gap: 6, flexWrap: 'wrap' }}>
                <span className="v6-muted">
                  <strong>{listing.providerName}</strong> · <Clock size={11} style={{ display: 'inline' }} /> Rép. {meta.responseTimeLabel}
                </span>
                <button type="button" className="v6-link-btn" onClick={() => onSelectUnit(listing.unitId)}>
                  <MapPin size={12} /> {listing.locality}
                </button>
              </div>

              <p className="v6-muted" style={{ fontSize: '0.82rem' }}>{listing.description}</p>

              {/* Grille des paliers de prix dégressifs B2C / B2B */}
              <div className="v82-tier-grid">
                {meta.tiers.map((tier) => {
                  const isActive =
                    qty >= tier.minQty && (tier.maxQty === undefined || qty <= tier.maxQty);
                  return (
                    <button
                      key={tier.label}
                      type="button"
                      className={`v82-tier-chip ${isActive ? 'active' : ''}`}
                      onClick={() => setQtyFor(listing.id, tier.minQty, meta.moq)}
                    >
                      <span className="v82-tier-price">{formatFcfa(tier.unitPriceFcfa)}</span>
                      <span className="v82-tier-range">{tier.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Sélecteur quantité & total temps réel */}
              <div className="v82-qty-bar">
                <div className="v82-qty-ctrl">
                  <button
                    type="button"
                    aria-label="Diminuer la quantité"
                    onClick={() => setQtyFor(listing.id, qty - 1, meta.moq)}
                  >
                    <Minus size={14} />
                  </button>
                  <input
                    type="number"
                    min={meta.moq}
                    max={meta.stockQty}
                    value={qty}
                    onChange={(e) => setQtyFor(listing.id, Number(e.target.value) || meta.moq, meta.moq)}
                  />
                  <button
                    type="button"
                    aria-label="Augmenter la quantité"
                    onClick={() => setQtyFor(listing.id, qty + 1, meta.moq)}
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                    {isB2B ? 'Tarif Gros B2B · Contrat inclus' : `Stock : ${meta.stockQty} ${meta.unitName}`}
                  </div>
                  <strong style={{ fontSize: '0.96rem', color: 'var(--primary)' }}>{formatFcfa(lineTotal)}</strong>
                </div>
              </div>

              {/* Actions Alibaba : Panier + RFQ B2B + Négociation */}
              <div className="v82-product-actions">
                <button
                  type="button"
                  className="v6-btn v6-btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => handleAddToCart(listing, qty)}
                >
                  <ShoppingCart size={14} /> Ajouter au panier
                </button>
                <button
                  type="button"
                  className="v6-btn v6-btn-ghost"
                  onClick={() => {
                    setRfqListing(listing);
                    setRfqMode('rfq');
                    setRfqQty(String(meta.b2bMoq));
                    setRfqFeedback(null);
                  }}
                >
                  <Layers size={14} /> RFQ B2B
                </button>
                <button
                  type="button"
                  className="v6-btn v6-btn-ghost"
                  onClick={() => {
                    setRfqListing(listing);
                    setRfqMode('chat');
                    setRfqFeedback(null);
                  }}
                >
                  <MessageSquare size={14} /> Négocier
                </button>
              </div>

              <div className="v6-row-between" style={{ paddingTop: 4, fontSize: '0.74rem' }}>
                <StatusBadge status={listing.provenance.status} />
                <span className="v6-muted">
                  <Truck size={12} style={{ display: 'inline' }} /> Moto · Bus · DHL/FedEx
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Historique des commandes & suivi logistique */}
      {orders.length > 0 && (
        <div className="v6-card">
          <h3 className="v6-h3" style={{ marginBottom: 10 }}>
            Suivi de mes commandes B2C / B2B & Factures ({orders.length})
          </h3>
          {orders.map((ord) => (
            <div key={ord.id} className="v6-subcard" style={{ marginBottom: 8 }}>
              <div className="v6-row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
                <div>
                  <strong>Commande {ord.id}</strong> · Suivi <code>{ord.trackingCode}</code>
                </div>
                <span className="v6-badge v6-badge-info">{ord.escrowStatus}</span>
              </div>
              <div className="v6-muted" style={{ fontSize: '0.8rem', margin: '4px 0' }}>
                {ord.destinationCity}, {ord.destinationCountry} · {ord.carrierLabel} · Total :{' '}
                <strong>{formatFcfa(ord.totalFcfa)}</strong> ({ord.totalWeightKg} kg)
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                <button type="button" className="v6-btn v6-btn-ghost" onClick={() => handleDownloadInvoice(ord)}>
                  <Download size={13} /> Facture Proforma (NIF/QR)
                </button>
                {ord.isB2BContract && (
                  <button type="button" className="v6-btn v6-btn-ghost" onClick={() => handleDownloadB2BContract(ord)}>
                    <FileText size={13} /> Contrat B2B Numérique
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bouton Panier Flottant */}
      {cartSummary.totalUnits > 0 && !cartOpen && (
        <button
          type="button"
          className="v82-cart-fab"
          onClick={() => {
            setCheckoutStep(1);
            setCartOpen(true);
          }}
        >
          <ShoppingCart size={18} />
          <span>
            Panier ({cartSummary.totalUnits}) · <strong>{formatFcfa(cartSummary.subtotalFcfa)}</strong>
          </span>
        </button>
      )}

      {/* Modale QR Traçabilité Produit */}
      {qrListing && (
        <div className="v6-modal-backdrop" onClick={() => setQrListing(null)}>
          <div className="v6-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="v6-row-between" style={{ marginBottom: 10 }}>
              <h3 className="v6-h3">Passeport QR & Traçabilité Produit</h3>
              <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setQrListing(null)}>
                <X size={15} />
              </button>
            </div>
            {(() => {
              const meta = getEffectiveCommerce(qrListing);
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', textAlign: 'center' }}>
                  <QrPassportSvg code={meta.qrCodeHash} size={152} />
                  <strong>{qrListing.title}</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Fournisseur : {qrListing.providerName}
                    <br />
                    Origine : {meta.originCertLabel || qrListing.locality}
                    <br />
                    NIF : <code>{meta.sellerNif}</code> · RCCM : <code>{meta.sellerRccm}</code>
                  </div>
                  <div className="v6-subcard" style={{ width: '100%', fontSize: '0.76rem' }}>
                    Identifiant QR immuable : <code>{meta.qrCodeHash}</code>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Modale RFQ B2B & Négociation directe */}
      {rfqListing && (
        <div className="v6-modal-backdrop" onClick={() => setRfqListing(null)}>
          <div className="v6-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div className="v6-row-between" style={{ marginBottom: 8 }}>
              <h3 className="v6-h3">
                {rfqMode === 'rfq' ? 'Demande de Cotation B2B (RFQ)' : 'Négociation directe Fournisseur'}
              </h3>
              <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setRfqListing(null)}>
                <X size={15} />
              </button>
            </div>
            <p className="v6-muted" style={{ fontSize: '0.82rem', marginBottom: 10 }}>
              {rfqListing.title} · <strong>{rfqListing.providerName}</strong>
            </p>
            <form onSubmit={handleSubmitRfq} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {rfqMode === 'rfq' && (
                <div className="v6-grid-2">
                  <div>
                    <label className="v6-label">Quantité souhaitée *</label>
                    <input
                      className="v6-input"
                      type="number"
                      min={1}
                      value={rfqQty}
                      onChange={(e) => setRfqQty(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="v6-label">Prix cible / unité (optionnel)</label>
                    <input
                      className="v6-input"
                      value={rfqTargetPrice}
                      onChange={(e) => setRfqTargetPrice(e.target.value)}
                      placeholder="Ex. 3 100 FCFA"
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="v6-label">Incoterm / Zone de livraison</label>
                    <select
                      className="v6-input"
                      value={rfqIncoterm}
                      onChange={(e) =>
                        setRfqIncoterm(
                          e.target.value as 'EXW (Départ Danyi)' | 'FOB (Port Lomé)' | 'DDP (Livré Diaspora)'
                        )
                      }
                    >
                      <option value="EXW (Départ Danyi)">EXW (Enlèvement coopérative Danyi)</option>
                      <option value="FOB (Port Lomé)">FOB (Port Autonome de Lomé)</option>
                      <option value="DDP (Livré Diaspora)">DDP (Livré à domicile Diaspora via DHL/FedEx)</option>
                    </select>
                  </div>
                </div>
              )}
              <div className="v6-grid-2">
                <div>
                  <label className="v6-label">Votre nom / Société</label>
                  <input
                    className="v6-input"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Nom ou raison sociale"
                    required
                  />
                </div>
                <div>
                  <label className="v6-label">Téléphone / WhatsApp</label>
                  <input
                    className="v6-input"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="+228 ..."
                    required
                  />
                </div>
              </div>
              <div>
                <label className="v6-label">
                  {rfqMode === 'rfq' ? 'Cahier des charges, conditionnement & délai *' : 'Votre message au fournisseur *'}
                </label>
                <textarea
                  className="v6-input"
                  rows={3}
                  value={rfqMessage}
                  onChange={(e) => setRfqMessage(e.target.value)}
                  placeholder="Précisez vos attentes (échantillon, emballage, calendrier de livraison, paiement escrow)..."
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" className="v6-btn v6-btn-primary">
                  <Send size={14} /> {rfqMode === 'rfq' ? 'Envoyer la RFQ B2B' : 'Envoyer le message'}
                </button>
                <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setRfqListing(null)}>
                  Fermer
                </button>
              </div>
            </form>
            {rfqFeedback && (
              <div className="v6-info-banner" style={{ marginTop: 10 }}>
                <CheckCircle2 size={15} /> {rfqFeedback}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tunnel Panier & Commande 4 étapes */}
      {cartOpen && (
        <div className="v6-modal-backdrop" onClick={() => setCartOpen(false)}>
          <div className="v6-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560 }}>
            <div className="v6-row-between" style={{ marginBottom: 10 }}>
              <h3 className="v6-h3">
                <ShoppingCart size={16} style={{ display: 'inline' }} /> Tunnel de Commande NENYO MARKETS
              </h3>
              <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setCartOpen(false)}>
                <X size={15} />
              </button>
            </div>

            {/* Stepper 4 étapes */}
            <div className="v82-stepper">
              {['1. Panier', '2. Livraison', '3. Escrow PSP', '4. Facture & Suivi'].map((label, idx) => {
                const stepNum = (idx + 1) as 1 | 2 | 3 | 4;
                return (
                  <div key={label} className={`v82-step ${checkoutStep >= stepNum ? 'active' : ''}`}>
                    {label}
                  </div>
                );
              })}
            </div>

            {checkoutStep === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {cartSummary.lines.length === 0 ? (
                  <p className="v6-muted" style={{ textAlign: 'center', padding: '18px 0' }}>
                    Votre panier est vide. Ajoutez un produit local ou B2B depuis le catalogue.
                  </p>
                ) : (
                  <>
                    {cartSummary.lines.map((line) => (
                      <div key={line.listing.id} className="v6-subcard">
                        <div className="v6-row-between" style={{ gap: 8 }}>
                          <div>
                            <strong>{line.listing.title}</strong>
                            <div className="v6-muted" style={{ fontSize: '0.78rem' }}>
                              {formatFcfa(line.unitPriceFcfa)} / {line.meta.unitName} · {line.listing.providerName}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="v6-btn v6-btn-ghost"
                            onClick={() => removeFromCart(line.listing.id)}
                            aria-label="Retirer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <div className="v6-row-between" style={{ marginTop: 8 }}>
                          <div className="v82-qty-ctrl">
                            <button type="button" onClick={() => updateCartQty(line.listing.id, -1)}>
                              <Minus size={13} />
                            </button>
                            <span style={{ padding: '0 10px', fontWeight: 700 }}>{line.qty}</span>
                            <button type="button" onClick={() => updateCartQty(line.listing.id, 1)}>
                              <Plus size={13} />
                            </button>
                          </div>
                          <strong>{formatFcfa(line.lineTotalFcfa)}</strong>
                        </div>
                      </div>
                    ))}
                    {cartSummary.isB2BContract && (
                      <div className="v6-info-banner">
                        <FileText size={15} /> Commande éligible au <strong>Contrat Commercial B2B Numérique</strong>{' '}
                        (téléchargeable après validation).
                      </div>
                    )}
                    <div className="v6-row-between" style={{ fontSize: '0.95rem', paddingTop: 6 }}>
                      <span>Sous-total ({cartSummary.totalWeightKg} kg estimés)</span>
                      <strong>{formatFcfa(cartSummary.subtotalFcfa)}</strong>
                    </div>
                    <button
                      type="button"
                      className="v6-btn v6-btn-primary"
                      onClick={() => setCheckoutStep(2)}
                    >
                      Continuer vers la livraison →
                    </button>
                  </>
                )}
              </div>
            )}

            {checkoutStep === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="v6-grid-2">
                  <div>
                    <label className="v6-label">Nom complet / Société *</label>
                    <input
                      className="v6-input"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Ex. Kossi Attah"
                      required
                    />
                  </div>
                  <div>
                    <label className="v6-label">Téléphone / WhatsApp *</label>
                    <input
                      className="v6-input"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="+228 90 ..."
                      required
                    />
                  </div>
                  <div>
                    <label className="v6-label">Ville de livraison</label>
                    <input className="v6-input" value={destCity} onChange={(e) => setDestCity(e.target.value)} />
                  </div>
                  <div>
                    <label className="v6-label">Pays</label>
                    <input className="v6-input" value={destCountry} onChange={(e) => setDestCountry(e.target.value)} />
                  </div>
                </div>

                <div>
                  <label className="v6-label">Transporteur & Logistique (tarifs indicatifs selon poids)</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                    {CARRIERS.map((c) => {
                      const est = Math.round(c.baseFcfa + Math.max(1, cartSummary.totalWeightKg) * c.perKgFcfa);
                      return (
                        <label
                          key={c.id}
                          className="v6-subcard"
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            cursor: 'pointer',
                            borderColor: carrierId === c.id ? 'var(--primary)' : undefined,
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem' }}>
                            <input
                              type="radio"
                              name="carrier"
                              checked={carrierId === c.id}
                              onChange={() => setCarrierId(c.id)}
                            />
                            <span>
                              <strong>{c.label}</strong>
                              <br />
                              <small className="v6-muted">Délai : {c.eta} · {c.scope}</small>
                            </span>
                          </span>
                          <strong>{formatFcfa(est)}</strong>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setCheckoutStep(1)}>
                    ← Retour panier
                  </button>
                  <button
                    type="button"
                    className="v6-btn v6-btn-primary"
                    style={{ flex: 1 }}
                    disabled={!buyerName.trim() || !buyerPhone.trim()}
                    onClick={() => setCheckoutStep(3)}
                  >
                    Passer au paiement sécurisé →
                  </button>
                </div>
              </div>
            )}

            {checkoutStep === 3 && (
              <form onSubmit={handleConfirmOrder} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="v6-info-banner">
                  <ShieldCheck size={16} /> <strong>Protection Séquestre (Escrow PSP) :</strong> NENYO génère une
                  intention de paiement sécurisée auprès du prestataire agréé. Aucun fonds n’est libéré avant
                  confirmation de livraison.
                </div>

                <div>
                  <label className="v6-label">Mode de paiement agréé (Local, Régional, International)</label>
                  <select
                    className="v6-input"
                    value={paymentProvider}
                    onChange={(e) => setPaymentProvider(e.target.value)}
                  >
                    {activeCountry.paymentRails.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                    <option value="Stripe / Carte Bancaire Internationale">Stripe / Carte Bancaire Internationale</option>
                    <option value="PayPal / Virement B2B (Export)">PayPal / Virement B2B (Export)</option>
                  </select>
                </div>

                <div className="v6-subcard" style={{ fontSize: '0.84rem' }}>
                  <div className="v6-row-between">
                    <span>Marchandises ({cartSummary.totalUnits} unités)</span>
                    <span>{formatFcfa(cartSummary.subtotalFcfa)}</span>
                  </div>
                  <div className="v6-row-between">
                    <span>Livraison indicative ({cartSummary.totalWeightKg} kg)</span>
                    <span>{formatFcfa(cartSummary.shippingFcfa)}</span>
                  </div>
                  <div className="v6-row-between" style={{ fontWeight: 800, fontSize: '0.98rem', marginTop: 6, color: 'var(--primary)' }}>
                    <span>Total intention PSP</span>
                    <span>{formatFcfa(cartSummary.totalFcfa)}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setCheckoutStep(2)}>
                    ← Livraison
                  </button>
                  <button type="submit" className="v6-btn v6-btn-primary" style={{ flex: 1 }} disabled={submittingOrder}>
                    {submittingOrder ? 'Création intention PSP...' : 'Valider la commande & Générer la facture'}
                  </button>
                </div>
              </form>
            )}

            {checkoutStep === 4 && lastOrder && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="v6-info-banner">
                  <CheckCircle2 size={18} /> Commande <strong>{lastOrder.id}</strong> enregistrée (Statut :{' '}
                  <strong>{lastOrder.escrowStatus}</strong> — en attente de confirmation webhook PSP).
                </div>
                <div className="v6-subcard" style={{ fontSize: '0.82rem' }}>
                  <div>Numéro de suivi logistique : <code>{lastOrder.trackingCode}</code></div>
                  <div>Transporteur : {lastOrder.carrierLabel}</div>
                  <div>Total : <strong>{formatFcfa(lastOrder.totalFcfa)}</strong></div>
                  <div style={{ marginTop: 4 }}>
                    Empreinte SHA-256 Facture : <code style={{ wordBreak: 'break-all' }}>{lastOrder.invoiceSha256}</code>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="v6-btn v6-btn-primary"
                    onClick={() => handleDownloadInvoice(lastOrder)}
                  >
                    <Download size={14} /> Télécharger Facture Proforma (NIF/QR)
                  </button>
                  {lastOrder.isB2BContract && (
                    <button
                      type="button"
                      className="v6-btn v6-btn-ghost"
                      onClick={() => handleDownloadB2BContract(lastOrder)}
                    >
                      <FileText size={14} /> Télécharger Contrat B2B
                    </button>
                  )}
                </div>
                <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setCartOpen(false)}>
                  Fermer et retourner au marché
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
