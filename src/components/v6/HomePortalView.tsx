import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Building2,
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

  return (
    <div className="v6-stack">
      {/* ARCHITECTURE FÉDÉRÉE NENYO — 8 PILIERS & PYRAMIDE DE FÉDÉRATION INTERACTIVE */}
      <section className="v91-home-federation">
        <div className="v91-fed-grid">
          <div className="v91-fed-card">
            <div className="v91-navy-banner">
              <span className="v91-kicker">NENYO SOVEREIGN OS · HORIZONXPERT</span>
              <h2>Pan-African Territorial &amp; Socioeconomic Intelligence Ecosystem</h2>
              <p>Infrastructure numérique territoriale, sociale et économique</p>
            </div>
            <div className="v91-8grid">
              <button type="button" className="v91-tile" onClick={() => onNavigate('territories')}>
                <strong>TERRITORIES</strong>
                <span>Pays, régions, DAGL, communes, 55 villages Danyi</span>
              </button>
              <button type="button" className="v91-tile" onClick={() => onNavigate('account')}>
                <strong>PEOPLE &amp; FAMILIES</strong>
                <span>Identités, communautés, diaspora, généalogie</span>
              </button>
              <button type="button" className="v91-tile" onClick={() => onNavigate('economy')}>
                <strong>ECONOMY</strong>
                <span>12 Marketplaces, B2B/B2C, entreprises, emplois</span>
              </button>
              <button type="button" className="v91-tile" onClick={() => onNavigate('projects')}>
                <strong>DEVELOPMENT</strong>
                <span>Projets, financement transparent, preuves SHA-256</span>
              </button>
              <button type="button" className="v91-tile" onClick={() => { onSelectUnit('tg-danyi'); onNavigate('territories', 'backoffice'); }}>
                <strong>CIVIC</strong>
                <span>Participation, institutions, guichet &amp; services</span>
              </button>
              <button type="button" className="v91-tile" onClick={() => { onSelectUnit('tg-danyi'); onNavigate('territories', 'transversal'); }}>
                <strong>KNOWLEDGE</strong>
                <span>Éducation, WebRadio/WebTV, patrimoine cantonal</span>
              </button>
              <button type="button" className="v91-tile" onClick={() => { onSelectUnit('tg-danyi'); onNavigate('territories', 'infrastructures'); }}>
                <strong>INFRASTRUCTURE</strong>
                <span>Ressources, équipements QR, cartographie SIG</span>
              </button>
              <button type="button" className="v91-tile" onClick={() => { onSelectUnit('tg-dagl'); onNavigate('territories', 'backoffice'); }}>
                <strong>LIVING</strong>
                <span>Vie quotidienne, DAGL Métropole 360 &amp; services locaux</span>
              </button>
            </div>
          </div>

          <div className="v91-fed-card">
            <div className="v91-navy-banner compact">
              <span className="v91-kicker">ARCHITECTURE DE FÉDÉRATION</span>
              <h3>NENYO CONTINENTAL</h3>
              <p>Réseau panafricain et services transcontinentaux</p>
            </div>
            <div className="v91-fed-arrow">↕</div>
            <div className="v91-fed-row-2">
              <button type="button" className="v91-tile" onClick={() => { onSelectUnit('af-west'); onNavigate('territories'); }}>
                <strong>NENYO WEST AFRICA</strong>
                <span>Coopération régionale CEDEAO / UEMOA</span>
              </button>
              <button type="button" className="v91-tile" onClick={() => { onSelectUnit('af'); onNavigate('territories'); }}>
                <strong>AUTRES RÉGIONS</strong>
                <span>Afrique centrale, orientale, australe, nordique</span>
              </button>
            </div>
            <div className="v91-fed-arrow">↕</div>
            <div className="v91-fed-row-2">
              <button type="button" className="v91-tile" onClick={() => { onSelectUnit('tg'); onNavigate('territories'); }}>
                <strong>🇹🇬 NENYO TOGO</strong>
                <span>Portail national autonome (88 entités)</span>
              </button>
              <button type="button" className="v91-tile" onClick={() => { onSelectUnit('gh-volta'); onNavigate('territories'); }}>
                <strong>🇬🇭 NENYO GHANA</strong>
                <span>Portail national configuré</span>
              </button>
              <button type="button" className="v91-tile" onClick={() => { onSelectUnit('bj-zou'); onNavigate('territories'); }}>
                <strong>🇧🇯 NENYO BÉNIN</strong>
                <span>Portail national configuré</span>
              </button>
              <button type="button" className="v91-tile" onClick={() => { onSelectUnit('sn-thies'); onNavigate('territories'); }}>
                <strong>🇸🇳 NENYO SÉNÉGAL</strong>
                <span>Portail national configuré</span>
              </button>
            </div>
            <div className="v91-fed-arrow">↕</div>
            <div className="v91-fed-bottom">
              <strong>PORTAILS TERRITORIAUX AUTONOMES</strong>
              <span>Districts (DAGL · 13 communes) · Régions · Préfectures (Danyi pilote) · Communes · Cantons · Villes · 55 Villages</span>
              <div className="v9-action-group" style={{ marginTop: 8, justifyContent: 'center' }}>
                <button type="button" className="v6-btn primary" onClick={() => { onSelectUnit('tg-danyi'); onNavigate('territories'); }}>
                  Portail Préfecture de Danyi
                </button>
                <button type="button" className="v6-btn secondary" onClick={() => { onSelectUnit('tg-dagl'); onNavigate('territories'); }}>
                  Portail Métropolitain DAGL
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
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

      {/* 6 PILIERS DE L'ÉCOSYSTÈME NENYO (FIDÈLE À LA MAQUETTE OFFICIELLE) */}
      <section>
        <div className="v6-section-head">
          <div>
            <span className="v6-eyebrow">Architecture Souveraine · 6 Piliers Intégrés</span>
            <h2>Une infrastructure complète au service des territoires</h2>
          </div>
        </div>
        <div className="v8-pillars-grid">
          {[
            {
              title: 'Vitrine Territoriale',
              desc: 'Chaque Continent, Pays, Région, Préfecture, Commune, Canton et Village dispose de sa propre vitrine.',
              cta: 'Découvrir',
              color: '#5B2D8E',
              icon: <Building2 size={26} />,
              onClick: () => onNavigate('territories', 'overview'),
            },
            {
              title: 'Crowdfunding Transparent',
              desc: 'Financez des projets villageois avec 7 formes de contribution et preuves SHA-256 vérifiables.',
              cta: 'Explorer',
              color: '#15803D',
              icon: <HeartHandshake size={26} />,
              onClick: () => onNavigate('projects', 'projects'),
            },
            {
              title: 'Marketplace & 10 Marchés',
              desc: 'Vendez produits agricoles, artisanat, services, foncier et répondez au Marché des Besoins.',
              cta: 'Acheter',
              color: '#EA580C',
              icon: <ShoppingBag size={26} />,
              onClick: () => onNavigate('economy', 'market'),
            },
            {
              title: 'Généalogie Collaborative',
              desc: 'Construisez votre arbre familial NENYO Family privé et reliez votre diaspora à vos villages d’origine.',
              cta: 'Créer',
              color: '#166534',
              icon: <Users size={26} />,
              onClick: () => onNavigate('account', 'family'),
            },
            {
              title: 'Observatoire & Investir',
              desc: 'Pilotez le développement avec des données sourcées, dossiers NENYO INVEST et Copilote IA.',
              cta: 'Explorer',
              color: '#1D4ED8',
              icon: <BarChart3 size={26} />,
              onClick: () => onNavigate('governance', 'observatory'),
            },
            {
              title: 'E-gouvernement & Services',
              desc: 'Services publics, passeports QR d’infrastructures et signalements citoyens géolocalisés.',
              cta: 'Agir',
              color: '#B45309',
              icon: <Wrench size={26} />,
              onClick: () => onNavigate('territories', 'services'),
            },
          ].map((pil) => (
            <div key={pil.title} className="v8-pillar-card">
              <div style={{ color: pil.color }}>{pil.icon}</div>
              <h3 style={{ color: pil.color, fontSize: '1.02rem' }}>{pil.title}</h3>
              <p className="v6-muted" style={{ fontSize: '0.82rem', lineHeight: 1.5 }}>{pil.desc}</p>
              <button
                type="button"
                className="v8-pillar-btn"
                style={{ background: pil.color }}
                onClick={pil.onClick}
              >
                {pil.cta}
              </button>
            </div>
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
              { id: 'togo_regions', label: `Togo & 5 Régions (${portalsByLevel.togo_regions.length})` },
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
                  className="v8-subportal-card"
                  onClick={() => onSelectUnit(u.id)}
                >
                  {!liteMode && (
                    <div className="v8-subportal-thumb" style={{ background: accent }}>
                      <img
                        src={u.portalConfig?.bannerUrl || '/images/danyi-hero-plateau.jpg'}
                        alt={u.name}
                        loading="lazy"
                      />
                      <span
                        style={{
                          position: 'absolute',
                          top: 8,
                          left: 8,
                          background: 'rgba(13,13,43,0.78)',
                          color: '#FFFFFF',
                          padding: '3px 9px',
                          borderRadius: 999,
                          fontSize: '0.7rem',
                          fontWeight: 700,
                        }}
                      >
                        {u.levelLabel}
                      </span>
                    </div>
                  )}
                  <div className="v8-subportal-body">
                    <strong style={{ fontSize: '0.96rem' }}>{u.name}</strong>
                    <div className="v6-muted" style={{ fontSize: '0.77rem' }}>
                      {u.chefLieu ? `Chef-lieu : ${u.chefLieu}` : parentUnit ? `Rattaché à : ${parentUnit.name}` : 'Territoire pilote'}
                    </div>
                    <p className="v6-muted" style={{ fontSize: '0.79rem', lineHeight: 1.45 }}>
                      {u.summary.slice(0, 96)}{u.summary.length > 96 ? '…' : ''}
                    </p>
                    <div style={{ marginTop: 'auto', fontSize: '0.82rem', fontWeight: 700, color: accent, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      Visiter la vitrine <ArrowRight size={13} />
                    </div>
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

      {/* BANDEAU CTA FINAL (FIDÈLE À LA MAQUETTE) */}
      <section className="v8-cta-banner">
        <h2 style={{ color: '#FFFFFF', fontSize: 'clamp(1.25rem, 3vw, 1.7rem)' }}>
          Prêt à transformer votre territoire ?
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.88)', maxWidth: 560, fontSize: '0.9rem' }}>
          Rejoignez la plateforme territoriale panafricaine d’HorizonXpert : connectez villages, communes, diaspora et investisseurs.
        </p>
        <div className="v6-tabs-row" style={{ justifyContent: 'center' }}>
          <button
            type="button"
            className="v6-btn"
            style={{ background: '#FF6B35', color: '#FFFFFF', border: 'none' }}
            onClick={() => onNavigate('account', 'account')}
          >
            Rejoindre NENYO
          </button>
          <button
            type="button"
            className="v6-btn"
            style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.38)' }}
            onClick={() => {
              onSelectUnit('tg-danyi');
            }}
          >
            Explorer la Préfecture de Danyi
          </button>
        </div>
      </section>
    </div>
  );
};
