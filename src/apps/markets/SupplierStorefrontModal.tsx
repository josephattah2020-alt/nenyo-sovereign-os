import React from 'react';
import { CheckCircle2, MapPin, ShieldCheck, Store, X } from 'lucide-react';

export interface StorefrontOffer {
  id: string;
  title: string;
  category: string;
  priceLabel: string;
  moq: string;
  imageUrl: string;
  verified: boolean;
  territory: string;
}

interface SupplierStorefrontModalProps {
  open: boolean;
  supplierName: string;
  territory: string;
  verified: boolean;
  marketBrand: string;
  accent: string;
  offers: StorefrontOffer[];
  onClose: () => void;
  onSelectOffer: (offerId: string) => void;
  onRequestQuote: (offerId: string) => void;
}

export const SupplierStorefrontModal: React.FC<SupplierStorefrontModalProps> = ({
  open,
  supplierName,
  territory,
  verified,
  marketBrand,
  accent,
  offers,
  onClose,
  onSelectOffer,
  onRequestQuote,
}) => {
  if (!open) return null;

  return (
    <div className="v20-shop-backdrop" onClick={onClose}>
      <div className="v20-shop-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Boutique ${supplierName}`}>
        <div className="v20-shop-hero" style={{ background: `linear-gradient(130deg, #0D0D2B 0%, ${accent} 100%)` }}>
          <button type="button" className="v20-shop-close" onClick={onClose} aria-label="Fermer la boutique">
            <X size={18} />
          </button>
          <div className="v20-shop-badge">
            <Store size={12} /> BOUTIQUE OFFICIELLE · {marketBrand}
          </div>
          <h2>{supplierName}</h2>
          <div className="v20-shop-meta">
            <span><MapPin size={13} /> {territory}</span>
            {verified && (
              <span className="v20-shop-ver"><CheckCircle2 size={13} /> Fournisseur vérifié</span>
            )}
          </div>
          <div className="v20-shop-kpis">
            <div><strong>{offers.length}</strong><span>Offre{offers.length > 1 ? 's' : ''} actives</span></div>
            <div><strong>B2B / Export</strong><span>Paliers MOQ & RFQ</span></div>
            <div><strong><ShieldCheck size={14} style={{ verticalAlign: 'middle' }} /></strong><span>Profil structuré</span></div>
          </div>
        </div>

        <div className="v20-shop-body">
          <h3>Catalogue de la boutique ({offers.length})</h3>
          <div className="v20-shop-grid">
            {offers.map((o) => (
              <article key={o.id} className="v20-shop-card">
                <img src={o.imageUrl || '/images/danyi-marche.jpg'} alt={o.title} />
                <div className="v20-shop-card-body">
                  <span className="v20-shop-cat">{o.category}</span>
                  <h4>{o.title}</h4>
                  <div className="v20-shop-price">{o.priceLabel}</div>
                  <div className="v20-shop-moq">{o.moq.toLowerCase().startsWith('moq') ? o.moq : `MOQ : ${o.moq}`}</div>
                  <div className="v20-shop-actions">
                    <button type="button" className="v20-btn-ghost" onClick={() => { onSelectOffer(o.id); onClose(); }}>
                      Détails
                    </button>
                    <button type="button" className="v20-btn-cta" style={{ background: accent }} onClick={() => { onRequestQuote(o.id); onClose(); }}>
                      Devis / RFQ
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
