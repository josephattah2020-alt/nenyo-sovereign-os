import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Compass,
  FolderKanban,
  Globe,
  Home,
  MapPin,
  Moon,
  ShoppingBag,
  Sun,
  User,
  Wifi,
  X,
} from 'lucide-react';
import {
  ADMINISTRATIVE_UNITS,
  COMMUNITY_FEED_INITIAL,
  COUNTRIES_CONFIG,
  ECONOMY_LISTINGS,
  PROJECTS_CATALOG,
} from './data/nenyoCanonicalData';
import { AppLang, SUPPORTED_LANGUAGES, UI_COPY } from './services/i18n';
import { fetchLiveTerritorialBundle, getCloudRuntime, loadSavedSession } from './services/supabaseClient';
import {
  AppSection,
  AuditDecisionRecord,
  AuthSession,
  CitizenReportRecord,
  CommunityPostRecord,
  EconomyListing,
  ListingCategory,
  MarketRequestRecord,
  PaymentIntentRecord,
  ProjectRecord,
} from './types/nenyo';
import { CommunityAccountView } from './components/v6/CommunityAccountView';
import { EconomyAndProjectsView } from './components/v6/EconomyAndProjectsView';
import { GovernanceObservatoryView } from './components/v6/GovernanceObservatoryView';
import { HomePortalView } from './components/v6/HomePortalView';
import { NenyoBrand } from './components/v6/NenyoBrand';
import { TerritoryExplorerView } from './components/v6/TerritoryExplorerView';

export function App() {
  const [section, setSection] = useState<AppSection>('home');
  const [territorySubTab, setTerritorySubTab] = useState<string>('overview');
  const [accountSubTab, setAccountSubTab] = useState<string>('account');
  const [economyCategory, setEconomyCategory] = useState<ListingCategory | 'all'>('all');
  const [activeUnitId, setActiveUnitId] = useState<string>('tg-danyi');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [liteMode, setLiteMode] = useState<boolean>(false);
  const [lang, setLang] = useState<AppLang>('fr');

  const [session, setSession] = useState<AuthSession>(() => loadSavedSession());
  const [projects, setProjects] = useState<ProjectRecord[]>(PROJECTS_CATALOG);
  const [listings, setListings] = useState<EconomyListing[]>(ECONOMY_LISTINGS);
  const [communityPosts, setCommunityPosts] = useState<CommunityPostRecord[]>(COMMUNITY_FEED_INITIAL);
  const [paymentIntents, setPaymentIntents] = useState<PaymentIntentRecord[]>([]);
  const [marketRequests, setMarketRequests] = useState<MarketRequestRecord[]>([]);
  const [reports, setReports] = useState<CitizenReportRecord[]>([]);
  const [auditDecisions, setAuditDecisions] = useState<AuditDecisionRecord[]>([]);

  const cloud = getCloudRuntime();
  const copy = UI_COPY[lang];

  const activeUnit = useMemo(
    () => ADMINISTRATIVE_UNITS.find((u) => u.id === activeUnitId) || ADMINISTRATIVE_UNITS[0],
    [activeUnitId]
  );

  const activeCountry = useMemo(
    () => COUNTRIES_CONFIG.find((c) => c.iso2 === activeUnit.countryIso2) || COUNTRIES_CONFIG[0],
    [activeUnit]
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    const meta = SUPPORTED_LANGUAGES.find((l) => l.code === lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = meta?.dir || 'ltr';
  }, [lang]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [section]);

  // Chargement live depuis Supabase PostgreSQL si configuré (sans casser le fallback hors-ligne)
  useEffect(() => {
    if (!cloud.configured) return;
    fetchLiveTerritorialBundle().then((bundle) => {
      if (!bundle) return;
      if (bundle.projects.length > 0) setProjects(bundle.projects);
      if (bundle.listings.length > 0) setListings(bundle.listings);
      if (bundle.posts.length > 0) setCommunityPosts(bundle.posts);
    });
  }, [cloud.configured]);

  const handleNavigate = (target: AppSection, subTab?: string) => {
    setSection(target);
    if (target === 'territories') {
      setTerritorySubTab(subTab || 'overview');
    }
    if (target === 'economy') {
      setEconomyCategory(subTab === 'jobs' ? 'job' : 'all');
    }
    if (target === 'account') {
      setAccountSubTab(subTab === 'community' ? 'community' : 'account');
    }
  };

  const handleSupervisorDecision = (
    entityType: 'civic_reports' | 'projects' | 'economy_listings',
    entityId: string,
    entityTitle: string,
    decision: 'verified' | 'rejected'
  ) => {
    const nextStatus = decision === 'verified' ? 'verified' : 'declared';
    if (entityType === 'civic_reports') {
      setReports((prev) =>
        prev.map((r) => (r.id === entityId ? { ...r, provenanceStatus: nextStatus } : r))
      );
    } else if (entityType === 'projects') {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === entityId ? { ...p, provenance: { ...p.provenance, status: nextStatus } } : p
        )
      );
    } else if (entityType === 'economy_listings') {
      setListings((prev) =>
        prev.map((l) =>
          l.id === entityId ? { ...l, provenance: { ...l.provenance, status: nextStatus } } : l
        )
      );
    }
    setAuditDecisions((prev) => [
      {
        id: `aud-${Date.now().toString(36)}`,
        entityType,
        entityId,
        entityTitle,
        decision,
        reviewer: session.fullName,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const shortUnitLabel =
    activeUnit.id === 'tg-danyi'
      ? 'Danyi, TG'
      : activeUnit.id === 'tg-danyi-1'
      ? 'Danyi 1, TG'
      : activeUnit.id === 'tg-danyi-2'
      ? 'Danyi 2, TG'
      : `${activeUnit.chefLieu || activeUnit.name}, ${activeUnit.countryIso2}`;

  return (
    <div className="v6-shell">
      {/* BANDEAU D'ENVIRONNEMENT ULTRA-COMPACT (1 LIGNE SUR MOBILE) */}
      <div className="v6-env-bar">
        <div className="v6-container v6-env-inner">
          <span className="v6-env-label">{cloud.configured ? copy.envLive : copy.envDemo}</span>
          <div className="v6-env-controls">
            <label className="v6-env-btn" style={{ padding: '2px 7px' }} title="Choisir la langue (12 langues)">
              <Globe size={12} />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as AppLang)}
                aria-label="Langue de l'interface"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#F8FAFC',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} style={{ color: '#0D0D2B', background: '#FFFFFF' }}>
                    {l.short} · {l.nativeName}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className={`v6-env-btn ${liteMode ? 'active' : ''}`}
              onClick={() => setLiteMode((v) => !v)}
              title="Réduire les images et la carte pour les connexions 2G/3G"
            >
              <Wifi size={12} /> {liteMode ? copy.liteOn : copy.liteOff}
            </button>
            <button
              type="button"
              className="v6-env-btn"
              onClick={() => setDarkMode((v) => !v)}
              aria-label="Changer de thème"
            >
              {darkMode ? <Sun size={12} /> : <Moon size={12} />}
              <span>{darkMode ? copy.light : copy.dark}</span>
            </button>
          </div>
        </div>
      </div>

      {/* HEADER APP 1 LIGNE — ZÉRO OVERFLOW MOBILE */}
      <header className="v6-header">
        <div className="v6-container v6-header-inner">
          <NenyoBrand compact onClick={() => handleNavigate('home')} />

          <nav className="v6-desktop-nav" aria-label="Navigation principale">
            <button
              type="button"
              className={`v6-nav-link ${section === 'home' ? 'active' : ''}`}
              onClick={() => handleNavigate('home')}
            >
              {copy.navHome}
            </button>
            <button
              type="button"
              className={`v6-nav-link ${section === 'territories' ? 'active' : ''}`}
              onClick={() => handleNavigate('territories', 'overview')}
            >
              {copy.navTerritories}
            </button>
            <button
              type="button"
              className={`v6-nav-link ${section === 'economy' ? 'active' : ''}`}
              onClick={() => handleNavigate('economy', 'market')}
            >
              {copy.navMarket}
            </button>
            <button
              type="button"
              className={`v6-nav-link ${section === 'projects' ? 'active' : ''}`}
              onClick={() => handleNavigate('projects', 'projects')}
            >
              {copy.navProjects}
            </button>
            <button
              type="button"
              className={`v6-nav-link ${section === 'governance' ? 'active' : ''}`}
              onClick={() => handleNavigate('governance')}
            >
              {copy.navObservatory}
            </button>
          </nav>

          <div className="v6-header-right">
            <button
              type="button"
              className="v6-territory-pill"
              onClick={() => setPickerOpen(true)}
              title="Changer de territoire"
            >
              <MapPin size={14} />
              <span>{shortUnitLabel}</span>
            </button>

            <button
              type="button"
              className={`v6-account-btn ${session.authenticated ? 'connected' : ''}`}
              onClick={() => handleNavigate('account', 'account')}
            >
              <User size={15} />
              <span className="v6-account-label">
                {session.authenticated ? copy.mySpace : copy.signIn}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* CONTENU PRINCIPAL */}
      <main className="v6-main">
        <div className="v6-container">
          {section === 'home' && (
            <HomePortalView
              lang={lang}
              activeUnit={activeUnit}
              liteMode={liteMode}
              searchQuery={searchQuery}
              projects={projects}
              listings={listings}
              onSearchChange={setSearchQuery}
              onNavigate={handleNavigate}
              onSelectUnit={(id) => setActiveUnitId(id)}
              onOpenTerritoryPicker={() => setPickerOpen(true)}
            />
          )}

          {section === 'territories' && (
            <TerritoryExplorerView
              activeUnit={activeUnit}
              initialSubTab={territorySubTab}
              liteMode={liteMode}
              reports={reports}
              onSelectUnit={(id) => setActiveUnitId(id)}
              onReportCreated={(rep) => setReports((prev) => [rep, ...prev])}
            />
          )}

          {(section === 'projects' || section === 'economy') && (
            <EconomyAndProjectsView
              key={`${section}-${economyCategory}`}
              initialMode={section === 'projects' ? 'projects' : 'economy'}
              initialCategory={economyCategory}
              activeUnit={activeUnit}
              activeCountry={activeCountry}
              liteMode={liteMode}
              projects={projects}
              listings={listings}
              paymentIntents={paymentIntents}
              onCreatePaymentIntent={(intent) => setPaymentIntents((prev) => [intent, ...prev])}
              onAddProject={(prj) => setProjects((prev) => [prj, ...prev])}
              onAddListing={(lst) => setListings((prev) => [lst, ...prev])}
              onCreateMarketRequest={(req) => setMarketRequests((prev) => [req, ...prev])}
            />
          )}

          {section === 'account' && (
            <CommunityAccountView
              initialTab={accountSubTab}
              activeUnit={activeUnit}
              session={session}
              paymentIntents={paymentIntents}
              marketRequests={marketRequests}
              communityPosts={communityPosts}
              onSessionChange={setSession}
              onAddCommunityPost={(post) => setCommunityPosts((prev) => [post, ...prev])}
            />
          )}

          {section === 'governance' && (
            <GovernanceObservatoryView
              activeUnit={activeUnit}
              session={session}
              reports={reports}
              projects={projects}
              listings={listings}
              auditDecisions={auditDecisions}
              onSupervisorDecision={handleSupervisorDecision}
            />
          )}
        </div>
      </main>

      {/* FOOTER INSTITUTIONNEL PROPRE (PROPRIÉTÉ HORIZONXPERT) */}
      <footer className="v6-footer">
        <div className="v6-container v6-footer-grid">
          <div>
            <NenyoBrand compact inverted onClick={() => handleNavigate('home')} />
            <p className="v6-footer-text">{copy.footerTagline}</p>
          </div>

          <div>
            <h4>Navigation</h4>
            <ul className="v6-footer-links">
              <li><button type="button" onClick={() => handleNavigate('territories', 'overview')}>Portail Territorial</button></li>
              <li><button type="button" onClick={() => handleNavigate('territories', 'services')}>Services publics locaux</button></li>
              <li><button type="button" onClick={() => handleNavigate('projects', 'projects')}>Projets & Transparence</button></li>
              <li><button type="button" onClick={() => handleNavigate('economy', 'market')}>Marché & Services</button></li>
              <li><button type="button" onClick={() => handleNavigate('governance')}>Observatoire & Open Data</button></li>
            </ul>
          </div>

          <div>
            <h4>Gouvernance & Conformité</h4>
            <ul className="v6-footer-links">
              <li><span>Territoire actif : {activeCountry.flag} {activeUnit.name}</span></li>
              <li><span>Paiements exclusivement via PSP agréés</span></li>
              <li><span>Protection des données : IPDCP / CNPD & RGPD</span></li>
              <li>
                <a href="/openapi-nenyo-v6.json" target="_blank" rel="noreferrer">
                  Spécification API OpenAPI 3.1
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="v6-container v6-footer-bottom">
          <span>© 2026 NENYO — Tous droits réservés. Propriété d’HorizonXpert.</span>
          <span>Architecture territoriale fédérée · Version 6.3</span>
        </div>
      </footer>

      {/* BARRE DE NAVIGATION BASSE MOBILE (5 ONGLETS NATIFS) */}
      <nav className="v6-mobile-nav" aria-label="Navigation mobile">
        <button
          type="button"
          className={`v6-mob-item ${section === 'home' ? 'active' : ''}`}
          onClick={() => handleNavigate('home')}
        >
          <Home size={19} />
          <span>{copy.navHome}</span>
        </button>
        <button
          type="button"
          className={`v6-mob-item ${section === 'territories' ? 'active' : ''}`}
          onClick={() => handleNavigate('territories', 'overview')}
        >
          <Compass size={19} />
          <span>{copy.navTerritories}</span>
        </button>
        <button
          type="button"
          className={`v6-mob-item ${section === 'economy' ? 'active' : ''}`}
          onClick={() => handleNavigate('economy', 'market')}
        >
          <ShoppingBag size={19} />
          <span>{copy.navMarket}</span>
        </button>
        <button
          type="button"
          className={`v6-mob-item ${section === 'projects' ? 'active' : ''}`}
          onClick={() => handleNavigate('projects', 'projects')}
        >
          <FolderKanban size={19} />
          <span>{copy.navProjects}</span>
        </button>
        <button
          type="button"
          className={`v6-mob-item ${section === 'account' || section === 'governance' ? 'active' : ''}`}
          onClick={() => handleNavigate('account', 'account')}
        >
          {section === 'governance' ? <BarChart3 size={19} /> : <User size={19} />}
          <span>{copy.navAccount}</span>
        </button>
      </nav>

      {/* MODAL SÉLECTEUR DE TERRITOIRE PROPRE */}
      {pickerOpen && (
        <div className="v6-modal-backdrop" role="dialog" aria-modal="true" aria-label="Choisir un territoire">
          <div className="v6-modal">
            <div className="v6-card-top">
              <h3>Choisir un territoire</h3>
              <button
                type="button"
                className="v6-icon-close"
                onClick={() => setPickerOpen(false)}
                aria-label="Fermer"
              >
                <X size={18} />
              </button>
            </div>
            <p className="v6-muted" style={{ marginBottom: 14 }}>
              Sélectionnez votre espace territorial actif. La hiérarchie, la devise et les opérateurs de paiement s’adaptent automatiquement.
            </p>
            <div className="v6-places-stack">
              {ADMINISTRATIVE_UNITS.map((unit) => {
                const c = COUNTRIES_CONFIG.find((x) => x.iso2 === unit.countryIso2);
                const selected = unit.id === activeUnit.id;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    className={`v6-picker-option ${selected ? 'selected' : ''}`}
                    onClick={() => {
                      setActiveUnitId(unit.id);
                      setPickerOpen(false);
                    }}
                  >
                    <div>
                      <strong>
                        {c?.flag} {unit.name}
                      </strong>
                      <div className="v6-muted">
                        {unit.levelLabel} · Chef-lieu : {unit.chefLieu || '—'}
                      </div>
                    </div>
                    {selected && <span className="pill pill-violet">Actif</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
