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
  MapPin,
  Search,
  ShoppingBag,
  Users,
  Wrench,
} from 'lucide-react';
import {
  ADMINISTRATIVE_UNITS,
  COUNTRIES_CONFIG,
  INFRASTRUCTURE_ASSETS,
  PUBLIC_SERVICES_CATALOG,
} from '../../data/nenyoCanonicalData';
import { AppLang, UI_COPY } from '../../services/i18n';
import { AdministrativeUnit, AppSection, EconomyListing, ProjectRecord } from '../../types/nenyo';
import { StatusBadge } from './StatusBadge';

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
  const copy = UI_COPY[lang];
  const q = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!q) return null;
    const units = ADMINISTRATIVE_UNITS.filter(
      (u) => u.name.toLowerCase().includes(q) || (u.chefLieu || '').toLowerCase().includes(q)
    );
    const matchedProjects = projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.locality.toLowerCase().includes(q) ||
        p.sector.toLowerCase().includes(q)
    );
    const matchedListings = listings.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.providerName.toLowerCase().includes(q) ||
        l.locality.toLowerCase().includes(q)
    );
    const infras = INFRASTRUCTURE_ASSETS.filter(
      (i) => i.name.toLowerCase().includes(q) || i.locality.toLowerCase().includes(q) || i.qrCode.toLowerCase().includes(q)
    );
    const services = PUBLIC_SERVICES_CATALOG.filter(
      (s) => s.name.toLowerCase().includes(q) || s.locality.toLowerCase().includes(q)
    );
    return {
      total: units.length + matchedProjects.length + matchedListings.length + infras.length + services.length,
      units,
      projects: matchedProjects,
      listings: matchedListings,
      infras,
      services,
    };
  }, [q, projects, listings]);

  const featuredProject = projects[0];
  const [portalLevelTab, setPortalLevelTab] = useState<
    'continental' | 'togo_regions' | 'prefecture' | 'commune' | 'canton' | 'village'
  >('prefecture');
  const portalsByLevel = useMemo(
    () => ({
      continental: units.filter((u) => u.levelCode === 'continent' || u.levelCode === 'subregion'),
      togo_regions: units.filter(
        (u) => u.countryIso2 === 'TG' && (u.levelCode === 'country' || u.levelCode === 'region')
      ),
      prefecture: units.filter((u) => u.countryIso2 === 'TG' && u.levelCode === 'prefecture'),
      commune: units.filter((u) => u.countryIso2 === 'TG' && u.levelCode === 'commune'),
      canton: units.filter((u) => u.countryIso2 === 'TG' && u.levelCode === 'canton'),
      village: units.filter((u) => u.countryIso2 === 'TG' && u.levelCode === 'village'),
    }),
    [units]
  );

  const quickActions: Array<{
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accent: string;
    action: () => void;
  }> = [
    {
      title: lang === 'en' ? 'Explore territories' : 'Explorer les territoires',
      subtitle: lang === 'en' ? 'Map, communes, cantons & villages' : 'Carte, communes, cantons & villages',
      icon: <Compass size={20} />,
      accent: 'violet',
      action: () => onNavigate('territories', 'overview'),
    },
    {
      title: lang === 'en' ? 'Projects & funding' : 'Projets & contributions',
      subtitle: lang === 'en' ? 'Transparent lifecycle & proofs' : 'Cycle de vie transparent & preuves',
      icon: <HeartHandshake size={20} />,
      accent: 'orange',
      action: () => onNavigate('projects', 'projects'),
    },
    {
      title: lang === 'en' ? 'Market & services' : 'Marché & services',
      subtitle: lang === 'en' ? 'Local goods, artisans & tourism' : 'Produits locaux, artisans & tourisme',
      icon: <ShoppingBag size={20} />,
      accent: 'green',
      action: () => onNavigate('economy', 'market'),
    },
    {
      title: lang === 'en' ? 'Infrastructures' : 'Infrastructures',
      subtitle: lang === 'en' ? 'QR passports & field reports' : 'Passeports QR & signalements terrain',
      icon: <Wrench size={20} />,
      accent: 'violet',
      action: () => onNavigate('territories', 'infrastructures'),
    },
    {
      title: lang === 'en' ? 'Jobs & opportunities' : 'Emploi & opportunités',
      subtitle: lang === 'en' ? 'Hiring & partner calls' : 'Recrutements & appels à partenaires',
      icon: <Briefcase size={20} />,
      accent: 'orange',
      action: () => onNavigate('economy', 'jobs'),
    },
    {
      title: lang === 'en' ? 'Community & diaspora' : 'Communauté & diaspora',
      subtitle: lang === 'en' ? 'Local feed, mutual aid & links' : 'Fil local, entraide & affiliations',
      icon: <Users size={20} />,
      accent: 'green',
      action: () => onNavigate('account', 'community'),
    },
    {
      title: lang === 'en' ? 'Public services' : 'Services publics',
      subtitle: lang === 'en' ? 'Town halls, health, schools' : 'Mairies, santé, écoles & horaires',
      icon: <Building2 size={20} />,
      accent: 'violet',
      action: () => onNavigate('territories', 'services'),
    },
    {
      title: lang === 'en' ? 'Observatory & data' : 'Observatoire & données',
      subtitle: lang === 'en' ? 'Sourced KPIs, SoD & Open Data' : 'Indicateurs sourcés, SoD & Open Data',
      icon: <BarChart3 size={20} />,
      accent: 'green',
      action: () => onNavigate('governance', 'observatory'),
    },
  ];

  return (
    <div className="v6-stack">
      {/* HERO APPLICATION-FIRST */}
      <section className={`v6-hero ${liteMode ? 'v6-hero-lite' : ''}`}>
        {!liteMode && (
          <img
            src="/images/danyi-hero-plateau.jpg"
            alt="Plateau de la Préfecture de Danyi, Togo"
            className="v6-hero-bg"
          />
        )}
        <div className="v6-hero-overlay" />
        <div className="v6-hero-content">
          <button type="button" className="v6-hero-territory-chip" onClick={onOpenTerritoryPicker}>
            <MapPin size={14} />
            <span>{activeUnit.name}</span>
            <span className="v6-chip-sep">·</span>
            <span>{copy.switchLabel}</span>
          </button>

          <h1 className="v6-hero-title">{copy.heroTitle}</h1>
          <p className="v6-hero-subtitle">{copy.heroSubtitle}</p>

          {/* BARRE DE RECHERCHE GLOBALE */}
          <div className="v6-search-bar" role="search">
            <Search size={18} className="v6-search-icon" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label="Rechercher sur NENYO"
            />
            {searchQuery && (
              <button
                type="button"
                className="v6-search-clear"
                onClick={() => onSearchChange('')}
                aria-label="Effacer la recherche"
              >
                {copy.clearLabel}
              </button>
            )}
          </div>

          <div className="v6-hero-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate('territories', 'overview')}
            >
              {copy.exploreBtn} {activeUnit.name}
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="btn-glass"
              onClick={() => onNavigate('projects', 'projects')}
            >
              <FolderKanban size={16} />
              {copy.projectsBtn}
            </button>
          </div>
        </div>
      </section>

      {/* RÉSULTATS DE RECHERCHE GLOBALE EN TEMPS RÉEL */}
      {searchResults && (
        <section className="v6-card v6-search-results">
          <div className="v6-section-head">
            <div>
              <h2>Résultats pour « {searchQuery} »</h2>
              <p className="v6-muted">{searchResults.total} résultat(s) trouvé(s)</p>
            </div>
          </div>

          {searchResults.total === 0 ? (
            <p className="v6-muted">
              Aucun résultat correspondant. Essayez par exemple « Danyi », « mairie », « école », « café » ou « Sikasso ».
            </p>
          ) : (
            <div className="v6-results-grid">
              {searchResults.units.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  className="v6-result-item"
                  onClick={() => onSelectUnit(u.id)}
                >
                  <span className="v6-result-kind">Territoire</span>
                  <strong>{u.name}</strong>
                  <span className="v6-muted">{u.levelLabel} · Chef-lieu : {u.chefLieu || '—'}</span>
                </button>
              ))}
              {searchResults.services.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="v6-result-item"
                  onClick={() => onNavigate('territories', 'services')}
                >
                  <span className="v6-result-kind">Service public</span>
                  <strong>{s.name}</strong>
                  <span className="v6-muted">{s.locality}</span>
                </button>
              ))}
              {searchResults.projects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="v6-result-item"
                  onClick={() => onNavigate('projects', 'projects')}
                >
                  <span className="v6-result-kind">Projet</span>
                  <strong>{p.title}</strong>
                  <span className="v6-muted">{p.locality}</span>
                </button>
              ))}
              {searchResults.listings.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className="v6-result-item"
                  onClick={() => onNavigate('economy', 'market')}
                >
                  <span className="v6-result-kind">Économie</span>
                  <strong>{l.title}</strong>
                  <span className="v6-muted">{l.providerName} · {l.locality}</span>
                </button>
              ))}
              {searchResults.infras.map((i) => (
                <button
                  key={i.id}
                  type="button"
                  className="v6-result-item"
                  onClick={() => onNavigate('territories', 'infrastructures')}
                >
                  <span className="v6-result-kind">Infrastructure</span>
                  <strong>{i.name}</strong>
                  <span className="v6-muted">{i.qrCode} · {i.locality}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ACCÈS PAR BESOINS */}
      <section>
        <div className="v6-section-head">
          <div>
            <h2>{copy.needsTitle}</h2>
            <p className="v6-muted">{copy.needsSubtitle}</p>
          </div>
        </div>
        <div className="v6-needs-grid">
          {quickActions.map((item) => (
            <button key={item.title} type="button" className="v6-need-card" onClick={item.action}>
              <div className={`v6-need-icon icon-${item.accent}`}>{item.icon}</div>
              <div className="v6-need-body">
                <strong>{item.title}</strong>
                <span>{item.subtitle}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* FOCUS TERRITOIRE PILOTE : DANYI */}
      <section className="v6-split-section">
        <div className="v6-card">
          <div className="v6-card-top">
            <span className="v6-eyebrow">Vitrines Souveraines · Du Village jusqu’au Continent</span>
            <StatusBadge status={activeUnit.provenance.status} title={activeUnit.provenance.source} />
          </div>
          <h3>Accès direct à chaque vitrine territoriale & dossier investisseur</h3>
          <p className="v6-muted" style={{ marginTop: 4 }}>
            Chaque Continent, Sous-région, Pays, Région, Préfecture, Commune, Canton et Ville / Village dispose de sa propre vitrine, de son espace NENYO INVEST et de son Marché des Besoins.
          </p>

          <div className="v6-portal-levels-bar" role="tablist" aria-label="Niveaux de l'écosystème territorial">
            {[
              { id: 'continental', label: `Afrique & Ouest (${portalsByLevel.continental.length})` },
              { id: 'togo_regions', label: `Togo & Régions (${portalsByLevel.togo_regions.length})` },
              { id: 'prefecture', label: `Préfecture (${portalsByLevel.prefecture.length})` },
              { id: 'commune', label: `Communes (${portalsByLevel.commune.length})` },
              { id: 'canton', label: `Cantons (${portalsByLevel.canton.length})` },
              { id: 'village', label: `Villes & Villages (${portalsByLevel.village.length})` },
            ].map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                className={`v6-pill-btn ${portalLevelTab === lvl.id ? 'active' : ''}`}
                onClick={() =>
                  setPortalLevelTab(
                    lvl.id as 'continental' | 'togo_regions' | 'prefecture' | 'commune' | 'canton' | 'village'
                  )
                }
              >
                {lvl.label}
              </button>
            ))}
          </div>

          <div className="v6-grid-2">
            {portalsByLevel[portalLevelTab].map((u) => {
              const accent = u.portalConfig?.accentColor || '#5B2D8E';
              const parentUnit = u.parentId ? units.find((p) => p.id === u.parentId) : null;
              return (
                <button
                  key={u.id}
                  type="button"
                  className="v6-portal-card"
                  style={{ borderLeftColor: accent }}
                  onClick={() => onSelectUnit(u.id)}
                >
                  <div className="v6-row-between">
                    <strong style={{ fontSize: '0.95rem' }}>{u.name}</strong>
                    <span className="v6-badge v6-badge-neutral">{u.levelLabel}</span>
                  </div>
                  <div className="v6-muted" style={{ fontSize: '0.78rem' }}>
                    {u.chefLieu ? `Chef-lieu : ${u.chefLieu}` : parentUnit ? `Rattaché à : ${parentUnit.name}` : 'Territoire pilote'}
                  </div>
                  <p className="v6-muted" style={{ fontSize: '0.79rem', lineHeight: 1.4 }}>
                    {u.summary.slice(0, 105)}{u.summary.length > 105 ? '…' : ''}
                  </p>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: accent, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    Ouvrir le portail <ArrowRight size={13} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* PROJET PHARE */}
        {featuredProject && (
          <div className="v6-card v6-featured-project">
            {!liteMode && (
              <div className="v6-project-thumb-wrap">
                <img src={featuredProject.imageUrl} alt={featuredProject.title} className="v6-project-thumb" />
              </div>
            )}
            <div className="v6-card-top" style={{ marginTop: liteMode ? 0 : 14 }}>
              <span className="v6-eyebrow">{featuredProject.sector}</span>
              <StatusBadge status={featuredProject.provenance.status} title={featuredProject.provenance.source} />
            </div>
            <h3>{featuredProject.title}</h3>
            <p className="v6-muted">{featuredProject.summary}</p>
            <div className="v6-project-meta-row">
              <div>
                <span className="v6-meta-label">Budget cible</span>
                <strong>{featuredProject.targetAmount.toLocaleString('fr-FR')} {featuredProject.currency}</strong>
              </div>
              <div>
                <span className="v6-meta-label">Encaissé vérifié PSP</span>
                <strong>{featuredProject.mobilizedAmount.toLocaleString('fr-FR')} {featuredProject.currency}</strong>
              </div>
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigate('projects', 'projects')}
            >
              Consulter la fiche projet & preuves
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </section>

      {/* EXPANSION PANAFRICAINE INTERACTIVE */}
      <section className="v6-card">
        <div className="v6-section-head">
          <div>
            <span className="v6-eyebrow">Architecture Multi-Pays · Sans codage en dur</span>
            <h2>Un seul socle, déployable pays par pays</h2>
            <p className="v6-muted">
              Touchez un pays pour basculer immédiatement vers son espace territorial, sa devise et ses opérateurs de paiement.
            </p>
          </div>
          <Globe2 size={24} className="v6-accent-violet" />
        </div>

        <div className="v6-countries-grid">
          {COUNTRIES_CONFIG.map((country) => (
            <button
              key={country.iso2}
              type="button"
              className="v6-country-card v6-country-btn"
              onClick={() => onSelectUnit(country.pilotUnitId)}
            >
              <div className="v6-country-top">
                <span className="v6-country-name">
                  <span aria-hidden="true">{country.flag}</span> {country.name}
                </span>
                <span
                  className={`pill ${
                    country.deploymentStatus === 'pilot_active'
                      ? 'pill-green'
                      : country.deploymentStatus === 'configured'
                      ? 'pill-violet'
                      : 'pill-slate'
                  }`}
                >
                  {country.deploymentStatus === 'pilot_active'
                    ? 'Pilote actif'
                    : country.deploymentStatus === 'configured'
                    ? 'Configuré'
                    : 'Prêt'}
                </span>
              </div>
              <div className="v6-country-pilot">{country.pilotName}</div>
              <div className="v6-country-levels">{country.adminLevels.join(' → ')}</div>
              <div className="v6-country-footer">
                <span>{country.currency}</span>
                <span className="v6-country-slug">/{country.pilotSlug} →</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
