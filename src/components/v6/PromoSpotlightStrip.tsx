import React, { useRef } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

export interface PromoSlide {
  id: string;
  badge: string;
  badgeTone: 'featured' | 'sponsored' | 'eco' | 'export';
  title: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  targetMarketId?: string;
}

interface PromoSpotlightStripProps {
  territoryName?: string;
  sectionTitle?: string;
  onSelectTarget?: (marketId: string) => void;
}

const DEFAULT_SLIDES: PromoSlide[] = [
  {
    id: 'slide-danyi-market',
    badge: 'À la une · Terroir',
    badgeTone: 'featured',
    title: 'Grand Marché des Plateaux & Coopératives',
    subtitle: 'Café lavé, cacao fermenté, gari fin et tissus artisanaux directement depuis les producteurs locaux.',
    ctaLabel: 'Explorer Agri',
    image: '/images/danyi-marche.jpg',
    targetMarketId: 'agri',
  },
  {
    id: 'slide-equipment-b2b',
    badge: 'Sponsorisé · Pro',
    badgeTone: 'sponsored',
    title: 'Équipez votre unité agro-industrielle',
    subtitle: 'Lignes inox de transformation et kits de pompage solaire avec devis proforma NIF/RCCM.',
    ctaLabel: 'Voir Equipment',
    image: '/images/promo-equipment.jpg',
    targetMarketId: 'equipment',
  },
  {
    id: 'slide-danyi-village',
    badge: 'Vitrine territoriale',
    badgeTone: 'featured',
    title: 'Découvrez les hauts plateaux de Danyi',
    subtitle: 'Un écosystème vivant qui relie les 55 villages, la diaspora, les projets et les opportunités locales.',
    ctaLabel: 'Voir Projets',
    image: '/images/danyi-village.jpg',
    targetMarketId: 'opportunities',
  },
  {
    id: 'slide-agri-export',
    badge: 'Export Grade A',
    badgeTone: 'export',
    title: 'Lots certifiés prêts pour l’export',
    subtitle: 'Contrats d’achat traçables et groupage logistique vers le Port Autonome de Lomé.',
    ctaLabel: 'Ouvrir Products',
    image: '/images/promo-agri.jpg',
    targetMarketId: 'products',
  },
  {
    id: 'slide-tourism-falls',
    badge: 'Écotourisme',
    badgeTone: 'eco',
    title: 'Cascades, écolodges & circuits guidés',
    subtitle: 'Réservez vos séjours nature et immersions culturelles avec des guides agréés des Plateaux.',
    ctaLabel: 'Découvrir Tourism',
    image: '/images/promo-tourism.jpg',
    targetMarketId: 'tourism',
  },
];

export const PromoSpotlightStrip: React.FC<PromoSpotlightStripProps> = ({
  territoryName,
  sectionTitle,
  onSelectTarget,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);

  const scrollTrack = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(290, Math.round(el.clientWidth * 0.72)), behavior: 'smooth' });
  };

  return (
    <section className="v231-promo-section" aria-label="Sélection et campagnes à la une">
      <div className="v231-promo-head">
        <div>
          <span className="v231-promo-kicker">
            <Sparkles size={12} /> {territoryName ? `À la une · ${territoryName}` : 'Sélection & campagnes'}
          </span>
          <h2 className="v231-promo-title">
            {sectionTitle || 'Vitrines vivantes, offres phares & découvertes'}
          </h2>
        </div>
        <div className="v231-promo-nav" role="group" aria-label="Faire défiler les blocs">
          <button
            type="button"
            className="v231-nav-btn"
            aria-label="Bloc précédent"
            onClick={() => scrollTrack(-1)}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            className="v231-nav-btn"
            aria-label="Bloc suivant"
            onClick={() => scrollTrack(1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div ref={trackRef} className="v231-carousel-track">
        {DEFAULT_SLIDES.map((slide) => (
          <article key={slide.id} className="v231-promo-card">
            <img
              src={slide.image}
              alt={slide.title}
              className="v231-promo-img"
              loading="lazy"
            />
            <div className="v231-promo-scrim" />
            <div className="v231-promo-body">
              <span className={`v231-promo-badge tone-${slide.badgeTone}`}>{slide.badge}</span>
              <h3>{slide.title}</h3>
              <p>{slide.subtitle}</p>
              <button
                type="button"
                className="v231-promo-cta"
                onClick={() => {
                  if (onSelectTarget && slide.targetMarketId) {
                    onSelectTarget(slide.targetMarketId);
                  } else if (slide.targetMarketId) {
                    window.history.pushState({}, '', `/markets/${slide.targetMarketId}`);
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }
                }}
              >
                {slide.ctaLabel} <ArrowRight size={14} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
