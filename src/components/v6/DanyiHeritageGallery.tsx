import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Compass, ExternalLink } from 'lucide-react';

interface HeritageItem {
  id: string;
  title: string;
  subtitle: string;
  credit: string;
  sourceUrl: string;
  remoteUrl: string;
  fallbackImg: string;
  badge: string;
}

const DANYI_HERITAGE: HeritageItem[] = [
  {
    id: 'her-yikpa',
    title: 'Cascades de Yikpa (Danyi)',
    subtitle: 'Site naturel emblématique de la préfecture, prisé pour la randonnée et l’écotourisme.',
    credit: 'Wikimedia Commons',
    sourceUrl: 'https://fr.wikipedia.org/wiki/Cascades_de_Yikpa',
    remoteUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/Yikpa_Cascade.jpg/1280px-Yikpa_Cascade.jpg',
    fallbackImg: '/images/promo-tourism.jpg',
    badge: 'Site réel',
  },
  {
    id: 'her-dzogbegan',
    title: 'Abbaye de l’Assomption (Danyi Dzogbégan)',
    subtitle: 'Monastère bénédictin historique perché sur le plateau, connu pour son accueil et son artisanat.',
    credit: 'Congregazione Sublacense',
    sourceUrl: 'https://www.benedettinisublacensicassinesi.org/project/abbaye-de-lassomption-de-dzogbegan/?lang=fr',
    remoteUrl: 'https://www.benedettinisublacensicassinesi.org/rel_01_2017/wp-content/gallery/dzogbegan-fem/Monastero-dzogb%C3%A9gan-chiostro.jpg',
    fallbackImg: '/images/danyi-village.jpg',
    badge: 'Patrimoine',
  },
  {
    id: 'her-apeyeme',
    title: 'Plateau de Danyi-Apéyémé',
    subtitle: 'Végétation dense d’altitude, fraîcheur climatique et terres fertiles pour café et cacao.',
    credit: 'Wikimedia Commons',
    sourceUrl: 'https://fr.wikipedia.org/wiki/Danyi-Ap%C3%A9y%C3%A9m%C3%A9',
    remoteUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/bf/Danyi.jpg',
    fallbackImg: '/images/danyi-hero-plateau.jpg',
    badge: 'Territoire',
  },
  {
    id: 'her-carte-plateaux',
    title: 'Carte de la Préfecture de Danyi',
    subtitle: 'Localisation officielle de Danyi au sein de la Région des Plateaux, voisinant Kloto et Amou.',
    credit: 'Wikimedia Commons',
    sourceUrl: 'https://en.wikipedia.org/wiki/Danyi_Prefecture',
    remoteUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b7/Plateaux_prefectures.png',
    fallbackImg: '/images/region-plateaux.jpg',
    badge: 'Géographie',
  },
];

interface DanyiHeritageGalleryProps {
  territoryName: string;
}

export const DanyiHeritageGallery: React.FC<DanyiHeritageGalleryProps> = ({ territoryName }) => {
  const trackRef = useRef<HTMLDivElement | null>(null);

  const scrollTrack = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(280, Math.round(el.clientWidth * 0.72)), behavior: 'smooth' });
  };

  return (
    <section className="v231-promo-section" aria-label={`Patrimoine réel de ${territoryName}`}>
      <div className="v231-promo-head">
        <div>
          <span className="v231-promo-kicker">
            <Compass size={12} /> Photos réelles & patrimoine documentaire
          </span>
          <h2 className="v231-promo-title">Lieux authentiques — Danyi & Plateaux</h2>
        </div>
        <div className="v231-promo-nav" role="group" aria-label="Faire défiler la galerie patrimoine">
          <button type="button" className="v231-nav-btn" aria-label="Photo précédente" onClick={() => scrollTrack(-1)}>
            <ChevronLeft size={16} />
          </button>
          <button type="button" className="v231-nav-btn" aria-label="Photo suivante" onClick={() => scrollTrack(1)}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div ref={trackRef} className="v231-carousel-track">
        {DANYI_HERITAGE.map((item) => (
          <article key={item.id} className="v232-heritage-card">
            <div className="v232-heritage-media">
              <img
                src={item.remoteUrl}
                alt={item.title}
                loading="lazy"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.dataset.fallbackApplied) return;
                  target.dataset.fallbackApplied = '1';
                  target.src = item.fallbackImg;
                }}
              />
              <span className="v232-heritage-badge">{item.badge}</span>
            </div>
            <div className="v232-heritage-body">
              <h3>{item.title}</h3>
              <p>{item.subtitle}</p>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="v232-heritage-source"
              >
                Source : {item.credit} <ExternalLink size={12} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
