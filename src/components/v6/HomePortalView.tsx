import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Building2,
  Compass,
  FolderKanban,
  Globe2,
  HeartHandshake,
  Home,
  Landmark,
  Layers,
  MapPin,
  Search,
  ShoppingBag,
  Sparkles,
  Users,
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

  const eightPillars = useMemo(
    () => [
      {
        code: 'TERRITORIES',
        title: lang === 'en' ? 'Territories & Portals' : 'Territoires & Portails',
        desc:
          lang === 'en'
            ? 'Countries, regions, prefectures, municipalities, cantons & villages'
            : 'Pays, régions, préfectures, communes, cantons & villages',
        icon: Compass,
        accent: '#0F2544',
        onClick: () => onNavigate('territories'),
      },
      {
        code: 'PEOPLE & FAMILIES',
        title: lang === 'en' ? 'People & Families' : 'Familles & Diaspora',
        desc:
          lang === 'en'
            ? 'Sovereign identity, private genealogy, associations & diaspora'
            : 'Identité, généalogie privée, associations & diaspora',
        icon: Users,
        accent: '#145A46',
        onClick: () => onNavigate('account'),
      },
      {
        code: 'ECONOMY',
        title: lang === 'en' ? '12 Marketplaces' : '12 Marketplaces',
        desc:
          lang === 'en'
            ? 'Agri, B2B/RFQ, services, jobs, real estate, tourism & logistics'
            : 'Agri, B2B/RFQ, services, emplois, foncier, tourisme & logistique',
        icon: ShoppingBag,
        accent: '#9A5B13',
        onClick: () => onNavigate('economy'),
      },
      {
        code: 'DEVELOPMENT',
        title: lang === 'en' ? 'Projects & Impact' : 'Projets & Impact',
        desc:
          lang === 'en'
            ? 'Documented projects, milestones & geolocated field proof'
            : 'Projets bancables, jalons & preuves terrain géolocalisées',
        icon: FolderKanban,
        accent: '#145A46',
        onClick: () => onNavigate('projects'),
      },
      {
        code: 'CIVIC',
        title: lang === 'en' ? 'Civic & Governance' : 'Civique & Services',
        desc:
          lang === 'en'
            ? 'Citizen desk, participatory budgets & institutional workflows'
            : 'Participation, institutions, guichets & réclamations locales',
        icon: Landmark,
        accent: '#0F2544',
        onClick: () => onNavigate('governance'),
      },
      {
        code: 'KNOWLEDGE',
        title: lang === 'en' ? 'Knowledge & Heritage' : 'Savoirs & Patrimoine',
        desc:
          lang === 'en'
            ? 'Local training, RadioReporter, cantonal archives & open data'
            : 'Formations, médias locaux, patrimoine cantonal & données',
        icon: BookOpen,
        accent: '#7C4A15',
        onClick: () => onNavigate('territories'),
      },
      {
        code: 'INFRASTRUCTURE',
        title: lang === 'en' ? 'Infrastructure & GIS' : 'Infrastructures & SIG',
        desc:
          lang === 'en'
            ? 'Schools, boreholes, roads, clinics & QR asset passports'
            : 'Écoles, forages, routes, centres de santé & passeports QR',
        icon: Wrench,
        accent: '#1E4A7A',
        onClick: () => onNavigate('territories'),
      },
      {
        code: 'LIVING',
        title: lang === 'en' ? 'Daily Local Life' : 'Vie Locale & Services',
        desc:
          lang === 'en'
            ? 'Everyday services, mobility, events & verified local providers'
            : 'Vie quotidienne, mobilité, événements & artisans vérifiés',
        icon: Home,
        accent: '#145A46',
        onClick: () => onNavigate('economy'),
      },
    ],
    [lang, onNavigate]
  );

  return (
    <div className="v10-home-stack">
      {/* 1. HERO ÉDITORIAL CHALEUREUX & SOUVERAIN */}
      <section className="v10-hero">
        {!liteMode && (
          <img
            src="/images/danyi-hero-plateau.jpg"
            alt="Plateau de Danyi, Togo"
            className="v10-hero-bg"
          />
        )}
        <div className="v10-hero-overlay" />
        <div className="v10-hero-content">
          <span className="v10-hero-kicker">
            <Sparkles size={13} /> {copy.heroBadge}
          </span>
          <h1 className="v10-hero-title">{copy.heroTitle}</h1>
          <p className="v10-hero-subtitle">{copy.heroSubtitle}</p>

          {/* Barre de recherche unifiée */}
          <div className="v10-search-box">
            <Search size={18} className="v10-search-icon" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchPlaceholder}
              className="v10-search-input"
            />
            {hasSearch && (
              <button
                type="button"
                className="v10-search-clear"
                onClick={() => onSearchChange('')}
              >
                {copy.clearLabel}
              </button>
            )}
          </div>

          {/* Résultats instantanés de recherche */}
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

          {/* Actions principales sobres */}
          <div className="v10-hero-actions">
            <button
              type="button"
              className="v10-btn-gold"
              onClick={() => onSelectUnit(activeUnit.id)}
            >
              {copy.exploreBtn} · {activeUnit.name} <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="v10-btn-glass"
              onClick={() => onNavigate('economy')}
            >
              <ShoppingBag size={16} /> {copy.allMarkets}
            </button>
            <button
              type="button"
              className="v10-btn-glass"
              onClick={() => onNavigate('governance')}
            >
              <BarChart3 size={16} /> {copy.navObservatory}
            </button>
          </div>

          {/* Bandeau de chiffres vérifiés */}
          <div className="v10-hero-metrics">
            <div className="v10-metric-item">
              <strong>{units.length}</strong>
              <span>{lang === 'en' ? 'Active portals' : 'Portails actifs'}</span>
            </div>
            <div className="v10-metric-item">
              <strong>{danyiCount}</strong>
              <span>{lang === 'en' ? 'Danyi pilot units' : 'Entités Danyi'}</span>
            </div>
            <div className="v10-metric-item">
              <strong>12</strong>
              <span>{lang === 'en' ? 'Marketplaces' : 'Marketplaces'}</span>
            </div>
            <div className="v10-metric-item">
              <strong>{INFRASTRUCTURE_ASSETS.length + projects.length}</strong>
              <span>{lang === 'en' ? 'Tracked assets' : 'Actifs & Projets'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LES 8 PILIERS DE L'ÉCOSYSTÈME NENYO */}
      <section className="v10-section">
        <div className="v10-section-head">
          <span className="v10-kicker">{copy.ecosystemKicker}</span>
          <h2 className="v10-section-title">{copy.ecosystemTitle}</h2>
          <p className="v10-section-sub">{copy.ecosystemSubtitle}</p>
        </div>

        <div className="v10-pillars-grid">
          {eightPillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <button
                key={pillar.code}
                type="button"
                className="v10-pillar-card"
                onClick={pillar.onClick}
              >
                <div className="v10-pillar-top">
                  <span
                    className="v10-pillar-icon"
                    style={{ background: `${pillar.accent}14`, color: pillar.accent }}
                  >
                    <Icon size={20} />
                  </span>
                  <span className="v10-pillar-code">{pillar.code}</span>
                </div>
                <h3 className="v10-pillar-title">{pillar.title}</h3>
                <p className="v10-pillar-desc">{pillar.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. ARCHITECTURE FÉDÉRÉE INTERACTIVE (4 NIVEAUX) */}
      <section className="v10-section v10-federation-box">
        <div className="v10-section-head">
          <span className="v10-kicker">{copy.federationKicker}</span>
          <h2 className="v10-section-title">{copy.federationTitle}</h2>
          <p className="v10-section-sub">{copy.federationSubtitle}</p>
        </div>

        <div className="v10-fed-pyramid">
          <button
            type="button"
            className="v10-fed-tier v10-fed-continental"
            onClick={() => onSelectUnit('af-continental')}
          >
            <Globe2 size={20} />
            <div>
              <strong>NENYO CONTINENTAL</strong>
              <span>
                {lang === 'en'
                  ? 'Pan-African network, AfCFTA corridors & cross-border services'
                  : 'Réseau panafricain, ZLECAf et services transcontinentaux'}
              </span>
            </div>
            <ArrowRight size={16} />
          </button>

          <div className="v10-fed-connector">↕</div>

          <div className="v10-fed-row-2">
            <button
              type="button"
              className="v10-fed-card"
              onClick={() => onSelectUnit('af-west')}
            >
              <strong>NENYO WEST AFRICA</strong>
              <span>{lang === 'en' ? 'ECOWAS / WAEMU cooperation' : 'Coopération CEDEAO / UEMOA'}</span>
            </button>
            <button
              type="button"
              className="v10-fed-card"
              onClick={() => onOpenTerritoryPicker()}
            >
              <strong>{lang === 'en' ? 'OTHER REGIONS' : 'AUTRES RÉGIONS'}</strong>
              <span>
                {lang === 'en'
                  ? 'Central, East, Southern & North Africa'
                  : 'Afrique centrale, orientale, australe & nord'}
              </span>
            </button>
          </div>

          <div className="v10-fed-connector">↕</div>

          <div className="v10-fed-row-4">
            {COUNTRIES_CONFIG.slice(0, 4).map((c) => (
              <button
                key={c.iso2}
                type="button"
                className="v10-fed-country"
                onClick={() => onSelectUnit(c.pilotUnitId)}
              >
                <span className="v10-fed-flag">{c.flag}</span>
                <strong>NENYO {c.name.toUpperCase()}</strong>
                <span>{c.pilotName}</span>
              </button>
            ))}
          </div>

          <div className="v10-fed-connector">↕</div>

          <div className="v10-fed-bottom">
            <div className="v10-fed-bottom-head">
              <Layers size={18} />
              <strong>{lang === 'en' ? 'AUTONOMOUS TERRITORIAL PORTALS' : 'PORTAILS TERRITORIAUX AUTONOMES'}</strong>
            </div>
            <p>
              Districts · Régions · Préfectures · Communes · Cantons · Villes · Villages
            </p>
            <div className="v10-fed-quick-links">
              <button type="button" onClick={() => onSelectUnit('tg-danyi')}>
                Préfecture de Danyi
              </button>
              <button type="button" onClick={() => onSelectUnit('tg-dagl')}>
                DAGL Grand Lomé (13 communes)
              </button>
              <button type="button" onClick={() => onSelectUnit('tg-danyi-wetrope')}>
                Village de Danyi-Wétropé
              </button>
              <button type="button" onClick={() => onOpenTerritoryPicker()}>
                {lang === 'en' ? 'Full directory' : 'Annuaire complet'} →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. VITRINES DES PORTAILS TERRITORIAUX */}
      <section className="v10-section">
        <div className="v10-section-head">
          <span className="v10-kicker">{copy.territoriesKicker}</span>
          <h2 className="v10-section-title">{copy.territoriesTitle}</h2>
          <p className="v10-section-sub">{copy.territoriesSubtitle}</p>
        </div>

        <div className="v10-filter-strip" role="tablist">
          {[
            { id: 'pilots', label: lang === 'en' ? 'Pilots (Danyi & DAGL)' : 'Pilotes (Danyi & DAGL)' },
            { id: 'regions', label: lang === 'en' ? 'Togo & 5 Regions' : 'Togo & 5 Régions' },
            { id: 'prefectures', label: lang === 'en' ? 'Prefectures & DAGL' : 'Préfectures & DAGL' },
            { id: 'communes', label: lang === 'en' ? 'Municipalities (15)' : 'Communes (15)' },
            { id: 'cantons', label: lang === 'en' ? 'Cantons (6)' : 'Cantons (6)' },
            { id: 'localities', label: lang === 'en' ? 'Towns & Villages (57)' : 'Villes & Villages (57)' },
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
            <article
              key={u.id}
              className="v10-territory-card"
              onClick={() => onSelectUnit(u.id)}
            >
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

      {/* 5. PROJETS TERRITORIAUX DOCUMENTÉS (NIVEAU INVESTISSEUR) */}
      <section className="v10-section">
        <div className="v10-section-head">
          <span className="v10-kicker">{copy.pilotProjectsKicker}</span>
          <h2 className="v10-section-title">{copy.pilotProjectsTitle}</h2>
          <p className="v10-section-sub">{copy.pilotProjectsSubtitle}</p>
        </div>

        <div className="v10-cards-grid">
          {projects.slice(0, 3).map((proj) => (
            <article key={proj.id} className="v10-project-card">
              {!liteMode && proj.imageUrl && (
                <div className="v10-project-media">
                  <img src={proj.imageUrl} alt={proj.title} loading="lazy" />
                  <span className="v10-project-sector">{proj.sector}</span>
                  <span className="v10-project-status">{copy.pilotActiveBadge}</span>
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
                    <strong>
                      {proj.targetAmount.toLocaleString('fr-FR')} {proj.currency}
                    </strong>
                  </div>
                  <div>
                    <span>{copy.mobilizedVerified}</span>
                    <strong>
                      {proj.mobilizedAmount.toLocaleString('fr-FR')} {proj.currency}
                    </strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="v10-btn-outline"
                  onClick={() => onNavigate('projects')}
                >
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
