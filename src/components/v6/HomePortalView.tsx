import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  Compass,
  FolderKanban,
  Globe2,
  HeartHandshake,
  Layers,
  MapPin,
  Search,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import { COUNTRIES_CONFIG, INFRASTRUCTURE_ASSETS } from '../../data/nenyoCanonicalData';
import { AppLang, getLangCopy } from '../../services/i18n';
import { AdministrativeUnit, AppSection, EconomyListing, ProjectRecord } from '../../types/nenyo';

interface Props {
  lang: AppLang;
  units: AdministrativeUnit[];
  activeUnit: AdministrativeUnit;
  liteMode: boolean;
  searchQuery: string;
  projects: ProjectRecord[];
  listings: EconomyListing[];
  onSearchChange: (q: string) => void;
  onNavigate: (section: AppSection, subTab?: string) => void;
  onSelectUnit: (unitId: string) => void;
  onOpenTerritoryPicker: () => void;
}

type ShowcaseGroup = 'pilots' | 'regions' | 'prefectures' | 'communes' | 'cantons' | 'localities';

function getUnitCoverImage(unit: AdministrativeUnit): string {
  if (unit.id === 'tg-danyi' || unit.id.startsWith('tg-danyi-')) {
    if (unit.levelCode === 'village') return '/images/danyi-village.jpg';
    if (unit.levelCode === 'city') return '/images/danyi-marche.jpg';
    return '/images/danyi-hero-plateau.jpg';
  }
  if (unit.id === 'tg-dagl' || unit.id.startsWith('tg-golfe') || unit.id.startsWith('tg-agoe') || unit.id === 'tg-lome') {
    return '/images/region-maritime.jpg';
  }
  if (unit.id === 'tg-kara') return '/images/region-kara.jpg';
  if (unit.id === 'tg-plateaux') return '/images/region-plateaux.jpg';
  return '/images/danyi-hero-plateau.jpg';
}

export const HomePortalView: React.FC<Props> = ({
  lang,
  units,
  activeUnit,
  liteMode,
  searchQuery,
  projects,
  listings,
  onSearchChange,
  onNavigate,
  onSelectUnit,
  onOpenTerritoryPicker,
}) => {
  const copy = getLangCopy(lang);
  const isFr = lang === 'fr';
  const [showcaseGroup, setShowcaseGroup] = useState<ShowcaseGroup>('pilots');

  const danyiCount = useMemo(
    () => units.filter((u) => u.id === 'tg-danyi' || u.id.startsWith('tg-danyi-')).length,
    [units]
  );

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { units: [] as AdministrativeUnit[], projects: [] as ProjectRecord[], listings: [] as EconomyListing[] };
    return {
      units: units
        .filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            (u.chefLieu && u.chefLieu.toLowerCase().includes(q)) ||
            u.levelLabel.toLowerCase().includes(q)
        )
        .slice(0, 6),
      projects: projects
        .filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.locality.toLowerCase().includes(q) ||
            p.sector.toLowerCase().includes(q)
        )
        .slice(0, 3),
      listings: listings
        .filter(
          (l) =>
            l.title.toLowerCase().includes(q) ||
            l.locality.toLowerCase().includes(q) ||
            l.providerName.toLowerCase().includes(q)
        )
        .slice(0, 3),
    };
  }, [searchQuery, units, projects, listings]);

  const hasSearch = searchQuery.trim().length > 0;
  const totalHits =
    searchMatches.units.length + searchMatches.projects.length + searchMatches.listings.length;

  const showcaseUnits = useMemo(() => {
    switch (showcaseGroup) {
      case 'pilots':
        return units.filter((u) =>
          ['tg-danyi', 'tg-dagl', 'tg-danyi-1', 'tg-danyi-2', 'tg-danyi-ville-apeyeme', 'tg-danyi-wetrope'].includes(u.id)
        );
      case 'regions':
        return units.filter((u) => ['tg-togo', 'tg-plateaux', 'tg-maritime', 'tg-centrale', 'tg-kara', 'tg-savanes'].includes(u.id));
      case 'prefectures':
        return units.filter((u) => u.levelCode === 'prefecture' || u.levelCode === 'district');
      case 'communes':
        return units.filter((u) => u.levelCode === 'commune').slice(0, 12);
      case 'cantons':
        return units.filter((u) => u.levelCode === 'canton');
      case 'localities':
        return units.filter((u) => u.levelCode === 'city' || u.levelCode === 'village').slice(0, 12);
      default:
        return units.slice(0, 6);
    }
  }, [showcaseGroup, units]);

  const exploreCards = useMemo(
    () => [
      {
        letter: 'P',
        bg: '#F3EEFA',
        fg: '#5B2D8E',
        title: isFr ? 'Produits & 12 Marchés' : 'Products & 12 Markets',
        sub: isFr ? 'Agri, B2B/RFQ, équipements et boutiques locales' : 'Agri, B2B/RFQ, equipment & local shops',
        icon: ShoppingBag,
        onClick: () => onNavigate('economy'),
      },
      {
        letter: 'S',
        bg: '#FFF0E8',
        fg: '#FF6B35',
        title: isFr ? 'Services & Artisans' : 'Services & Providers',
        sub: isFr ? 'Prestataires vérifiés, foncier, location & tourisme' : 'Verified experts, real estate, rent & tourism',
        icon: Wrench,
        onClick: () => onNavigate('economy'),
      },
      {
        letter: 'E',
        bg: '#E6F6F1',
        fg: '#00966E',
        title: isFr ? 'Emploi & Projets' : 'Jobs & Projects',
        sub: isFr ? 'Offres locales, appels d’offres & projets vérifiés' : 'Local careers, tenders & verified impact projects',
        icon: Briefcase,
        onClick: () => onNavigate('projects'),
      },
      {
        letter: 'T',
        bg: '#F2ECFD',
        fg: '#8E2DE2',
        title: isFr ? 'Territoires & DAGL' : 'Territories & DAGL',
        sub: isFr ? 'Danyi (55 villages), DAGL (13 communes) & 5 régions' : 'Danyi (55 villages), DAGL (13 cities) & 5 regions',
        icon: Compass,
        onClick: () => onNavigate('territories'),
      },
    ],
    [isFr, onNavigate]
  );

  return (
    <div className="v11-stack">
      {/* 1. HERO BLEU NUIT #0D0D2B — MASTER DESIGN BLUEPRINT V4.0 (PAGE 4) */}
      <section className="v11-hero">
        <div className="v11-hero-grid">
          <div className="v11-hero-copy">
            <span className="v11-hero-pill">{copy.heroBadge}</span>
            <h1 className="v11-hero-title">
              {isFr ? 'L’Afrique connectée, territoire par territoire.' : copy.heroTitle}
            </h1>
            <p className="v11-hero-sub">
              {isFr
                ? 'Découvrez les opportunités, les services, les 12 marketplaces et les acteurs vérifiés près de vous — du village au continent.'
                : copy.heroSubtitle}
            </p>

            <div className="v11-search">
              <Search size={17} className="v11-search-ico" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
              />
              {hasSearch && (
                <button type="button" className="v11-search-clear" onClick={() => onSearchChange('')}>
                  {copy.clearLabel}
                </button>
              )}
            </div>

            {hasSearch && (
              <div className="v10-search-dropdown">
                {totalHits === 0 ? (
                  <div className="v10-search-empty">{copy.noResultsTitle}</div>
                ) : (
                  <>
                    {searchMatches.units.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        className="v10-search-hit"
                        onClick={() => {
                          onSearchChange('');
                          onSelectUnit(u.id);
                        }}
                      >
                        <MapPin size={15} />
                        <div>
                          <strong>{u.name}</strong>
                          <span>
                            {u.levelLabel} · {u.countryIso2}
                          </span>
                        </div>
                        <ArrowRight size={14} />
                      </button>
                    ))}
                    {searchMatches.projects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="v10-search-hit"
                        onClick={() => {
                          onSearchChange('');
                          onNavigate('projects');
                        }}
                      >
                        <FolderKanban size={15} />
                        <div>
                          <strong>{p.title}</strong>
                          <span>
                            {p.locality} · {p.sector}
                          </span>
                        </div>
                        <ArrowRight size={14} />
                      </button>
                    ))}
                    {searchMatches.listings.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        className="v10-search-hit"
                        onClick={() => {
                          onSearchChange('');
                          onNavigate('economy');
                        }}
                      >
                        <ShoppingBag size={15} />
                        <div>
                          <strong>{l.title}</strong>
                          <span>
                            {l.locality} · {l.priceLabel}
                          </span>
                        </div>
                        <ArrowRight size={14} />
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}

            <div className="v11-hero-cta-row">
              <button
                type="button"
                className="v11-btn-action"
                onClick={() => onSelectUnit(activeUnit.id)}
              >
                {isFr ? `Explorer ${activeUnit.name}` : `${copy.exploreBtn} · ${activeUnit.name}`}{' '}
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="v11-btn-dark-ghost"
                onClick={() => onNavigate('governance')}
              >
                <BarChart3 size={15} /> NENYO Control
              </button>
            </div>
          </div>

          {/* Illustration réseau officielle Blueprint V4.0 (4 nœuds vivants) */}
          <div className="v11-hero-visual" aria-hidden="true">
            <svg viewBox="0 0 280 200" className="v11-network-svg">
              <line x1="78" y1="92" x2="178" y2="50" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
              <line x1="78" y1="92" x2="220" y2="122" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
              <line x1="78" y1="92" x2="146" y2="152" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
              <line x1="178" y1="50" x2="220" y2="122" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" strokeDasharray="4 4" />
              <circle cx="78" cy="92" r="42" fill="#8E2DE2" className="v11-node-pulse" />
              <circle cx="178" cy="50" r="24" fill="#FF6B35" />
              <circle cx="220" cy="122" r="30" fill="#00966E" />
              <circle cx="146" cy="152" r="16" fill="#FFFFFF" />
            </svg>
            <div className="v11-hero-stats-pill">
              <span><strong>{units.length}</strong> {isFr ? 'portails' : 'portals'}</span>
              <span>•</span>
              <span><strong>{danyiCount}</strong> Danyi</span>
              <span>•</span>
              <span><strong>12</strong> {isFr ? 'marchés' : 'markets'}</span>
              <span>•</span>
              <span><strong>{INFRASTRUCTURE_ASSETS.length + projects.length}</strong> {isFr ? 'actifs' : 'assets'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EXPLORER NENYO — 4 CARTES SIGNATURE BLUEPRINT V4.0 */}
      <section className="v11-section">
        <div className="v11-section-head">
          <h2 className="v11-h2">{isFr ? 'Explorer NENYO' : 'Explore NENYO'}</h2>
          <button type="button" className="v11-link-primary" onClick={() => onNavigate('economy')}>
            {copy.allMarkets} <ArrowRight size={14} />
          </button>
        </div>

        <div className="v11-explore-grid">
          {exploreCards.map((card) => (
            <button
              key={card.letter}
              type="button"
              className="v11-explore-card"
              onClick={card.onClick}
            >
              <span className="v11-letter-badge" style={{ background: card.bg, color: card.fg }}>
                {card.letter}
              </span>
              <h3>{card.title}</h3>
              <p>{card.sub}</p>
            </button>
          ))}
        </div>
      </section>

      {/* 3. PORTAILS TERRITORIAUX OFFICIELS (DANYI, DAGL, 5 RÉGIONS) */}
      <section className="v11-section">
        <div className="v11-section-head">
          <div>
            <span className="v11-kicker">{copy.territoriesKicker}</span>
            <h2 className="v11-h2">{copy.territoriesTitle}</h2>
          </div>
          <button type="button" className="v11-link-primary" onClick={onOpenTerritoryPicker}>
            {isFr ? 'Annuaire complet' : 'Full directory'} <ArrowRight size={14} />
          </button>
        </div>

        <div className="v10-filter-strip" role="tablist">
          {[
            { id: 'pilots', label: isFr ? 'Pilotes (Danyi & DAGL)' : 'Pilots (Danyi & DAGL)' },
            { id: 'regions', label: isFr ? 'Togo & 5 Régions' : 'Togo & 5 Regions' },
            { id: 'prefectures', label: isFr ? 'Préfectures & DAGL' : 'Prefectures & DAGL' },
            { id: 'communes', label: isFr ? 'Communes (15)' : 'Municipalities (15)' },
            { id: 'cantons', label: isFr ? 'Cantons (6)' : 'Cantons (6)' },
            { id: 'localities', label: isFr ? 'Villes & Villages (57)' : 'Towns & Villages (57)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={showcaseGroup === tab.id}
              className={`v10-filter-pill ${showcaseGroup === tab.id ? 'active' : ''}`}
              onClick={() => setShowcaseGroup(tab.id as ShowcaseGroup)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="v10-cards-grid">
          {showcaseUnits.map((u) => (
            <article key={u.id} className="v10-territory-card" onClick={() => onSelectUnit(u.id)}>
              {!liteMode && (
                <div className="v10-territory-media">
                  <img src={getUnitCoverImage(u)} alt={u.name} loading="lazy" />
                  <span className="v10-media-badge">{u.levelLabel}</span>
                </div>
              )}
              <div className="v10-territory-body">
                <h3>{u.name}</h3>
                {u.chefLieu && (
                  <p className="v10-territory-meta">
                    <Building2 size={13} /> Chef-lieu : {u.chefLieu}
                  </p>
                )}
                <p className="v10-territory-summary">{u.summary}</p>
                <div className="v10-territory-foot">
                  <span className="v10-territory-slug">/site/{u.slug}</span>
                  <span className="v10-link-arrow">
                    {copy.visitPortal} <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. ARCHITECTURE FÉDÉRÉE (CONTINENT → SOUS-RÉGION → PAYS → TERRITOIRES) */}
      <section className="v11-card-box">
        <div className="v11-section-head" style={{ marginBottom: 12 }}>
          <div>
            <span className="v11-kicker">{copy.federationKicker}</span>
            <h2 className="v11-h2">{copy.federationTitle}</h2>
          </div>
        </div>

        <div className="v10-fed-pyramid">
          <button type="button" className="v11-fed-top" onClick={() => onSelectUnit('af-continental')}>
            <Globe2 size={20} />
            <div>
              <strong>NENYO CONTINENTAL</strong>
              <span>{isFr ? 'Réseau panafricain, ZLECAf et données agrégées' : 'Pan-African network, AfCFTA & aggregated data'}</span>
            </div>
            <ArrowRight size={16} />
          </button>

          <div className="v10-fed-connector">↕</div>

          <div className="v10-fed-row-2">
            <button type="button" className="v10-fed-card" onClick={() => onSelectUnit('af-west')}>
              <strong>NENYO WEST AFRICA</strong>
              <span>{isFr ? 'Corridors CEDEAO / UEMOA' : 'ECOWAS / WAEMU corridors'}</span>
            </button>
            <button type="button" className="v10-fed-card" onClick={onOpenTerritoryPicker}>
              <strong>{isFr ? 'AUTRES RÉGIONS' : 'OTHER REGIONS'}</strong>
              <span>{isFr ? 'Afrique centrale, est, australe & nord' : 'Central, East, Southern & North Africa'}</span>
            </button>
          </div>

          <div className="v10-fed-connector">↕</div>

          <div className="v10-fed-row-4">
            {COUNTRIES_CONFIG.slice(0, 4).map((c) => (
              <button key={c.iso2} type="button" className="v10-fed-country" onClick={() => onSelectUnit(c.pilotUnitId)}>
                <span className="v10-fed-flag">{c.flag}</span>
                <strong>NENYO {c.name.toUpperCase()}</strong>
                <span>{c.pilotName}</span>
              </button>
            ))}
          </div>

          <div className="v10-fed-connector">↕</div>

          <div className="v10-fed-bottom">
            <div className="v10-fed-bottom-head">
              <Layers size={16} />
              <strong>{isFr ? 'PORTAILS TERRITORIAUX AUTONOMES' : 'AUTONOMOUS TERRITORIAL PORTALS'}</strong>
            </div>
            <div className="v10-fed-quick-links" style={{ marginTop: 8 }}>
              <button type="button" onClick={() => onSelectUnit('tg-danyi')}>Préfecture de Danyi</button>
              <button type="button" onClick={() => onSelectUnit('tg-dagl')}>DAGL Grand Lomé (13 communes)</button>
              <button type="button" onClick={() => onSelectUnit('tg-danyi-wetrope')}>Village de Danyi-Wétropé</button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PROJETS DOCUMENTÉS & PREUVES TERRAIN */}
      <section className="v11-section">
        <div className="v11-section-head">
          <div>
            <span className="v11-kicker">{copy.pilotProjectsKicker}</span>
            <h2 className="v11-h2">{copy.pilotProjectsTitle}</h2>
          </div>
          <button type="button" className="v11-link-primary" onClick={() => onNavigate('projects')}>
            {copy.projectsBtn} <ArrowRight size={14} />
          </button>
        </div>

        <div className="v10-cards-grid">
          {projects.slice(0, 3).map((proj) => (
            <article key={proj.id} className="v10-project-card">
              {!liteMode && proj.imageUrl && (
                <div className="v10-project-media">
                  <img src={proj.imageUrl} alt={proj.title} loading="lazy" />
                  <span className="v10-project-sector">{proj.sector}</span>
                  <span className="v10-project-status">{copy.pilotActiveBadge} ✓</span>
                </div>
              )}
              <div className="v10-project-body">
                <span className="v10-project-loc">
                  <MapPin size={13} /> {proj.locality}
                </span>
                <h3>{proj.title}</h3>
                <p>{proj.summary}</p>
                <div className="v10-project-kpis">
                  <div>
                    <span>{copy.budgetTarget}</span>
                    <strong>{proj.targetAmount.toLocaleString('fr-FR')} {proj.currency}</strong>
                  </div>
                  <div>
                    <span>{copy.mobilizedVerified}</span>
                    <strong>{proj.mobilizedAmount.toLocaleString('fr-FR')} {proj.currency}</strong>
                  </div>
                </div>
                <button type="button" className="v10-btn-outline" onClick={() => onNavigate('projects')}>
                  <HeartHandshake size={15} /> {copy.viewProjectProofs} <ArrowRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
