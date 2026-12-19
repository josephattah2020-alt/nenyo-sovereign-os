import React, { useMemo } from 'react';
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
import { AdministrativeUnit, AppSection, EconomyListing, ProjectRecord } from '../../types/nenyo';
import { StatusBadge } from './StatusBadge';

interface Props {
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
  const danyiCommunes = ADMINISTRATIVE_UNITS.filter((u) => u.parentId === 'tg-danyi');

  const quickActions: Array<{
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accent: string;
    action: () => void;
  }> = [
    {
      title: 'Explorer les territoires',
      subtitle: 'Carte, communes, cantons & villages',
      icon: <Compass size={20} />,
      accent: 'violet',
      action: () => onNavigate('territories', 'overview'),
    },
    {
      title: 'Projets & contributions',
      subtitle: 'Cycle de vie transparent & preuves',
      icon: <HeartHandshake size={20} />,
      accent: 'orange',
      action: () => onNavigate('projects', 'projects'),
    },
    {
      title: 'Marché & services',
      subtitle: 'Produits locaux, artisans & tourisme',
      icon: <ShoppingBag size={20} />,
      accent: 'green',
      action: () => onNavigate('economy', 'market'),
    },
    {
      title: 'Infrastructures',
      subtitle: 'Passeports QR & signalements terrain',
      icon: <Wrench size={20} />,
      accent: 'violet',
      action: () => onNavigate('territories', 'infrastructures'),
    },
    {
      title: 'Emploi & opportunités',
      subtitle: 'Recrutements & appels à partenaires',
      icon: <Briefcase size={20} />,
      accent: 'orange',
      action: () => onNavigate('economy', 'jobs'),
    },
    {
      title: 'Communauté & diaspora',
      subtitle: 'Fil local, entraide & affiliations',
      icon: <Users size={20} />,
      accent: 'green',
      action: () => onNavigate('account', 'community'),
    },
    {
      title: 'Services publics',
      subtitle: 'Mairies, santé, écoles & horaires',
      icon: <Building2 size={20} />,
      accent: 'violet',
      action: () => onNavigate('territories', 'services'),
    },
    {
      title: 'Observatoire & données',
      subtitle: 'Indicateurs sourcés & Open Data',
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
            <span>Changer</span>
          </button>

          <h1 className="v6-hero-title">Connecter les territoires. Transformer les vies.</h1>
          <p className="v6-hero-subtitle">
            L’infrastructure numérique territoriale africaine qui relie habitants, diaspora,
            entreprises, projets et collectivités — à commencer par la Préfecture de Danyi.
          </p>

          {/* BARRE DE RECHERCHE GLOBALE */}
          <div className="v6-search-bar" role="search">
            <Search size={18} className="v6-search-icon" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Rechercher un territoire, un projet, une mairie, un service..."
              aria-label="Rechercher sur NENYO"
            />
            {searchQuery && (
              <button
                type="button"
                className="v6-search-clear"
                onClick={() => onSearchChange('')}
                aria-label="Effacer la recherche"
              >
                Effacer
              </button>
            )}
          </div>

          <div className="v6-hero-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate('territories', 'overview')}
            >
              Explorer {activeUnit.name}
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="btn-glass"
              onClick={() => onNavigate('projects', 'projects')}
            >
              <FolderKanban size={16} />
              Voir les projets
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
              <p className="v6-muted">{searchResults.total} résultat(s) trouvé(s) dans l’écosystème</p>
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
                  onClick={() => {
                    onSelectUnit(u.id);
                    onNavigate('territories', 'overview');
                  }}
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

      {/* ACCÈS PAR BESOINS (8 CARTES PROPRES) */}
      <section>
        <div className="v6-section-head">
          <div>
            <h2>Que souhaitez-vous faire ?</h2>
            <p className="v6-muted">Accès direct aux services de votre territoire, sans complexité technique.</p>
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

      {/* FOCUS TERRITOIRE PILOTE : DANYI (2 COMMUNES, 6 CANTONS) */}
      <section className="v6-split-section">
        <div className="v6-card">
          <div className="v6-card-top">
            <span className="v6-eyebrow">Territoire Pilote · Togo</span>
            <StatusBadge status={activeUnit.provenance.status} title={activeUnit.provenance.source} />
          </div>
          <h3>Préfecture de Danyi</h3>
          <p className="v6-muted">
            Chef-lieu : <strong>Danyi-Apéyémé</strong> · 2 communes, 6 cantons et plus de 49 villages au cœur de la Région des Plateaux.
          </p>

          <div className="v6-communes-list">
            {danyiCommunes.map((commune) => (
              <div key={commune.id} className="v6-commune-row">
                <div>
                  <strong>{commune.name}</strong>
                  <div className="v6-muted">Chef-lieu : {commune.chefLieu}</div>
                  {commune.cantonsOrSubdivisions && (
                    <div className="v6-sub-tags">
                      {commune.cantonsOrSubdivisions.map((c) => (
                        <span key={c} className="v6-mini-tag">{c}</span>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => {
                    onSelectUnit(commune.id);
                    onNavigate('territories', 'overview');
                  }}
                >
                  Ouvrir <ArrowRight size={14} />
                </button>
              </div>
            ))}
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
                <strong>0 {featuredProject.currency}</strong>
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

      {/* EXPANSION PANAFRICAINE INTERACTIVE (TOUS LES PAYS CLIQUABLES) */}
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
              onClick={() => {
                onSelectUnit(country.pilotUnitId);
                onNavigate('territories', 'overview');
              }}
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
