import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Compass,
  FolderKanban,
  Globe,
  Home,
  LayoutGrid,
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
  FAMILY_TREE_INITIAL,
  PROJECTS_CATALOG,
  TERRITORIAL_EVENTS_INITIAL,
  TERRITORIAL_MEDIA_INITIAL,
  TERRITORIAL_ALERTS_INITIAL,
  TERRITORIAL_NEEDS_INITIAL,
  TERRITORIAL_RESOURCES_INITIAL,
} from './data/nenyoCanonicalData';
import { AppLang, SUPPORTED_LANGUAGES, UI_COPY } from './services/i18n';
import { fetchExtendedTerritorialState, fetchLiveTerritorialBundle, flushOfflineQueue, getCloudRuntime, loadSavedSession, persistToSupabaseTable } from './services/supabaseClient';
import {
  AdministrativeUnit,
  AppSection,
  AuditDecisionRecord,
  AuthSession,
  CitizenReportRecord,
  CommunityPostRecord,
  CountryConfig,
  EconomyListing,
  FamilyMemberNode,
  ListingCategory,
  MarketRequestRecord,
  PaymentIntentRecord,
  ProjectContributionRecord,
  ProjectRecord,
  TerritorialEventRecord,
  TerritorialMediaRecord,
  TerritorialPortalConfig,
  TerritorialAlertRecord,
  TerritorialNeedRecord,
  TerritorialResourceRecord,
} from './types/nenyo';
import { CommunityAccountView } from './components/v6/CommunityAccountView';
import { EconomyAndProjectsView } from './components/v6/EconomyAndProjectsView';
import { MarketplaceId } from './components/v6/TwelveMarketplacesHub';
import { GovernanceObservatoryView } from './components/v6/GovernanceObservatoryView';
import { SocialShareFeedbackBar } from './components/v6/SocialShareFeedbackBar';
import { EcosystemLivingHub } from './components/v6/EcosystemLivingHub';
import { ContinentalEcosystemHeader } from './components/v6/ContinentalEcosystemHeader';
import { PwaInstallPrompt } from './components/v6/PwaInstallPrompt';
import { LegalFaqModal, LegalModalTab } from './components/v6/LegalFaqModal';
import { NenyoSplashScreen } from './components/v6/NenyoSplashScreen';
import { ProjectLifecycleTracker } from './components/v6/ProjectLifecycleTracker';

const NenyoIntelligenceHub = lazy(() =>
  import('./components/v6/NenyoIntelligenceHub').then((m) => ({ default: m.NenyoIntelligenceHub }))
);
const NenyoConnectHub = lazy(() =>
  import('./components/v6/NenyoConnectHub').then((m) => ({ default: m.NenyoConnectHub }))
);
const NenyoStudioConsole = lazy(() =>
  import('./components/v6/NenyoStudioConsole').then((m) => ({ default: m.NenyoStudioConsole }))
);
const NenyoPreconfiguredPortalEditor = lazy(() =>
  import('./components/v6/NenyoPreconfiguredPortalEditor').then((m) => ({ default: m.NenyoPreconfiguredPortalEditor }))
);
const NenyoDelegationManager = lazy(() =>
  import('./components/v6/NenyoDelegationManager').then((m) => ({ default: m.NenyoDelegationManager }))
);
const NenyoAdEngineConsole = lazy(() =>
  import('./components/v6/NenyoAdEngineConsole').then((m) => ({ default: m.NenyoAdEngineConsole }))
);
const NenyoFamilyGraphHub = lazy(() =>
  import('./components/v6/NenyoFamilyGraphHub').then((m) => ({ default: m.NenyoFamilyGraphHub }))
);
const NenyoPersonaWorkspaceHub = lazy(() =>
  import('./components/v6/NenyoPersonaWorkspaceHub').then((m) => ({ default: m.NenyoPersonaWorkspaceHub }))
);
const SupportTrustCenter = lazy(() =>
  import('./components/v6/SupportTrustCenter').then((m) => ({ default: m.SupportTrustCenter }))
);
const DeveloperEcosystemHub = lazy(() =>
  import('./components/v6/DeveloperEcosystemHub').then((m) => ({ default: m.DeveloperEcosystemHub }))
);

const ReferentielLayoutExplorer = lazy(() =>
  import('./components/v6/ReferentielLayoutExplorer').then((m) => ({ default: m.ReferentielLayoutExplorer }))
);
const CommunityCivicFintechHub = lazy(() =>
  import('./components/v6/CommunityCivicFintechHub').then((m) => ({ default: m.CommunityCivicFintechHub }))
);
const NenyoMediaHub = lazy(() =>
  import('./components/v6/NenyoMediaHub').then((m) => ({ default: m.NenyoMediaHub }))
);
const RoleDashboardsAndAdminHub = lazy(() =>
  import('./components/v6/RoleDashboardsAndAdminHub').then((m) => ({ default: m.RoleDashboardsAndAdminHub }))
);
import { EcosystemAppLauncher } from './components/v6/EcosystemAppLauncher';
import { resolveTenantFromLocation } from './services/tenantRouter';
import { HomePortalView } from './components/v6/HomePortalView';
import { NenyoBrand } from './components/v6/NenyoBrand';
import { TerritoryExplorerView } from './components/v6/TerritoryExplorerView';

export function App() {
  const [section, setSection] = useState<AppSection>('home');

  useEffect(() => {
    const onOnline = () => {
      void flushOfflineQueue().then((res) => {
        if (res && typeof res.synced === 'number' && res.synced > 0) {
          console.info(`[NENYO Sync] ${res.synced} mutation(s) hors-ligne synchronisée(s).`);
        }
      });
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('online', onOnline);
      return () => window.removeEventListener('online', onOnline);
    }
    return undefined;
  }, []);

  const [launcherOpen, setLauncherOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalModalTab | null>(null);
  const [standaloneMarket, setStandaloneMarket] = useState<string | null>(() => {
    try {
      const res = resolveTenantFromLocation(window.location.hostname, window.location.pathname);
      return res.kind === 'market' ? res.tenantKey : null;
    } catch {
      return null;
    }
  });
  const [territorySubTab, setTerritorySubTab] = useState<string>('overview');
  const [accountSubTab, setAccountSubTab] = useState<string>('account');
  const [economyCategory, setEconomyCategory] = useState<ListingCategory | 'all'>('all');

  const [countries, setCountries] = useState<CountryConfig[]>(COUNTRIES_CONFIG);
  const [units, setUnits] = useState<AdministrativeUnit[]>(ADMINISTRATIVE_UNITS);
  const [activeUnitId, setActiveUnitId] = useState<string>(() => {
    const hash = window.location.hash.replace(/^#\/site\//, '').trim();
    if (hash) {
      const found = ADMINISTRATIVE_UNITS.find((u) => u.slug === hash);
      if (found) return found.id;
    }
    return 'tg-danyi';
  });

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [liteMode, setLiteMode] = useState<boolean>(false);
  const [activeMarketId, setActiveMarketId] = useState<MarketplaceId | null>(null);
  const [lang, setLang] = useState<AppLang>(() => {
    try {
      const saved = localStorage.getItem('nenyo_lang') as AppLang | null;
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) return saved;
    } catch {
      // ignore
    }
    return 'fr';
  });

  const [session, setSession] = useState<AuthSession>(() => loadSavedSession());
  const [projects, setProjects] = useState<ProjectRecord[]>(PROJECTS_CATALOG);
  const [listings, setListings] = useState<EconomyListing[]>(ECONOMY_LISTINGS);
  const [communityPosts, setCommunityPosts] = useState<CommunityPostRecord[]>(COMMUNITY_FEED_INITIAL);
  const [events, setEvents] = useState<TerritorialEventRecord[]>(TERRITORIAL_EVENTS_INITIAL);
  const [mediaItems, setMediaItems] = useState<TerritorialMediaRecord[]>(TERRITORIAL_MEDIA_INITIAL);
  const [resources] = useState<TerritorialResourceRecord[]>(TERRITORIAL_RESOURCES_INITIAL);
  const [needs, setNeeds] = useState<TerritorialNeedRecord[]>(TERRITORIAL_NEEDS_INITIAL);
  const [alerts] = useState<TerritorialAlertRecord[]>(TERRITORIAL_ALERTS_INITIAL);
  const [familyMembers, setFamilyMembers] = useState<FamilyMemberNode[]>(FAMILY_TREE_INITIAL);
  const [paymentIntents, setPaymentIntents] = useState<PaymentIntentRecord[]>([]);
  const [marketRequests, setMarketRequests] = useState<MarketRequestRecord[]>([]);
  const [reports, setReports] = useState<CitizenReportRecord[]>([]);
  const [auditDecisions, setAuditDecisions] = useState<AuditDecisionRecord[]>([]);

  const cloud = getCloudRuntime();
  const copy = UI_COPY[lang];

  const activeUnit = useMemo(
    () => units.find((u) => u.id === activeUnitId) || units[0],
    [units, activeUnitId]
  );

  useEffect(() => {
    const titleMap: Record<AppSection, string> = {
      home: 'NENYO — Infrastructure Numérique Territoriale Panafricaine & 12 Marketplaces B2B/B2C',
      territories: `${activeUnit?.name || 'Portails Territoriaux'} — NENYO`,
      economy: standaloneMarket
        ? `Marketplace ${standaloneMarket.toUpperCase()} B2B/B2C — NENYO`
        : '12 Marketplaces B2B/B2C & Sourcing RFQ — NENYO',
      projects: 'Projets & Impact Local — NENYO',
      governance: 'Observatoire & Gouvernance Territoriale — NENYO',
      directory: 'Annuaire, Diaspora & Acteurs Locaux — NENYO',
      media: 'NENYO Media & Studio — Actualités Territoriales',
      account: 'Espace Membre, Famille & Compte — NENYO',
      admin: 'NENYO Control — Administration Souveraine',
    };
    document.title = titleMap[section] || titleMap.home;
  }, [section, activeUnit?.name, standaloneMarket]);

  const activeCountry = useMemo(
    () => countries.find((c) => c.iso2 === activeUnit.countryIso2) || countries[0],
    [countries, activeUnit]
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    const meta = SUPPORTED_LANGUAGES.find((l) => l.code === lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = meta?.dir || 'ltr';
    try { localStorage.setItem('nenyo_lang', lang); } catch { /* ignore */ }
  }, [lang]);

  const isPoppingRef = useRef<boolean>(false);

  const buildHashForState = useCallback(
    (sec: AppSection, unitId: string, marketId?: MarketplaceId | null) => {
      if (sec === 'territories') {
        const u = units.find((x) => x.id === unitId) || units[0];
        return `/site/${u.slug}`;
      }
      if (sec === 'economy') {
        return marketId ? `/markets/${marketId}` : '/markets';
      }
      if (sec === 'governance') return '/observatory';
      if (sec === 'home') return '/';
      return `/${sec}`;
    },
    [units]
  );

  const pushNavState = useCallback(
    (
      nextSection: AppSection,
      nextUnitId: string,
      nextSubTab?: string,
      nextAccountTab?: string,
      nextEconCat?: ListingCategory | 'all'
    ) => {
      const stateObj = {
        section: nextSection,
        unitId: nextUnitId,
        territorySubTab: nextSubTab ?? territorySubTab,
        accountSubTab: nextAccountTab ?? accountSubTab,
        economyCategory: nextEconCat ?? economyCategory,
      };
      const targetHash = buildHashForState(nextSection, nextUnitId);
      if (!isPoppingRef.current) {
        window.history.pushState(stateObj, '', targetHash);
      }
    },
    [buildHashForState, territorySubTab, accountSubTab, economyCategory]
  );

  // Initialiser l'état racine depuis l'URL réelle (pathname OU hash hérité)
  useEffect(() => {
    const rawPath = (window.location.hash && window.location.hash.startsWith('#/')
      ? window.location.hash.slice(1)
      : window.location.pathname) || '/';
    const cleanPath = rawPath.replace(/\/+$/, '') || '/';
    let initialSec: AppSection = 'home';
    let initialUnit = activeUnitId;
    let initialMkt: MarketplaceId | null = null;

    if (cleanPath.startsWith('/site/')) {
      const slug = decodeURIComponent(cleanPath.replace(/^\/site\//, '')).trim().toLowerCase();
      const found = units.find((u) => u.slug.toLowerCase() === slug || u.id.toLowerCase() === slug);
      if (found) {
        initialUnit = found.id;
        initialSec = 'territories';
        setActiveUnitId(found.id);
        setSection('territories');
      }
    } else if (cleanPath.startsWith('/markets')) {
      initialSec = 'economy';
      const sub = cleanPath.replace(/^\/markets\/?/, '').trim() as MarketplaceId;
      if (sub) {
        initialMkt = sub;
        setActiveMarketId(sub);
      }
      setSection('economy');
    } else if (cleanPath === '/economy') {
      initialSec = 'economy';
      setSection('economy');
    } else if (cleanPath === '/projects') {
      initialSec = 'projects';
      setSection('projects');
    } else if (cleanPath === '/account') {
      initialSec = 'account';
      setSection('account');
    } else if (cleanPath === '/governance' || cleanPath === '/observatory') {
      initialSec = 'governance';
      setSection('governance');
    }

    window.history.replaceState(
      {
        section: initialSec,
        unitId: initialUnit,
        territorySubTab: 'overview',
        accountSubTab: 'account',
        economyCategory: 'all',
      },
      '',
      buildHashForState(initialSec, initialUnit, initialMkt)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Écouter le bouton Retour du téléphone (popstate) sans jamais quitter le site prématurément
  useEffect(() => {
    const onPopState = (ev: PopStateEvent) => {
      if (pickerOpen) {
        setPickerOpen(false);
        return;
      }
      isPoppingRef.current = true;
      const st = ev.state as {
        section?: AppSection;
        unitId?: string;
        territorySubTab?: string;
        accountSubTab?: string;
        economyCategory?: ListingCategory | 'all';
      } | null;

      if (st && st.section) {
        setSection(st.section);
        if (st.unitId) setActiveUnitId(st.unitId);
        if (st.territorySubTab) setTerritorySubTab(st.territorySubTab);
        if (st.accountSubTab) setAccountSubTab(st.accountSubTab);
        if (st.economyCategory) setEconomyCategory(st.economyCategory);
      } else {
        const hash = window.location.hash || '#/home';
        if (hash.startsWith('#/site/')) {
          const slug = hash.replace(/^#\/site\//, '').trim();
          const found = units.find((u) => u.slug === slug);
          if (found) setActiveUnitId(found.id);
          setSection('territories');
        } else if (hash === '#/economy' || hash === '#/projects' || hash === '#/account' || hash === '#/governance') {
          setSection(hash.slice(2) as AppSection);
        } else {
          setSection('home');
        }
      }
      setTimeout(() => {
        isPoppingRef.current = false;
      }, 0);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [pickerOpen, units]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [section, activeUnitId]);

  useEffect(() => {
    if (!cloud.configured) return;
    fetchLiveTerritorialBundle().then((bundle) => {
      if (!bundle) return;
      if (bundle.projects.length > 0) setProjects(bundle.projects);
      if (bundle.listings.length > 0) setListings(bundle.listings);
      if (bundle.posts.length > 0) setCommunityPosts(bundle.posts);
    });
    fetchExtendedTerritorialState().then((ext) => {
      if (!ext) return;
      if (Object.keys(ext.unitThemes).length > 0) {
        setUnits((prev) =>
          prev.map((u) => {
            const patch = ext.unitThemes[u.id];
            if (!patch) return u;
            return {
              ...u,
              portalConfig: {
                ...u.portalConfig,
                ...(patch.portalTheme || {}),
                ...(patch.historyText ? { history: patch.historyText } : {}),
                featureFlags: {
                  ...u.portalConfig?.featureFlags,
                  ...(patch.featureFlags || {}),
                },
              },
            };
          })
        );
      }
      if (ext.needs.length > 0) setNeeds((prev) => [...ext.needs, ...prev.filter((p) => !ext.needs.some((n) => n.id === p.id))]);
      if (ext.events.length > 0) setEvents((prev) => [...ext.events, ...prev.filter((p) => !ext.events.some((e) => e.id === p.id))]);
      if (ext.media.length > 0) setMediaItems((prev) => [...ext.media, ...prev.filter((p) => !ext.media.some((m) => m.id === p.id))]);
    });
  }, [cloud.configured]);

  const handleNavigate = (target: AppSection, subTab?: string) => {
    const nextTerrTab = target === 'territories' ? subTab || 'overview' : territorySubTab;
    const nextEconCat: ListingCategory | 'all' =
      target === 'economy' ? (subTab === 'jobs' ? 'job' : 'all') : economyCategory;
    const nextAccTab = target === 'account' ? subTab || 'account' : accountSubTab;

    setSection(target);
    if (target === 'territories') setTerritorySubTab(nextTerrTab);
    if (target === 'economy') setEconomyCategory(nextEconCat);
    if (target === 'account') setAccountSubTab(nextAccTab);
    pushNavState(target, activeUnitId, nextTerrTab, nextAccTab, nextEconCat);
  };

  const handleSelectUnitAndOpenPortal = (unitId: string) => {
    setActiveUnitId(unitId);
    setSection('territories');
    setTerritorySubTab('overview');
    setPickerOpen(false);
    pushNavState('territories', unitId, 'overview', accountSubTab, economyCategory);
  };

  const handleOpenPicker = () => {
    setPickerOpen(true);
    window.history.pushState(
      {
        section,
        unitId: activeUnitId,
        territorySubTab,
        accountSubTab,
        economyCategory,
        modal: 'picker',
      },
      '',
      window.location.hash || '#/home'
    );
  };

  const handleUpdatePortalConfig = (unitId: string, patch: TerritorialPortalConfig) => {
    void persistToSupabaseTable(
      'administrative_units',
      {
        portal_theme: { accentColor: patch.accentColor, motto: patch.motto },
        ...(patch.featureFlags ? { feature_flags: patch.featureFlags } : {}),
        ...(patch.history ? { history_text: patch.history } : {}),
      },
      'PATCH',
      `?id=eq.${encodeURIComponent(unitId)}`
    );
    setUnits((prev) =>
      prev.map((u) =>
        u.id === unitId
          ? {
              ...u,
              portalConfig: {
                ...u.portalConfig,
                ...patch,
                featureFlags: {
                  ...u.portalConfig?.featureFlags,
                  ...patch.featureFlags,
                },
              },
            }
          : u
      )
    );
  };

  const handleAddContribution = (projectId: string, contribution: ProjectContributionRecord) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              contributorsCount: (p.contributions?.length || 0) + 1,
              contributions: [contribution, ...(p.contributions || [])],
            }
          : p
      )
    );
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
      : activeUnit.name.length > 16
      ? `${activeUnit.name.slice(0, 15)}…, ${activeUnit.countryIso2}`
      : `${activeUnit.name}, ${activeUnit.countryIso2}`;

  return (
    <div className="v6-shell">
      {/* BANDEAU D'ENVIRONNEMENT ULTRA-COMPACT (12 LANGUES + RTL + FAIBLE DÉBIT + SOMBRE) */}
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
              className={`v6-env-btn ${darkMode ? 'active' : ''}`}
              onClick={() => setDarkMode((v) => !v)}
              title="Basculer le thème clair / sombre"
            >
              {darkMode ? <Sun size={12} /> : <Moon size={12} />} {darkMode ? copy.light : copy.dark}
            </button>
          </div>
        </div>
      </div>

      {/* EN-TÊTE PRINCIPAL */}
      <header className="v6-header">
        <div className="v6-container v6-header-inner">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' }}
            aria-label="Retour à l'accueil NENYO"
          >
            <NenyoBrand compact />
          </button>

          <nav className="v6-nav-desktop" aria-label="Navigation principale">
            {[
              { id: 'home', label: copy.navHome },
              { id: 'territories', label: copy.navTerritories },
              { id: 'economy', label: copy.navMarket },
              { id: 'projects', label: copy.navProjects },
              { id: 'governance', label: copy.navObservatory },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`v6-nav-link ${section === item.id ? 'active' : ''}`}
                onClick={() => handleNavigate(item.id as AppSection)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="v6-header-actions">
            <button
              type="button"
              className="v6-territory-pill"
              onClick={handleOpenPicker}
              title="Changer de territoire (Préfecture, Commune, Canton, Village ou Pays)"
            >
              <MapPin size={14} /> {shortUnitLabel}
            </button>
            <button
              type="button"
              className="v19-launcher-btn"
              onClick={() => setLauncherOpen(true)}
              title="Ouvrir le lanceur d’applications NENYO"
              aria-label="Lanceur d’applications NENYO"
            >
              <LayoutGrid size={17} />
            </button>
            <button
              type="button"
              className="v6-account-btn"
              onClick={() => handleNavigate('account')}
              title={session.authenticated ? session.fullName : 'Mon compte & NENYO Family'}
            >
              <User size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* CONTENU PRINCIPAL */}
      <main className="v6-main">
        <div className="v6-container">
          {section === 'home' && (
            <>
              <ContinentalEcosystemHeader onNavigate={setSection} onOpenLauncher={() => setLauncherOpen(true)} />
              <HomePortalView
                lang={lang}
                units={units}
                activeUnit={activeUnit}
                liteMode={liteMode}
                searchQuery={searchQuery}
                projects={projects}
                listings={listings}
                onSearchChange={setSearchQuery}
                onNavigate={handleNavigate}
                onSelectUnit={handleSelectUnitAndOpenPortal}
                onOpenTerritoryPicker={handleOpenPicker}
              />
              <div style={{ marginTop: 14, display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="v6-btn v6-btn-ghost"
                  onClick={() => handleNavigate('directory')}
                >
                  Annuaire, Tontine &amp; Outils Pro →
                </button>
                <button
                  type="button"
                  className="v6-btn v6-btn-ghost"
                  onClick={() => handleNavigate('media')}
                >
                  Médias WebRadio / WebTV →
                </button>
                {session.authenticated && (session.role === 'admin_nenyo' || session.role === 'superviseur' || (session.role as string) === 'admin_local' || (session.role as string) === 'admin_delegate') && (
                  <button
                    type="button"
                    className="v6-btn v6-btn-primary"
                    onClick={() => handleNavigate('admin')}
                  >
                    Administration (/admin) →
                  </button>
                )}
              </div>
            </>
          )}

          {section === 'directory' && (
            <>
              <EcosystemLivingHub activeUnit={activeUnit} />
              <Suspense fallback={<div className="v6-card">Chargement du module…</div>}><CommunityCivicFintechHub territoryId={activeUnit.id} territoryName={activeUnit.name} /></Suspense>
              <Suspense fallback={<div className="v6-card">Chargement de NENYO Connect…</div>}><NenyoConnectHub territoryId={activeUnit.id} territoryName={activeUnit.name} /></Suspense>
              <Suspense fallback={<div className="v6-card">Chargement de NENYO Family…</div>}><NenyoFamilyGraphHub /></Suspense>
            </>
          )}

          {section === 'media' && (
            <Suspense fallback={<div className="v6-card">Chargement du Media Hub…</div>}><NenyoMediaHub territoryId={activeUnit.id} territoryName={activeUnit.name} /></Suspense>
          )}

          {section === 'admin' && session.authenticated && (session.role === 'admin_nenyo' || session.role === 'superviseur' || (session.role as string) === 'admin_local' || (session.role as string) === 'admin_delegate') && (
            <>
              <Suspense fallback={<div className="v6-card">Chargement de l’administration…</div>}><RoleDashboardsAndAdminHub
                units={units}
                countries={countries}
                projects={projects}
                listings={listings}
                alerts={alerts}
                onSelectUnit={handleSelectUnitAndOpenPortal}
              /></Suspense>
              <Suspense fallback={<div className="v6-card">Chargement de NENYO Studio…</div>}><NenyoStudioConsole /></Suspense>
              <Suspense fallback={<div className="v6-card">Chargement de l’éditeur de portail préconfiguré…</div>}><NenyoPreconfiguredPortalEditor territoryId={activeUnit.id} territoryName={activeUnit.name} territoryLevel={activeUnit.levelCode} /></Suspense>
              <Suspense fallback={<div className="v6-card">Chargement des délégations administratives…</div>}><NenyoDelegationManager /></Suspense>
              <Suspense fallback={<div className="v6-card">Chargement du moteur publicitaire éthique…</div>}><NenyoAdEngineConsole /></Suspense>
              <Suspense fallback={<div className="v6-card">Chargement de l’écosystème développeur…</div>}><DeveloperEcosystemHub /></Suspense>
              <Suspense fallback={<div className="v6-card">Chargement du référentiel…</div>}><ReferentielLayoutExplorer /></Suspense>
            </>
          )}

          {section === 'territories' && (
            <TerritoryExplorerView
              units={units}
              activeUnit={activeUnit}
              onSelectUnit={handleSelectUnitAndOpenPortal}
              onOpenTerritoryPicker={handleOpenPicker}
              onBackToHome={() => handleNavigate('home')}
              onUpdatePortalConfig={handleUpdatePortalConfig}
              onAddSubdivision={(u) => setUnits((prev) => [...prev, u])}
              projects={projects}
              listings={listings}
              events={events}
              mediaItems={mediaItems}
              resources={resources}
              needs={needs}
              alerts={alerts}
              onAddNeed={(n) => {
                setNeeds((prev) => [n, ...prev]);
                void persistToSupabaseTable('territorial_needs', {
                  id: n.id,
                  unit_id: n.unitId,
                  related_unit_ids: n.relatedUnitIds || [],
                  requester_name: n.requesterName,
                  requester_type: n.requesterType,
                  category: n.category,
                  title: n.title,
                  description: n.description,
                  budget_range: n.budgetRange || null,
                  urgency: n.urgency,
                  status: n.status,
                });
              }}
              onAddEvent={(ev) => {
                setEvents((prev) => [ev, ...prev]);
                void persistToSupabaseTable('territorial_events', {
                  id: ev.id,
                  unit_id: ev.unitId,
                  related_unit_ids: ev.relatedUnitIds || [],
                  title: ev.title,
                  category: ev.category,
                  date_label: ev.dateLabel,
                  location: ev.location,
                  organizer: ev.organizer,
                  summary: ev.summary,
                  attendees_count: ev.attendeesCount,
                });
              }}
              onAddMedia={(m) => {
                setMediaItems((prev) => [m, ...prev]);
                void persistToSupabaseTable('territorial_media', {
                  id: m.id,
                  unit_id: m.unitId,
                  related_unit_ids: m.relatedUnitIds || [],
                  title: m.title,
                  media_type: m.mediaType,
                  editorial_source: m.editorialSource,
                  author_or_station: m.authorOrStation,
                  summary: m.summary,
                });
              }}
              onRsvpEvent={(id) =>
                setEvents((prev) =>
                  prev.map((ev) => (ev.id === id ? { ...ev, attendeesCount: ev.attendeesCount + 1 } : ev))
                )
              }
              initialSubTab={territorySubTab}
              liteMode={liteMode}
              session={session}
              reports={reports}
              onReportCreated={(rep) => setReports((prev) => [rep, ...prev])}
              onOpenProjectSection={() => handleNavigate('projects')}
              onOpenEconomySection={() => handleNavigate('economy')}
              onOpenFamilySection={() => handleNavigate('account', 'family')}
            />
          )}

          {section === 'projects' && <ProjectLifecycleTracker projectTitle={`Programme prioritaire — ${activeUnit.name}`} isDemo />}
          {(section === 'economy' || section === 'projects') && (
            <EconomyAndProjectsView
              mode={section}
              lang={lang}
              initialMarketId={activeMarketId}
              onMarketUrlChange={(mktId) => {
                setActiveMarketId(mktId);
                window.history.pushState(
                  { section: 'economy', unitId: activeUnitId },
                  '',
                  buildHashForState('economy', activeUnitId, mktId)
                );
              }}
              units={units}
              activeUnit={activeUnit}
              activeCountry={activeCountry}
              initialCategory={economyCategory}
              searchQuery={searchQuery}
              liteMode={liteMode}
              session={session}
              projects={projects}
              listings={listings}
              onCreateProject={(p) => setProjects((prev) => [p, ...prev])}
              onAddContribution={handleAddContribution}
              onCreateListing={(l) => setListings((prev) => [l, ...prev])}
              paymentIntents={paymentIntents}
              onPaymentIntentCreated={(pi) => setPaymentIntents((prev) => [pi, ...prev])}
              marketRequests={marketRequests}
              onMarketRequestCreated={(mr) => setMarketRequests((prev) => [mr, ...prev])}
              onSelectUnit={handleSelectUnitAndOpenPortal}
            />
          )}

          {section === 'account' && (
            <>
              <CommunityAccountView
              session={session}
              onSessionChange={setSession}
              units={units}
              countries={countries}
              activeUnit={activeUnit}
              onSelectUnit={handleSelectUnitAndOpenPortal}
              onAddCountryAndUnit={(country, rootUnit) => {
                setCountries((prev) => [...prev, country]);
                setUnits((prev) => [...prev, rootUnit]);
                handleSelectUnitAndOpenPortal(rootUnit.id);
              }}
              communityPosts={communityPosts}
              onCreatePost={(post) => setCommunityPosts((prev) => [post, ...prev])}
              familyMembers={familyMembers}
              onAddFamilyMember={(m) => setFamilyMembers((prev) => [...prev, m])}
              projects={projects}
              listings={listings}
              paymentIntents={paymentIntents}
              marketRequests={marketRequests}
              initialSubTab={accountSubTab}
              />
              <Suspense fallback={<div className="v6-card">Chargement des espaces par profil…</div>}><NenyoPersonaWorkspaceHub territoryId={activeUnit.id} territoryName={activeUnit.name} /></Suspense>
              <Suspense fallback={<div className="v6-card">Chargement du Support &amp; Trust…</div>}><SupportTrustCenter territoryScope={activeUnit.id} /></Suspense>
            </>
          )}

          {section === 'governance' && (
            <>
              <GovernanceObservatoryView
                activeUnit={activeUnit}
                session={session}
                reports={reports}
                projects={projects}
                listings={listings}
                auditDecisions={auditDecisions}
                onSupervisorDecision={handleSupervisorDecision}
              />
              <Suspense fallback={<div className="v6-card">Chargement de NENYO Intelligence…</div>}><NenyoIntelligenceHub /></Suspense>
              {session.authenticated && (session.role === 'admin_nenyo' || session.role === 'superviseur' || (session.role as string) === 'admin_local' || (session.role as string) === 'admin_delegate') && (
                <Suspense fallback={<div className="v6-card">Chargement du référentiel…</div>}><ReferentielLayoutExplorer /></Suspense>
              )}
            </>
          )}
        </div>
      </main>

      {(section === 'home' || section === 'territories') && !standaloneMarket && (
        <SocialShareFeedbackBar activeTerritoryName={activeUnit?.name || 'NENYO'} activeTerritoryId={activeUnit?.id || 'africa'} />
      )}

      {/* PIED DE PAGE INSTITUTIONNEL MULTI-COLONNES */}
      <footer className="v6-footer" role="contentinfo">
        <div className="v6-container">
          <div className="ns-footer-swipe-hint">← Glisser pour voir FAQ &amp; Politiques →</div>
          <div className="ns-footer-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <NenyoBrand compact inverted />
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.55, maxWidth: 340 }}>
                Infrastructure numérique territoriale panafricaine reliant le village au continent : portails locaux, 12 marketplaces B2B/B2C avec RFQ, projets financés et observatoire. Propriété officielle de <strong style={{ color: '#e2e8f0' }}>HorizonXpert</strong>.
              </p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.7rem', padding: '3px 8px', borderRadius: 99, border: '1px solid #334155', color: '#cbd5e1' }}>FR · EN · PT · ES · AR</span>
                <span style={{ fontSize: '0.7rem', padding: '3px 8px', borderRadius: 99, border: '1px solid #334155', color: '#86efac' }}>PWA Hors-ligne</span>
              </div>
            </div>

            <div>
              <h4 className="ns-footer-col-title">Écosystème</h4>
              <div className="ns-footer-links">
                <button type="button" className="v6-link-btn" onClick={() => handleNavigate('territories')}>Portails territoriaux</button>
                <button type="button" className="v6-link-btn" onClick={() => handleNavigate('economy')}>12 Marketplaces B2B/B2C</button>
                <button type="button" className="v6-link-btn" onClick={() => handleNavigate('projects')}>Projets &amp; Impact</button>
                <button type="button" className="v6-link-btn" onClick={() => handleNavigate('account', 'family')}>NENYO Family</button>
                <button type="button" className="v6-link-btn" onClick={() => handleNavigate('governance')}>Observatoire &amp; Données</button>
              </div>
            </div>

            <div>
              <h4 className="ns-footer-col-title">Ressources &amp; Aide</h4>
              <div className="ns-footer-links">
                <button type="button" className="v6-link-btn" onClick={() => setLegalTab('faq')}>FAQ &amp; Centre d’aide</button>
                <button type="button" className="v6-link-btn" onClick={() => handleNavigate('directory')}>Annuaire &amp; Diaspora</button>
                <button type="button" className="v6-link-btn" onClick={() => handleNavigate('media')}>Médias &amp; Actualités</button>
                <button type="button" className="v6-link-btn" onClick={() => handleNavigate('account')}>Espace Vendeur / Pro</button>
                <a className="v6-link-btn" href="/sitemap.xml" style={{ textDecoration: 'none' }}>Plan du site (SEO)</a>
              </div>
            </div>

            <div>
              <h4 className="ns-footer-col-title">Politiques &amp; Légal</h4>
              <div className="ns-footer-links">
                <button type="button" className="v6-link-btn" onClick={() => setLegalTab('privacy')}>Confidentialité &amp; Données</button>
                <button type="button" className="v6-link-btn" onClick={() => setLegalTab('terms')}>Conditions d’utilisation (CGU)</button>
                <button type="button" className="v6-link-btn" onClick={() => setLegalTab('cookies')}>Cookies &amp; Stockage PWA</button>
                <button type="button" className="v6-link-btn" onClick={() => setLegalTab('kyc')}>Charte KYC &amp; Modération</button>
                <button type="button" className="v6-link-btn" onClick={() => setLegalTab('legal')}>Mentions légales</button>
              </div>
            </div>
          </div>

          <div className="ns-footer-bottom">
            <span>© {new Date().getFullYear()} NENYO · Propriété d’HorizonXpert · Tous droits réservés</span>
            <span>Version v38.1.0 · Indexation publique SEO &amp; OpenGraph</span>
          </div>
        </div>
      </footer>

      {/* BARRE DE NAVIGATION MOBILE (masquée dans les coques autonomes /site/... et /markets/<id>) */}
      {section !== 'territories' && !standaloneMarket && (
      <nav className="v6-bottom-nav" aria-label="Navigation mobile">
        {[
          { id: 'home', label: copy.navHome, Icon: Home },
          { id: 'territories', label: copy.navTerritories, Icon: Compass },
          { id: 'economy', label: copy.navMarket, Icon: ShoppingBag },
          { id: 'projects', label: copy.navProjects, Icon: FolderKanban },
          { id: 'account', label: copy.navAccount, Icon: User },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`v6-bottom-item ${section === id ? 'active' : ''}`}
            onClick={() => handleNavigate(id as AppSection)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      )}

      <NenyoSplashScreen />
      <PwaInstallPrompt />
      <LegalFaqModal openTab={legalTab} onSelectTab={setLegalTab} onClose={() => setLegalTab(null)} />
      <EcosystemAppLauncher
        open={launcherOpen}
        onClose={() => setLauncherOpen(false)}
        onNavigateSection={(sec) => {
          setStandaloneMarket(null);
          handleNavigate(sec);
        }}
        onOpenTerritory={(unitId) => {
          setStandaloneMarket(null);
          setActiveUnitId(unitId);
          handleNavigate('territories');
        }}
        onLaunchMarket={(marketId) => {
          setStandaloneMarket(marketId);
          handleNavigate('economy');
          try {
            window.history.pushState({}, '', `/markets/${marketId}`);
          } catch {
            // ignore
          }
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent('nenyo:open-market', { detail: { marketId } }));
          }, 50);
        }}
      />

      {/* MODALE DE SÉLECTION TERRITORIALE HIÉRARCHIQUE (4 NIVEAUX DANYI + PAYS) */}
      {pickerOpen && (
        <div className="v6-modal-backdrop" onClick={() => setPickerOpen(false)}>
          <div className="v6-modal" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '85vh', overflowY: 'auto' }}>
            <div className="v6-row-between" style={{ marginBottom: 12 }}>
              <h3 className="v6-h3">Choisir un portail territorial</h3>
              <button type="button" className="v6-icon-btn" onClick={() => setPickerOpen(false)} aria-label="Fermer">
                <X size={18} />
              </button>
            </div>
            <p className="v6-muted" style={{ fontSize: '0.82rem', marginBottom: 12 }}>
              Chaque Préfecture, Commune, Canton et Village possède sa propre vitrine dynamique.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {units.map((u) => {
                const indent =
                  u.levelCode === 'village'
                    ? 28
                    : u.levelCode === 'canton'
                    ? 22
                    : u.levelCode === 'commune'
                    ? 16
                    : u.levelCode === 'prefecture'
                    ? 12
                    : u.levelCode === 'region'
                    ? 8
                    : u.levelCode === 'country'
                    ? 4
                    : 0;
                return (
                  <button
                    key={u.id}
                    type="button"
                    className={`v6-subcard ${u.id === activeUnitId ? 'active' : ''}`}
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      marginLeft: indent,
                      borderColor: u.id === activeUnitId ? '#5B21B6' : undefined,
                      padding: '8px 12px',
                    }}
                    onClick={() => handleSelectUnitAndOpenPortal(u.id)}
                  >
                    <div className="v6-row-between">
                      <strong>{u.name}</strong>
                      <span className="v6-badge v6-badge-info">
                        {u.levelLabel} · {u.countryIso2}
                      </span>
                    </div>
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
