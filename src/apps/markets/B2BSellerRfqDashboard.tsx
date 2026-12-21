import { withDemoFallback } from '../../services/demoConfig';
import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, FileText, Package, RefreshCw, ShieldCheck, Truck, X } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { exportRowsToCsv, exportRowsToJson } from '../../services/dataExport';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { fetchFromSupabaseTable, persistToSupabaseTable } from '../../services/supabaseClient';

export type B2BQuoteStatus =
  | 'rfq_sent'
  | 'quoted'
  | 'counter_offer'
  | 'accepted'
  | 'proforma_issued'
  | 'shipped'
  | 'delivered'
  | 'disputed';

export interface VendorRfqItem {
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
  status: B2BQuoteStatus;
  sellerNote?: string;
  createdAt: string;
}

const RFQ_CACHE_KEY = 'nenyo_v29_b2b_rfqs';

const STATUS_LABELS: Record<B2BQuoteStatus, { label: string; bg: string; color: string }> = {
  rfq_sent: { label: 'RFQ reçue', bg: '#eff6ff', color: '#1d4ed8' },
  quoted: { label: 'Devis envoyé', bg: '#fef3c7', color: '#b45309' },
  counter_offer: { label: 'Contre-offre', bg: '#ffedd5', color: '#c2410c' },
  accepted: { label: 'Acceptée', bg: '#dcfce7', color: '#15803d' },
  proforma_issued: { label: 'Proforma émise', bg: '#ede9fe', color: '#5b21b6' },
  shipped: { label: 'Expédiée', bg: '#e0f2fe', color: '#0369a1' },
  delivered: { label: 'Livrée', bg: '#dcfce7', color: '#166534' },
  disputed: { label: 'Litige', bg: '#fee2e2', color: '#b91c1c' },
};

const SEED_RFQS: VendorRfqItem[] = [
  {
    id: 'seed-rfq-1',
    referenceCode: 'PRO-2026-41028',
    productId: 'agri-cafe-01',
    productTitle: 'Café Robusta des Plateaux — grade trié export',
    supplier: 'Coopérative Café-Cacao de Danyi',
    variantLabel: 'Qualité Premium triée',
    quantity: 50,
    unitPriceXof: 2450,
    subtotalHtXof: 122500,
    tvaXof: 22050,
    shippingXof: 4900,
    totalTtcXof: 149450,
    incoterm: 'FOB',
    destination: 'Lomé, Togo',
    buyerName: 'Distribution Golfe SARL',
    buyerContact: '+228 90 00 00 00',
    status: 'rfq_sent',
    createdAt: '2026-12-20',
  },
];

function fmtXof(n: number): string {
  return `${Math.round(n).toLocaleString('fr-FR')} FCFA`;
}

function mapRemoteRfq(row: Record<string, unknown>, idx: number): VendorRfqItem {
  const qty = Number(row.quantity) || 1;
  const unitPrice = Number(row.unit_price_xof) || 0;
  const ht = Number(row.subtotal_ht_xof) || qty * unitPrice;
  const tva = Number(row.tva_xof) || Math.round(ht * 0.18);
  const ship = Number(row.shipping_estimate_xof) || 0;
  const statusRaw = String(row.status || 'rfq_sent') as B2BQuoteStatus;
  return {
    id: String(row.id || `remote-rfq-${idx}`),
    referenceCode: String(row.reference_code || `PRO-REMOTE-${idx}`),
    productId: String(row.product_id || ''),
    productTitle: String(row.product_title || 'Produit B2B'),
    supplier: String(row.supplier_name || 'Fournisseur NENYO'),
    variantLabel: String(row.variant_label || 'Standard'),
    quantity: qty,
    unitPriceXof: unitPrice,
    subtotalHtXof: ht,
    tvaXof: tva,
    shippingXof: ship,
    totalTtcXof: Number(row.total_ttc_xof) || ht + tva + ship,
    incoterm: String(row.incoterm || 'FOB'),
    destination: String(row.destination_city || 'Lomé, Togo'),
    buyerName: String(row.buyer_name || 'Acheteur'),
    buyerContact: String(row.buyer_contact || '—'),
    status: STATUS_LABELS[statusRaw] ? statusRaw : 'rfq_sent',
    sellerNote: row.notes ? String(row.notes) : undefined,
    createdAt: String(row.created_at || new Date().toISOString()).slice(0, 10),
  };
}

interface B2BSellerRfqDashboardProps {
  open: boolean;
  onClose: () => void;
}

export const B2BSellerRfqDashboard: React.FC<B2BSellerRfqDashboardProps> = ({ open, onClose }) => {
  const [items, setItems] = useState<VendorRfqItem[]>(() => withDemoFallback(readLocalCache<VendorRfqItem[]>(RFQ_CACHE_KEY), SEED_RFQS));
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'live' | 'local'>('idle');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftUnitPrice, setDraftUnitPrice] = useState<string>('');
  const [draftShipping, setDraftShipping] = useState<string>('');
  const [draftNote, setDraftNote] = useState<string>('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const hydrateFromSupabase = async () => {
    setSyncState('syncing');
    const rows = await fetchFromSupabaseTable<Record<string, unknown>>(
      'b2b_rfq_quotes',
      '?order=created_at.desc&limit=50'
    );
    if (rows && rows.length > 0) {
      const mapped = rows.map(mapRemoteRfq);
      setItems(mapped);
      writeLocalCache(RFQ_CACHE_KEY, mapped);
      setSyncState('live');
    } else {
      setSyncState('local');
    }
  };

  useEffect(() => {
    if (open) {
      void hydrateFromSupabase();
    }
  }, [open]);

  if (!open) return null;

  const updateItem = (id: string, patch: Partial<VendorRfqItem>, toastMsg: string) => {
    setItems((prev) => {
      const next = prev.map((it) => (it.id === id ? { ...it, ...patch } : it));
      writeLocalCache(RFQ_CACHE_KEY, next);
      const updated = next.find((x) => x.id === id);
      if (updated) {
        const dbPayload = {
          reference_code: updated.referenceCode,
          unit_price_xof: updated.unitPriceXof,
          subtotal_ht_xof: updated.subtotalHtXof,
          tva_xof: updated.tvaXof,
          shipping_estimate_xof: updated.shippingXof,
          total_ttc_xof: updated.totalTtcXof,
          notes: updated.sellerNote || '',
          status: updated.status,
        };
        void persistToSupabaseTable(
          'b2b_rfq_quotes',
          dbPayload,
          'PATCH',
          `?reference_code=eq.${encodeURIComponent(updated.referenceCode)}`
        ).then((res) => {
          if (!res.ok) {
            void enqueueOfflineMutation('b2b_rfq_quotes', 'UPDATE', dbPayload);
            setSyncState('local');
          } else {
            setSyncState('live');
          }
        });
      }
      return next;
    });
    setFeedback(toastMsg);
    setEditingId(null);
  };

  const startEdit = (it: VendorRfqItem) => {
    setEditingId(it.id);
    setDraftUnitPrice(String(it.unitPriceXof));
    setDraftShipping(String(it.shippingXof));
    setDraftNote(it.sellerNote || '');
  };

  const submitQuote = (it: VendorRfqItem, targetStatus: B2BQuoteStatus) => {
    const up = Math.max(1, Number(draftUnitPrice) || it.unitPriceXof);
    const ship = Math.max(0, Number(draftShipping) || it.shippingXof);
    const ht = up * it.quantity;
    const tva = Math.round(ht * 0.18);
    const ttc = ht + tva + ship;
    updateItem(
      it.id,
      {
        unitPriceXof: up,
        subtotalHtXof: ht,
        tvaXof: tva,
        shippingXof: ship,
        totalTtcXof: ttc,
        sellerNote: draftNote.trim(),
        status: targetStatus,
      },
      `${it.referenceCode} mis à jour : ${STATUS_LABELS[targetStatus].label} (${fmtXof(ttc)}).`
    );
  };

  const exportRows = () =>
    items.map((it) => ({
      reference_code: it.referenceCode,
      product_title: it.productTitle,
      supplier: it.supplier,
      buyer_name: it.buyerName,
      buyer_contact: it.buyerContact,
      quantity: it.quantity,
      unit_price_xof: it.unitPriceXof,
      subtotal_ht_xof: it.subtotalHtXof,
      tva_xof: it.tvaXof,
      shipping_xof: it.shippingXof,
      total_ttc_xof: it.totalTtcXof,
      incoterm: it.incoterm,
      destination: it.destination,
      status: it.status,
      seller_note: it.sellerNote || '',
      created_at: it.createdAt,
    }));

  return (
    <div className="v273-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="v273-modal"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 740, width: '96%', maxHeight: '90vh', overflowY: 'auto', padding: 18 }}
      >
        <div className="v273-modal-head">
          <div>
            <span className="v12-tag-purple">
              Espace Vendeur B2B · {syncState === 'live' ? 'Supabase LIVE' : syncState === 'syncing' ? 'Synchronisation…' : 'Cache local / Offline'}
            </span>
            <h3 style={{ marginTop: 4 }}>Devis, Contre-offres &amp; Commandes ({items.length})</h3>
          </div>
          <button type="button" className="v273-modal-close" onClick={onClose} aria-label="Fermer">
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          <button type="button" className="v273-action-btn" onClick={() => void hydrateFromSupabase()}>
            <RefreshCw size={13} /> Actualiser Supabase
          </button>
          <button type="button" className="v273-action-btn" onClick={() => exportRowsToCsv(exportRows(), 'nenyo_b2b_rfq_audit')}>
            <Download size={13} /> Export CSV
          </button>
          <button type="button" className="v273-action-btn" onClick={() => exportRowsToJson(exportRows(), 'nenyo_b2b_rfq_audit')}>
            <Download size={13} /> Export JSON
          </button>
        </div>

        {feedback && (
          <div style={{ padding: '8px 12px', borderRadius: 10, background: '#f0fdf4', border: '1px solid #86efac', color: '#166534', fontSize: '0.8rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={14} /> {feedback}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((it) => {
            const st = STATUS_LABELS[it.status] || STATUS_LABELS.rfq_sent;
            const isEditing = editingId === it.id;
            return (
              <div key={it.id} style={{ padding: 12, borderRadius: 12, border: '1px solid #e5e7eb', background: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
                  <div>
                    <strong style={{ fontSize: '0.88rem', color: '#1e1b4b' }}>{it.referenceCode} — {it.productTitle}</strong>
                    <div style={{ fontSize: '0.74rem', color: '#6b7280', marginTop: 2 }}>
                      Acheteur : <strong>{it.buyerName}</strong> ({it.buyerContact}) · {it.quantity} × {it.variantLabel} · {it.incoterm} → {it.destination}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '3px 9px', borderRadius: 99, background: st.bg, color: st.color }}>
                    {st.label}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginTop: 8, paddingTop: 8, borderTop: '1px dashed #e5e7eb', fontSize: '0.78rem' }}>
                  <span>Unit. : <strong>{fmtXof(it.unitPriceXof)}</strong> · Fret : {fmtXof(it.shippingXof)}</span>
                  <strong style={{ color: '#ea580c' }}>Total TTC : {fmtXof(it.totalTtcXof)}</strong>
                </div>

                {it.sellerNote && (
                  <div style={{ marginTop: 6, fontSize: '0.74rem', color: '#4b5563', background: '#f8fafc', padding: '6px 8px', borderRadius: 8 }}>
                    Note vendeur : {it.sellerNote}
                  </div>
                )}

                {isEditing ? (
                  <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: '#f8f7fc', border: '1px solid #ddd6fe', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <label style={{ fontSize: '0.72rem' }}>
                        Prix unitaire (FCFA)
                        <input type="number" min={1} value={draftUnitPrice} onChange={(e) => setDraftUnitPrice(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', marginTop: 2 }} />
                      </label>
                      <label style={{ fontSize: '0.72rem' }}>
                        Frais de livraison (FCFA)
                        <input type="number" min={0} value={draftShipping} onChange={(e) => setDraftShipping(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', marginTop: 2 }} />
                      </label>
                    </div>
                    <input type="text" placeholder="Conditions / délai / validité du devis..." value={draftNote} onChange={(e) => setDraftNote(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.78rem' }} />
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button type="button" className="v273-action-btn primary" onClick={() => submitQuote(it, 'quoted')}>Envoyer le devis</button>
                      <button type="button" className="v273-action-btn" onClick={() => submitQuote(it, 'counter_offer')}>Contre-offre</button>
                      <button type="button" className="v273-action-btn" onClick={() => setEditingId(null)}>Annuler</button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                    <button type="button" className="v273-action-btn" onClick={() => startEdit(it)}>
                      <FileText size={13} /> Répondre / Contre-offre
                    </button>
                    <button type="button" className="v273-action-btn" onClick={() => updateItem(it.id, { status: 'accepted' }, `${it.referenceCode} acceptée.`)}>
                      <ShieldCheck size={13} /> Accepter
                    </button>
                    <button type="button" className="v273-action-btn" onClick={() => updateItem(it.id, { status: 'shipped' }, `${it.referenceCode} marquée expédiée.`)}>
                      <Truck size={13} /> Expédier
                    </button>
                    <button type="button" className="v273-action-btn" onClick={() => updateItem(it.id, { status: 'delivered' }, `${it.referenceCode} marquée livrée.`)}>
                      <Package size={13} /> Livrée
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
