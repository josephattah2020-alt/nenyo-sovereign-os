import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ShieldCheck,
  ShieldAlert,
  Wallet,
  ShoppingBag,
  MapPin,
  BrainCircuit,
  Users,
  Fingerprint,
  Globe2,
  Wifi,
  WifiOff,
  FileCheck2,
  Repeat,
  Radio,
  Database,
  Building2,
  Sun,
  Moon,
  Home,
  QrCode,
} from 'lucide-react';
import {
  AdminAuditLog,
  B2BInvoice,
  BudgetProposal,
  CitizenProfile,
  CivicReport,
  CrowdequityDeal,
  CrowdfundingProject,
  EgovActRequest,
  FeatureFlagsMap,
  KybApplication,
  LangCode,
  LedgerEntry,
  LogisticsShipment,
  MarketplaceProduct,
  MediaBroadcast,
  ModuleKey,
  PaymentRail,
  ProofRecord,
  RfqRequest,
  SovereignInstance,
  TerritoryNode,
  TontineGroup,
  UxLevel,
  WalletTransaction,
  WorkspaceMode,
} from './types/nenyo';
import { I18N, LANGUAGES, ROLE_LABELS, UX_LEVEL_INFO } from './data/i18n';
import {
  INITIAL_DIRECTORIES,
  INITIAL_ENTITIES,
  INITIAL_INSTANCES,
  INITIAL_IOT_ASSETS,
  INITIAL_PROJECTS,
  INITIAL_PROOFS,
  INITIAL_REPORTS,
  INITIAL_TRANSACTIONS,
} from './data/territories';
import {
  DEFAULT_FEATURE_FLAGS_V2,
  INITIAL_BUDGET_PROPOSALS,
  INITIAL_CROWDEQUITY,
  INITIAL_EGOV_ACTS,
  INITIAL_GENEALOGY,
  INITIAL_MEDIA,
  INITIAL_TONTINES,
} from './data/v2Datasets';
import {
  INITIAL_LEDGER_ENTRIES,
  INITIAL_LOGISTICS_SHIPMENTS,
  INITIAL_MARKETPLACE_PRODUCTS,
  INITIAL_TERRITORY_NODES,
  INITIAL_VILLAGE_CHALLENGES,
  INITIAL_YIELD_ORACLE,
} from './data/v3TerritorialBackbone';
import { INITIAL_INFRASTRUCTURE_PASSPORTS, InfrastructurePassport } from './data/v5TosData';
import {
  INITIAL_ADMIN_AUDIT_LOGS,
  INITIAL_GOV_CONNECTORS,
  INITIAL_KYB_APPLICATIONS,
  INITIAL_RFQS,
} from './data/v4EcosystemData';
import { buildCitizenDid, formatFcfa, getOrCreateSovereignKeyPair, sha256Hex } from './services/cryptoEngine';
import { loadState, saveState } from './services/storageEngine';
import { enqueueOfflineMutation, listPendingMutations } from './services/offlineSyncEngine';
import { NenyoBrand } from './components/NenyoBrand';
import { RuralInclusionMode } from './components/RuralInclusionMode';
import { TerritorialNavigator } from './components/TerritorialNavigator';
import { LandingHomeView } from './components/LandingHomeView';

const CrowdfundingProofModule = lazy(() =>
  import('./components/CrowdfundingProofModule').then((m) => ({ default: m.CrowdfundingProofModule }))
);
const WalletMobileMoneyModule = lazy(() =>
  import('./components/WalletMobileMoneyModule').then((m) => ({ default: m.WalletMobileMoneyModule }))
);
const AlibabaMarketplaceModule = lazy(() =>
  import('./components/AlibabaMarketplaceModule').then((m) => ({ default: m.AlibabaMarketplaceModule }))
);
const AdminControlCenter = lazy(() =>
  import('./components/AdminControlCenter').then((m) => ({ default: m.AdminControlCenter }))
);
const GovEcosystemHubModule = lazy(() =>
  import('./components/GovEcosystemHubModule').then((m) => ({ default: m.GovEcosystemHubModule }))
);
const InfrastructurePassportModule = lazy(() =>
  import('./components/InfrastructurePassportModule').then((m) => ({ default: m.InfrastructurePassportModule }))
);
const CivicReportSigModule = lazy(() =>
  import('./components/CivicReportSigModule').then((m) => ({ default: m.CivicReportSigModule }))
);
const EgovParticipatoryModule = lazy(() =>
  import('./components/EgovParticipatoryModule').then((m) => ({ default: m.EgovParticipatoryModule }))
);
const CommunityFinanceModule = lazy(() =>
  import('./components/CommunityFinanceModule').then((m) => ({ default: m.CommunityFinanceModule }))
);
const ObservatoryAiModule = lazy(() =>
  import('./components/ObservatoryAiModule').then((m) => ({ default: m.ObservatoryAiModule }))
);
const CultureMediaModule = lazy(() =>
  import('./components/CultureMediaModule').then((m) => ({ default: m.CultureMediaModule }))
);
const DirectoriesBridgeModule = lazy(() =>
  import('./components/DirectoriesBridgeModule').then((m) => ({ default: m.DirectoriesBridgeModule }))
);
const CitizenIdentityModule = lazy(() =>
  import('./components/CitizenIdentityModule').then((m) => ({ default: m.CitizenIdentityModule }))
);
const ReplicatorGovernanceModule = lazy(() =>
  import('./components/ReplicatorGovernanceModule').then((m) => ({ default: m.ReplicatorGovernanceModule }))
);

const NAV_ICONS: Record<ModuleKey, React.ReactNode> = {
  dashboard: <LayoutDashboard size={15} />,
  admin_center: <ShieldAlert size={15} />,
  marketplace: <ShoppingBag size={15} />,
  gov_hub: <Building2 size={15} />,
  crowdfunding: <ShieldCheck size={15} />,
  wallet: <Wallet size={15} />,
  infrastructure: <QrCode size={15} />,
  sig_reports: <MapPin size={15} />,
  egov: <FileCheck2 size={15} />,
  community_finance: <Repeat size={15} />,
  observatory_ai: <BrainCircuit size={15} />,
  culture_media: <Radio size={15} />,
  directories: <Users size={15} />,
  identity: <Fingerprint size={15} />,
  replicator: <Globe2 size={15} />,
};

export function App() {
  const [lang, setLang] = useState<LangCode>(() => loadState('lang_v4', 'fr'));
  const [uxLevel, setUxLevel] = useState<UxLevel>(() => loadState('uxLevel_v4', 3));
  const [workspace, setWorkspace] = useState<WorkspaceMode>('citizen_territory');
  const [showLanding, setShowLanding] = useState<boolean>(true);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadState<'light' | 'dark'>('theme_v4', 'light'));
  const [activeTab, setActiveTab] = useState<ModuleKey>('dashboard');
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  const [instances, setInstances] = useState<SovereignInstance[]>(() => loadState('instances_v4', INITIAL_INSTANCES));
  const [activeInstanceId, setActiveInstanceId] = useState<string>(() => loadState('activeInstanceId_v4', INITIAL_INSTANCES[0].id));
  const [territoryNodes, setTerritoryNodes] = useState<TerritoryNode[]>(() => loadState('territoryNodes_v4', INITIAL_TERRITORY_NODES));
  const [selectedNodeId, setSelectedNodeId] = useState<string>('node-danyi');

  const [projects, setProjects] = useState<CrowdfundingProject[]>(() => loadState('projects_v4', INITIAL_PROJECTS));
  const [proofs, setProofs] = useState<ProofRecord[]>(() => loadState('proofs_v4', INITIAL_PROOFS));
  const [reports, setReports] = useState<CivicReport[]>(() => loadState('reports_v4', INITIAL_REPORTS));
  const [transactions, setTransactions] = useState<WalletTransaction[]>(() => loadState('transactions_v4', INITIAL_TRANSACTIONS));
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>(() => loadState('ledger_v4', INITIAL_LEDGER_ENTRIES));
  const [products, setProducts] = useState<MarketplaceProduct[]>(() => loadState('products_v4', INITIAL_MARKETPLACE_PRODUCTS));
  const [rfqs, setRfqs] = useState<RfqRequest[]>(() => loadState('rfqs_v4', INITIAL_RFQS));
  const [shipments, setShipments] = useState<LogisticsShipment[]>(() => loadState('shipments_v4', INITIAL_LOGISTICS_SHIPMENTS));
  const [invoices, setInvoices] = useState<B2BInvoice[]>(() => loadState('invoices_v4', []));
  const [kybApps, setKybApps] = useState<KybApplication[]>(() => loadState('kyb_v4', INITIAL_KYB_APPLICATIONS));
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>(() => loadState('audit_v4', INITIAL_ADMIN_AUDIT_LOGS));
  const [passports, setPassports] = useState<InfrastructurePassport[]>(() => loadState('infra_passports_v5', INITIAL_INFRASTRUCTURE_PASSPORTS));
  const [liteMode, setLiteMode] = useState<boolean>(() => loadState('nenyo_lite_v5', false));

  const [egovActs, setEgovActs] = useState<EgovActRequest[]>(() => loadState('egovActs_v4', INITIAL_EGOV_ACTS));
  const [budgetProposals, setBudgetProposals] = useState<BudgetProposal[]>(() => loadState('budgetProposals_v4', INITIAL_BUDGET_PROPOSALS));
  const [tontines, setTontines] = useState<TontineGroup[]>(() => loadState('tontines_v4', INITIAL_TONTINES));
  const [deals, setDeals] = useState<CrowdequityDeal[]>(() => loadState('deals_v4', INITIAL_CROWDEQUITY));
  const [broadcasts, setBroadcasts] = useState<MediaBroadcast[]>(() => loadState('broadcasts_v4', INITIAL_MEDIA));
  const [flags, setFlags] = useState<FeatureFlagsMap>(() => ({ ...DEFAULT_FEATURE_FLAGS_V2, ...loadState('flags_v4', DEFAULT_FEATURE_FLAGS_V2) }));
  const [profile, setProfile] = useState<CitizenProfile>(() =>
    loadState('profile_v4', {
      did: buildCitizenDid('TG', 'contact@nenyo.africa'),
      fullName: 'Architecte & Préfet Pilote — Danyi',
      email: 'contact@nenyo.africa',
      role: 'prefect',
      kycLevel: 3,
      trustScore: 88,
      trustBreakdown: { genealogyTreePoints: 18, villageAnchorPoints: 26, cantonChiefValidationPoints: 44 },
      impactPoints: 420,
      territoryName: 'Préfecture de Danyi',
      scopeLtree: 'af.wa.tg.plateaux.danyi',
      authenticated: true,
      passkeyEnrolled: false,
      publicKeyFingerprint: 'init-ecdsa-p256',
      authProvider: 'local',
    })
  );
  const [toast, setToast] = useState('');

  useEffect(() => saveState('lang_v4', lang), [lang]);
  useEffect(() => saveState('uxLevel_v4', uxLevel), [uxLevel]);
  useEffect(() => saveState('instances_v4', instances), [instances]);
  useEffect(() => saveState('activeInstanceId_v4', activeInstanceId), [activeInstanceId]);
  useEffect(() => saveState('territoryNodes_v4', territoryNodes), [territoryNodes]);
  useEffect(() => saveState('projects_v4', projects), [projects]);
  useEffect(() => saveState('proofs_v4', proofs), [proofs]);
  useEffect(() => saveState('reports_v4', reports), [reports]);
  useEffect(() => saveState('transactions_v4', transactions), [transactions]);
  useEffect(() => saveState('ledger_v4', ledgerEntries), [ledgerEntries]);
  useEffect(() => saveState('products_v4', products), [products]);
  useEffect(() => saveState('rfqs_v4', rfqs), [rfqs]);
  useEffect(() => saveState('shipments_v4', shipments), [shipments]);
  useEffect(() => saveState('invoices_v4', invoices), [invoices]);
  useEffect(() => saveState('kyb_v4', kybApps), [kybApps]);
  useEffect(() => saveState('audit_v4', auditLogs), [auditLogs]);
  useEffect(() => saveState('infra_passports_v5', passports), [passports]);
  useEffect(() => {
    saveState('nenyo_lite_v5', liteMode);
    document.documentElement.setAttribute('data-lite', liteMode ? 'true' : 'false');
  }, [liteMode]);
  useEffect(() => saveState('egovActs_v4', egovActs), [egovActs]);
  useEffect(() => saveState('budgetProposals_v4', budgetProposals), [budgetProposals]);
  useEffect(() => saveState('tontines_v4', tontines), [tontines]);
  useEffect(() => saveState('deals_v4', deals), [deals]);
  useEffect(() => saveState('broadcasts_v4', broadcasts), [broadcasts]);
  useEffect(() => saveState('flags_v4', flags), [flags]);
  useEffect(() => saveState('profile_v4', profile), [profile]);

  const refreshSyncCount = () => {
    listPendingMutations().then((items) => setPendingSyncCount(items.length));
  };

  useEffect(() => {
    refreshSyncCount();
    getOrCreateSovereignKeyPair().then((kp) => {
      setProfile((prev) => ({ ...prev, publicKeyFingerprint: kp.publicKeyFingerprint }));
    });
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const trackMutation = async (entity: string, action: string, payload: Record<string, unknown>) => {
    await enqueueOfflineMutation(entity, action, payload);
    refreshSyncCount();
  };

  const appendAudit = async (action: string, target: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const hash = await sha256Hex(`${profile.did}|${action}|${target}|${now}`);
    const entry: AdminAuditLog = {
      id: `aud-${Date.now().toString(36)}`,
      actorName: profile.fullName,
      actorRole: ROLE_LABELS[profile.role].label,
      scopeLtree: profile.scopeLtree || 'af.wa.tg.plateaux.danyi',
      action,
      target,
      timestamp: now,
      sha256: hash.slice(0, 48),
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const postDoubleEntry = (tx: WalletTransaction) => {
    const newEntries: LedgerEntry[] = [
      {
        id: `led-d-${Date.now().toString(36)}`,
        txRef: tx.id,
        accountCode: `1010-ESCROW-${activeInstance.countryCode}`,
        side: 'DEBIT',
        amount: tx.grossAmount,
        currency: tx.currency,
        label: `${tx.rail} — ${tx.label}`,
        timestamp: tx.timestamp,
      },
      {
        id: `led-c1-${Date.now().toString(36)}`,
        txRef: tx.id,
        accountCode: `2010-NET-${tx.type.toUpperCase()}`,
        side: 'CREDIT',
        amount: tx.netAmount,
        currency: tx.currency,
        label: `Allocation nette — ${tx.label}`,
        timestamp: tx.timestamp,
      },
    ];
    if (tx.feeAmount > 0) {
      newEntries.push({
        id: `led-c2-${Date.now().toString(36)}`,
        txRef: tx.id,
        accountCode: '7010-FEES-NENYO',
        side: 'CREDIT',
        amount: tx.feeAmount,
        currency: tx.currency,
        label: 'Commission infrastructure NENYO',
        timestamp: tx.timestamp,
      });
    }
    setLedgerEntries((prev) => [...newEntries, ...prev]);
  };

  const switchWorkspace = (mode: WorkspaceMode) => {
    setWorkspace(mode);
    if (mode === 'citizen_territory') setActiveTab('dashboard');
    if (mode === 'marketplace_pro') setActiveTab('marketplace');
    if (mode === 'admin_governance') setActiveTab('admin_center');
    if (mode === 'gov_ecosystem') setActiveTab('gov_hub');
  };

  const activeInstance = instances.find((i) => i.id === activeInstanceId) || instances[0];
  const t = I18N[lang];
  const instProjects = projects.filter((p) => p.instanceId === activeInstance.id);
  const instReports = reports.filter((r) => r.instanceId === activeInstance.id);
  const totalRaised = instProjects.reduce((s, p) => s + p.raisedAmount, 0);
  const totalBeneficiaries = instProjects.reduce((s, p) => s + p.beneficiaries, 0);

  const handleContribute = async (projectId: string, amount: number, rail: PaymentRail) => {
    const prj = projects.find((p) => p.id === projectId);
    if (!prj) return;
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, raisedAmount: p.raisedAmount + amount } : p)));
    const fee = Math.round(amount * 0.03);
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const receiptSha256 = await sha256Hex(`${projectId}|${amount}|${rail}|${now}`);
    const tx: WalletTransaction = {
      id: `tx-${Date.now().toString(36)}`,
      instanceId: activeInstance.id,
      type: 'contribution',
      rail,
      label: `Contribution Escrow — ${prj.title}`,
      grossAmount: amount,
      feeAmount: fee,
      netAmount: amount - fee,
      currency: activeInstance.currency,
      receiptSha256,
      timestamp: now,
    };
    setTransactions((prev) => [tx, ...prev]);
    postDoubleEntry(tx);
    setProfile((p) => ({ ...p, impactPoints: p.impactPoints + 25 }));
    await trackMutation('wallet_transactions', 'insert', tx as unknown as Record<string, unknown>);
    notify(`Contribution ${formatFcfa(amount, activeInstance.currency)} scellée en Escrow partie double.`);
  };

  const handleQuickUssdReport = async (cat: string) => {
    const now = new Date().toISOString();
    const sha256 = await sha256Hex(`ussd|${cat}|${now}`);
    const rep: CivicReport = {
      id: `rep-${Date.now().toString(36)}`,
      instanceId: activeInstance.id,
      entityName: activeInstance.pilotRegion,
      category: cat === 'Eau/Forage' ? 'Eau/Forage' : 'Route',
      severity: 'high',
      title: `Signalement USSD *855# (${cat})`,
      description: 'Transmis hors-ligne via passerelle USSD rurale NENYO.',
      isAnonymous: false,
      reporterLabel: 'Citoyen USSD (*855#)',
      lat: activeInstance.centerLat,
      lng: activeInstance.centerLng,
      sha256,
      status: 'ouvert',
      createdAt: now,
    };
    setReports((prev) => [rep, ...prev]);
    await trackMutation('civic_reports', 'insert', rep as unknown as Record<string, unknown>);
  };

  const handleActivateNode = async (nodeId: string) => {
    setTerritoryNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId
          ? { ...n, lifecycleStatus: 'ACTIVE', scorecard: n.scorecard || 80, budgetFcfa: n.budgetFcfa || 75000000, projectsCount: n.projectsCount || 1 }
          : n
      )
    );
    const target = territoryNodes.find((n) => n.id === nodeId);
    await appendAudit('ACTIVATION TERRITOIRE ACTIVE', target?.name || nodeId);
    notify(`Territoire « ${target?.name || nodeId} » activé en mode ACTIVE et journalisé SHA-256.`);
  };

  const visibleModules = (Object.keys(NAV_ICONS) as ModuleKey[]).filter((m) => flags[m]);

  return (
    <div className="nenyo-shell">
      <header className="nenyo-topbar">
        <NenyoBrand tagline={t.tagline} onClick={() => setShowLanding(true)} />

        <div className="nenyo-controls">
          <span className={`badge ${isOnline ? 'badge-emerald' : 'badge-orange'}`}>
            {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
            {isOnline ? t.onlineLive : t.offlineReady}
          </span>

          <button
            className="badge badge-violet"
            style={{ cursor: 'pointer' }}
            onClick={() => setActiveTab('replicator')}
            title="File de synchronisation IndexedDB -> PostgreSQL"
          >
            <Database size={12} /> Sync: {pendingSyncCount}
          </button>

          <select className="nenyo-select" value={activeInstance.id} onChange={(e) => setActiveInstanceId(e.target.value)} aria-label="Territoire">
            {instances.map((inst) => (
              <option key={inst.id} value={inst.id}>
                {inst.flag} {inst.countryCode} — {inst.pilotRegion}
              </option>
            ))}
          </select>

          <select className="nenyo-select" value={lang} onChange={(e) => setLang(e.target.value as LangCode)} aria-label="Langue">
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native}
              </option>
            ))}
          </select>

          <button
            className={`btn ${liteMode ? 'btn-emerald' : 'btn-ghost'}`}
            style={{ padding: '6px 10px', fontSize: '0.78rem' }}
            onClick={() => setLiteMode((prev) => !prev)}
            title="Mode NENYO Lite — Faible consommation de données (2G/3G rural)"
          >
            {liteMode ? '⚡ Lite ON' : '📶 Lite'}
          </button>

          <button
            className="btn btn-ghost"
            style={{ padding: '6px 10px', fontSize: '0.8rem' }}
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            title="Basculer Thème Clair / Sombre"
          >
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
            {theme === 'light' ? 'Sombre' : 'Clair'}
          </button>

          <div className="nenyo-ux-pills" role="group" aria-label="Niveau UX">
            {([1, 2, 3, 4] as UxLevel[]).map((lvl) => (
              <button
                key={lvl}
                className={`nenyo-ux-pill ${uxLevel === lvl ? 'active' : ''}`}
                onClick={() => setUxLevel(lvl)}
                title={`${UX_LEVEL_INFO[lvl].title} — ${UX_LEVEL_INFO[lvl].subtitle}`}
              >
                N{lvl}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Sélecteur d'Espaces / Portails de l'Écosystème Continental */}
      <div
        style={{
          marginTop: 12,
          padding: '8px 10px',
          borderRadius: 14,
          background: 'var(--nenyo-surface-soft)',
          border: '1px solid rgba(110,231,183,0.22)',
          display: 'flex',
          gap: 8,
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`btn ${showLanding ? 'btn-violet' : 'btn-ghost'}`}
            style={{ padding: '7px 12px', fontSize: '0.8rem' }}
            onClick={() => setShowLanding(true)}
          >
            <Home size={14} /> Accueil &amp; Vitrine
          </button>
          <button
            className={`btn ${!showLanding && workspace === 'citizen_territory' ? 'btn-emerald' : 'btn-ghost'}`}
            style={{ padding: '7px 12px', fontSize: '0.8rem' }}
            onClick={() => switchWorkspace('citizen_territory')}
          >
            🌍 1. Portail Territoire (Danyi-First)
          </button>
          <button
            className={`btn ${!showLanding && workspace === 'marketplace_pro' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ padding: '7px 12px', fontSize: '0.8rem' }}
            onClick={() => switchWorkspace('marketplace_pro')}
          >
            🛒 2. Marketplace Internationale B2B/B2C &amp; Seller Center
          </button>
          <button
            className={`btn ${!showLanding && workspace === 'admin_governance' ? 'btn-violet' : 'btn-ghost'}`}
            style={{ padding: '7px 12px', fontSize: '0.8rem' }}
            onClick={() => switchWorkspace('admin_governance')}
          >
            🏛️ 3. Espaces d’Administration Multi-Niveaux
          </button>
          <button
            className={`btn ${!showLanding && workspace === 'gov_ecosystem' ? 'btn-emerald' : 'btn-ghost'}`}
            style={{ padding: '7px 12px', fontSize: '0.8rem' }}
            onClick={() => switchWorkspace('gov_ecosystem')}
          >
            🔗 4. Hub Écosystèmes Gouvernementaux &amp; X-Road
          </button>
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--nenyo-muted)' }}>
          Rôle actif : <strong style={{ color: 'var(--nenyo-emerald)' }}>{ROLE_LABELS[profile.role].label}</strong>
        </span>
      </div>

      {toast && (
        <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 12, background: 'rgba(0, 150, 110, 0.25)', border: '1px solid #00966E', fontSize: '0.88rem', fontWeight: 600 }}>
          ✅ {toast}
        </div>
      )}

      {showLanding ? (
        <div style={{ marginTop: 18 }}>
          <LandingHomeView
            onOpenTerritory={(mod) => {
              setShowLanding(false);
              setWorkspace('citizen_territory');
              setActiveTab(mod || 'dashboard');
            }}
            onOpenMarketplace={() => switchWorkspace('marketplace_pro')}
            onOpenAdmin={() => switchWorkspace('admin_governance')}
            onOpenGovHub={() => switchWorkspace('gov_ecosystem')}
            onOpenDomain={(ws, mod) => {
              setShowLanding(false);
              setWorkspace(ws);
              setActiveTab(mod);
            }}
            liveCollectedFcfa={totalRaised}
            liveOrdersCount={invoices.length + shipments.length}
            liveProofsCount={proofs.length}
            passportsCount={passports.length}
          />
        </div>
      ) : (
        <>
          <nav className="nenyo-nav">
            {visibleModules.map((mod) => (
              <button key={mod} className={`nenyo-nav-btn ${activeTab === mod ? 'active' : ''}`} onClick={() => setActiveTab(mod)}>
                {NAV_ICONS[mod]} {t.nav[mod]}
              </button>
            ))}
          </nav>

      {uxLevel === 1 && activeTab === 'dashboard' ? (
        <RuralInclusionMode
          lang={lang}
          instance={activeInstance}
          onNavigate={(mod) => {
            setUxLevel(2);
            setActiveTab(mod);
          }}
          onQuickReport={handleQuickUssdReport}
        />
      ) : (
        <Suspense fallback={<div className="card">Chargement du portail souverain...</div>}>
          {activeTab === 'dashboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <TerritorialNavigator
                nodes={territoryNodes}
                selectedNodeId={selectedNodeId}
                currency={activeInstance.currency}
                onSelectNode={setSelectedNodeId}
                onActivateNode={handleActivateNode}
              />

              <div className="grid-4">
                <div className="card">
                  <div className="kpi-label">Fonds Escrow Mobilisés</div>
                  <div className="kpi-value">{formatFcfa(totalRaised, activeInstance.currency)}</div>
                  <div className="kpi-sub">Grand-Livre Partie Double • SROI 10,8x</div>
                </div>
                <div className="card">
                  <div className="kpi-label">Marketplace B2B/B2C</div>
                  <div className="kpi-value">{products.length} offres • {rfqs.length} RFQ</div>
                  <div className="kpi-sub">Trade Assurance + NIF/RCCM/QR</div>
                </div>
                <div className="card">
                  <div className="kpi-label">Passerelles Gov X-Road</div>
                  <div className="kpi-value">{INITIAL_GOV_CONNECTORS.length} institutions</div>
                  <div className="kpi-sub">Togo • CEDEAO • Mali • ZLECAf • BAD</div>
                </div>
                <div className="card">
                  <div className="kpi-label">Citoyens &amp; Trust Score</div>
                  <div className="kpi-value">{totalBeneficiaries.toLocaleString('fr-FR')}</div>
                  <div className="kpi-sub">Trust {profile.trustScore}/100 • {instReports.length} alertes SIG</div>
                </div>
              </div>

              <CrowdfundingProofModule
                instance={activeInstance}
                projects={projects}
                proofs={proofs}
                signerDid={profile.did}
                onContribute={handleContribute}
                onAddProof={async (pr) => {
                  setProofs((prev) => [pr, ...prev]);
                  setProfile((p) => ({ ...p, impactPoints: p.impactPoints + 15 }));
                  await trackMutation('proof_of_impact_ledger', 'insert', pr as unknown as Record<string, unknown>);
                  notify('Preuve scellée SHA-256 + ECDSA + Consensus 3 Nœuds.');
                }}
                onVerifyProof={(id) =>
                  setProofs((prev) => prev.map((p) => (p.id === id ? { ...p, verifications: p.verifications + 1 } : p)))
                }
              />
            </div>
          )}

          {activeTab === 'admin_center' && (
            <AdminControlCenter
              instance={activeInstance}
              projects={projects}
              proofs={proofs}
              reports={reports}
              egovActs={egovActs}
              kybApps={kybApps}
              auditLogs={auditLogs}
              territoryNodes={territoryNodes}
              onReleaseMilestone={async (projectId, milestoneId) => {
                setProjects((prev) =>
                  prev.map((p) =>
                    p.id === projectId
                      ? { ...p, milestones: p.milestones.map((m) => (m.id === milestoneId ? { ...m, status: 'released' } : m)) }
                      : p
                  )
                );
                await appendAudit('DÉBLOCAGE TRANCHE ESCROW', `${projectId} / ${milestoneId}`);
                notify('Tranche Escrow débloquée et scellée dans le journal d’audit SHA-256.');
              }}
              onCosignProofNode={async (proofId, nodeKey) => {
                setProofs((prev) =>
                  prev.map((pr) =>
                    pr.id === proofId
                      ? {
                          ...pr,
                          verifications: pr.verifications + 1,
                          validatorNodes: {
                            nenyo: true,
                            universiteLome: pr.validatorNodes?.universiteLome || nodeKey === 'universiteLome',
                            prefectureDanyi: pr.validatorNodes?.prefectureDanyi || nodeKey === 'prefectureDanyi',
                          },
                        }
                      : pr
                  )
                );
                await appendAudit('CO-SIGNATURE 3-NŒUDS', `${proofId} (${nodeKey})`);
                notify(`Co-signature ${nodeKey} scellée sur la preuve Proof-of-Impact.`);
              }}
              onReviewKyb={async (kybId, decision) => {
                setKybApps((prev) => prev.map((k) => (k.id === kybId ? { ...k, status: decision } : k)));
                await appendAudit(`KYB ${decision}`, kybId);
                notify(`Demande KYB ${kybId} marquée ${decision}.`);
              }}
              onUpdateReportStatus={async (id, status) => {
                setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
                await appendAudit(`SIGNALEMENT SIG -> ${status.toUpperCase()}`, id);
                notify(`Signalement ${id} mis à jour : ${status}.`);
              }}
              onApproveEgovAct={async (actId) => {
                setEgovActs((prev) => prev.map((a) => (a.id === actId ? { ...a, status: 'signé_numérique' } : a)));
                await appendAudit('SIGNATURE ACTE ÉTAT CIVIL', actId);
                notify(`Acte ${actId} contresigné ECDSA par la Mairie.`);
              }}
              onActivateTerritory={handleActivateNode}
            />
          )}

          {activeTab === 'marketplace' && (
            <AlibabaMarketplaceModule
              instance={activeInstance}
              products={products}
              rfqs={rfqs}
              shipments={shipments}
              invoices={invoices}
              onAddProduct={(prod) => {
                setProducts((prev) => [prod, ...prev]);
                notify(`Produit « ${prod.title} » publié dans le catalogue international B2B/B2C.`);
              }}
              onCheckoutOrder={async (inv, shp, rail) => {
                setInvoices((prev) => [inv, ...prev]);
                setShipments((prev) => [shp, ...prev]);
                const tx: WalletTransaction = {
                  id: `tx-${Date.now().toString(36)}`,
                  instanceId: activeInstance.id,
                  type: 'marketplace',
                  rail,
                  label: `Trade Assurance Escrow — ${inv.invoiceNumber}`,
                  grossAmount: inv.totalTtc,
                  feeAmount: Math.round(inv.totalTtc * 0.01),
                  netAmount: inv.totalTtc - Math.round(inv.totalTtc * 0.01),
                  currency: inv.currency,
                  receiptSha256: inv.sha256,
                  timestamp: inv.createdAt,
                };
                setTransactions((prev) => [tx, ...prev]);
                postDoubleEntry(tx);
                await trackMutation('trade_orders_escrow', 'insert', inv as unknown as Record<string, unknown>);
                notify(`Commande Trade Assurance ${inv.invoiceNumber} payée (${rail}) + expédition ${shp.trackingCode} créée.`);
              }}
              onCreateRfq={(rfq) => {
                setRfqs((prev) => [rfq, ...prev]);
                notify(`Appel d’offres RFQ « ${rfq.title} » diffusé aux coopératives certifiées.`);
              }}
              onAddRfqQuote={(rfqId, sellerName, unitPrice, leadDays, notes) => {
                setRfqs((prev) =>
                  prev.map((r) =>
                    r.id === rfqId
                      ? {
                          ...r,
                          status: 'QUOTED',
                          quotes: [
                            ...r.quotes,
                            {
                              id: `q-${Date.now().toString(36)}`,
                              sellerName,
                              sellerNif: 'TG-NIF-100084921',
                              unitPriceFcfa: unitPrice,
                              totalPriceFcfa: unitPrice * 1000,
                              leadTimeDays: leadDays,
                              notes,
                              accepted: false,
                            },
                          ],
                        }
                      : r
                  )
                );
                notify('Devis vendeur soumis sur l’appel d’offres RFQ.');
              }}
              onAcceptRfqQuote={(rfqId, quoteId) => {
                setRfqs((prev) =>
                  prev.map((r) =>
                    r.id === rfqId
                      ? { ...r, status: 'AWARDED', quotes: r.quotes.map((q) => ({ ...q, accepted: q.id === quoteId })) }
                      : r
                  )
                );
                notify('Devis RFQ accepté ! Contrat Escrow Trade Assurance prêt.');
              }}
              onAdvanceShipment={(shipmentId) => {
                const order: LogisticsShipment['status'][] = ['Collecté', 'En transit', 'Douane / Hub', 'Livré'];
                setShipments((prev) =>
                  prev.map((s) => {
                    if (s.id !== shipmentId) return s;
                    const idx = order.indexOf(s.status);
                    return { ...s, status: order[Math.min(order.length - 1, idx + 1)] };
                  })
                );
                notify('Étape logistique mise à jour.');
              }}
            />
          )}

          {activeTab === 'gov_hub' && <GovEcosystemHubModule connectors={INITIAL_GOV_CONNECTORS} />}

          {activeTab === 'crowdfunding' && (
            <CrowdfundingProofModule
              instance={activeInstance}
              projects={projects}
              proofs={proofs}
              signerDid={profile.did}
              onContribute={handleContribute}
              onAddProof={async (pr) => {
                setProofs((prev) => [pr, ...prev]);
                await trackMutation('proof_of_impact_ledger', 'insert', pr as unknown as Record<string, unknown>);
                notify('Preuve scellée SHA-256 + ECDSA + Consensus 3 Nœuds.');
              }}
              onVerifyProof={(id) =>
                setProofs((prev) => prev.map((p) => (p.id === id ? { ...p, verifications: p.verifications + 1 } : p)))
              }
            />
          )}

          {activeTab === 'wallet' && (
            <WalletMobileMoneyModule
              instance={activeInstance}
              transactions={transactions}
              ledgerEntries={ledgerEntries}
              trustScore={profile.trustScore}
              onAddTransaction={async (tx) => {
                setTransactions((prev) => [tx, ...prev]);
                postDoubleEntry(tx);
                await trackMutation('wallet_transactions', 'insert', tx as unknown as Record<string, unknown>);
                notify(`Reçu SHA-256 (${tx.rail}) écrit au Grand-Livre en partie double.`);
              }}
            />
          )}

          {activeTab === 'infrastructure' && (
            <InfrastructurePassportModule
              passports={passports}
              currency={activeInstance.currency}
              onReportIncident={async (passportId, note) => {
                setPassports((prev) =>
                  prev.map((p) =>
                    p.passportId === passportId
                      ? { ...p, status: 'Maintenance requise', incidentsCount: p.incidentsCount + 1, lastMaintenance: note }
                      : p
                  )
                );
                await appendAudit('SIGNALEMENT PANNE INFRASTRUCTURE', `${passportId} — ${note}`);
                notify(`Panne enregistrée sur le passeport ${passportId}.`);
              }}
              onAddFieldSurvey={async (item) => {
                setPassports((prev) => [item, ...prev]);
                await trackMutation('infrastructure_passports', 'insert', item as unknown as Record<string, unknown>);
                await appendAudit('RELEVÉ NENYO FIELD', `${item.passportId} (${item.name})`);
                notify(`Relevé NENYO Field enregistré : ${item.passportId} (Déclaratif Terrain).`);
              }}
            />
          )}

          {activeTab === 'sig_reports' && (
            <CivicReportSigModule
              instance={activeInstance}
              projects={projects}
              reports={reports}
              iotAssets={INITIAL_IOT_ASSETS}
              onAddReport={async (r) => {
                setReports((prev) => [r, ...prev]);
                setProfile((p) => ({ ...p, impactPoints: p.impactPoints + 10 }));
                await trackMutation('civic_reports', 'insert', r as unknown as Record<string, unknown>);
                notify(r.isAnonymous ? 'Alerte anonyme chiffrée AES-256-GCM publiée.' : 'Signalement SIG Satellite scellé.');
              }}
              onUpdateReportStatus={(id, status) =>
                setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))
              }
            />
          )}

          {activeTab === 'egov' && (
            <EgovParticipatoryModule
              instance={activeInstance}
              profile={profile}
              acts={egovActs}
              proposals={budgetProposals}
              onCreateAct={async (act) => {
                setEgovActs((prev) => [act, ...prev]);
                await trackMutation('egov_civil_acts', 'insert', act as unknown as Record<string, unknown>);
                notify('Acte numérique signé ECDSA généré.');
              }}
              onVoteProposal={async (propId) => {
                setBudgetProposals((prev) =>
                  prev.map((p) => (p.id === propId ? { ...p, votes: p.votes + 1, votedByCurrentUser: true } : p))
                );
                setProfile((p) => ({ ...p, impactPoints: p.impactPoints + 15 }));
                await trackMutation('participatory_budget_votes', 'insert', { proposal_code: propId, citizen_did: profile.did });
                notify('Vote budgétaire scellé par votre DID (+15 pts).');
              }}
            />
          )}

          {activeTab === 'community_finance' && (
            <CommunityFinanceModule
              instance={activeInstance}
              trustScore={profile.trustScore}
              trustBreakdown={profile.trustBreakdown}
              tontines={tontines}
              deals={deals}
              onPayTontine={async (tonId) => {
                const ton = tontines.find((x) => x.id === tonId);
                if (!ton) return;
                setTontines((prev) =>
                  prev.map((x) => (x.id === tonId ? { ...x, potAmount: x.potAmount + x.contributionAmount } : x))
                );
                await trackMutation('community_tontines', 'update', { id: tonId, paid: ton.contributionAmount });
                notify(`Cotisation tontine (${formatFcfa(ton.contributionAmount, activeInstance.currency)}) enregistrée.`);
              }}
              onInvestDeal={async (dealId, shares) => {
                const deal = deals.find((d) => d.id === dealId);
                if (!deal) return;
                const amt = deal.sharePrice * shares;
                setDeals((prev) => prev.map((d) => (d.id === dealId ? { ...d, raisedCapital: d.raisedCapital + amt } : d)));
                await trackMutation('wallet_transactions', 'insert', { dealId, amt });
                notify(`Souscription Crowdequity (${formatFcfa(amt, activeInstance.currency)}) enregistrée.`);
              }}
            />
          )}

          {activeTab === 'observatory_ai' && (
            <ObservatoryAiModule
              instance={activeInstance}
              entities={INITIAL_ENTITIES}
              projects={projects}
              reports={reports}
              yieldParcels={INITIAL_YIELD_ORACLE}
            />
          )}

          {activeTab === 'culture_media' && (
            <CultureMediaModule
              instance={activeInstance}
              profile={profile}
              broadcasts={broadcasts}
              genealogy={INITIAL_GENEALOGY}
              onPublishBroadcast={(item) => {
                setBroadcasts((prev) => [item, ...prev]);
                notify('Flash RadioReporter diffusé sur le territoire.');
              }}
            />
          )}

          {activeTab === 'directories' && (
            <DirectoriesBridgeModule instance={activeInstance} entries={INITIAL_DIRECTORIES} />
          )}

          {activeTab === 'identity' && (
            <CitizenIdentityModule
              instance={activeInstance}
              profile={profile}
              challenges={INITIAL_VILLAGE_CHALLENGES}
              onUpdateProfile={(p) => {
                setProfile(p);
                notify('Identité souveraine DID / Trust Score / ABAC mise à jour.');
              }}
            />
          )}

          {activeTab === 'replicator' && (
            <ReplicatorGovernanceModule
              instances={instances}
              activeInstance={activeInstance}
              flags={flags}
              pendingSyncCount={pendingSyncCount}
              onSelectInstance={(id) => {
                setActiveInstanceId(id);
                notify('Bascule vers la cellule territoriale souveraine effectuée.');
              }}
              onCreateInstance={(inst) => {
                setInstances((prev) => [...prev, inst]);
                setActiveInstanceId(inst.id);
                notify(`Cellule souveraine ${inst.countryName} (${inst.isolatedDbName}) provisionnée.`);
              }}
              onToggleFlag={(key) => setFlags((prev) => ({ ...prev, [key]: !prev[key] }))}
              onRefreshSyncCount={refreshSyncCount}
            />
          )}
        </Suspense>
      )}

        </>
      )}

      <footer className="nenyo-footer-dark" style={{ borderRadius: '22px 22px 0 0' }}>
        <div className="nenyo-footer-inner">
          <div className="grid-4" style={{ marginBottom: 24 }}>
            <div>
              <NenyoBrand compact inverted onClick={() => setShowLanding(true)} />
              <p style={{ fontSize: '0.82rem', color: '#CBD5E1', marginTop: 10, lineHeight: 1.55 }}>
                Infrastructure numérique territoriale souveraine. Connecter les territoires,
                transformer les vies — de la Préfecture de Danyi au continent africain.
              </p>
            </div>
            <div>
              <div style={{ fontWeight: 800, color: '#FFFFFF', marginBottom: 8, fontSize: '0.88rem' }}>
                Portails &amp; Modules
              </div>
              <div style={{ display: 'grid', gap: 6, fontSize: '0.82rem', color: '#CBD5E1' }}>
                <span style={{ cursor: 'pointer' }} onClick={() => switchWorkspace('citizen_territory')}>
                  • Explorateur Territoire (Danyi-First)
                </span>
                <span style={{ cursor: 'pointer' }} onClick={() => { setShowLanding(false); setActiveTab('crowdfunding'); }}>
                  • Crowdfunding &amp; Proof-of-Impact
                </span>
                <span style={{ cursor: 'pointer' }} onClick={() => switchWorkspace('marketplace_pro')}>
                  • Marketplace Internationale B2B/B2C
                </span>
                <span style={{ cursor: 'pointer' }} onClick={() => switchWorkspace('admin_governance')}>
                  • Espaces d&apos;Administration Multi-Niveaux
                </span>
              </div>
            </div>
            <div>
              <div style={{ fontWeight: 800, color: '#FFFFFF', marginBottom: 8, fontSize: '0.88rem' }}>
                Gouvernance &amp; Interopérabilité
              </div>
              <div style={{ display: 'grid', gap: 6, fontSize: '0.82rem', color: '#CBD5E1' }}>
                <span>• Préfecture de Danyi (Apéyémé &amp; Elavagnon)</span>
                <span>• Consensus 3 Nœuds (NENYO · UL · Préfecture)</span>
                <span>• Conformité IPDCP / CNPD Togo &amp; RGPD</span>
                <span style={{ cursor: 'pointer' }} onClick={() => switchWorkspace('gov_ecosystem')}>
                  • Hub X-Road (Togo · UEMOA · Mali · ZLECAf)
                </span>
              </div>
            </div>
            <div>
              <div style={{ fontWeight: 800, color: '#FFFFFF', marginBottom: 8, fontSize: '0.88rem' }}>
                Déploiement Progressif
              </div>
              <p style={{ fontSize: '0.8rem', color: '#CBD5E1', lineHeight: 1.55 }}>
                Danyi (2 Communes · 6 Cantons · 49+ Villages) → Région des Plateaux → 5 Régions du
                Togo → Mali (19 Régions) → 54 Pays d&apos;Afrique.
              </p>
            </div>
          </div>
          <div
            style={{
              borderTop: '1px solid rgba(255,255,255,0.12)',
              paddingTop: 14,
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              fontSize: '0.78rem',
              color: '#94A3B8',
            }}
          >
            <span>© 2026 NENYO — Tous droits réservés. Plateforme souveraine indépendante.</span>
            <span>Version 5.2 TOS · Fusion Livrables A/B/C/D + DanyiConnect · PostgreSQL ltree + PostGIS Ready</span>
          </div>
        </div>
      </footer>
      {/* Barre de navigation mobile basse (Livrable D Tableau 1) */}
      <nav className="nenyo-mobile-bar" aria-label="Navigation mobile">
        <button className={showLanding ? 'active' : ''} onClick={() => setShowLanding(true)}>
          <Home size={18} />
          <span>Accueil</span>
        </button>
        <button className={!showLanding && activeTab === 'dashboard' ? 'active' : ''} onClick={() => { setShowLanding(false); setWorkspace('citizen_territory'); setActiveTab('dashboard'); }}>
          <LayoutDashboard size={18} />
          <span>Danyi</span>
        </button>
        <button className={!showLanding && activeTab === 'infrastructure' ? 'active' : ''} onClick={() => { setShowLanding(false); setWorkspace('citizen_territory'); setActiveTab('infrastructure'); }}>
          <QrCode size={18} />
          <span>Infras</span>
        </button>
        <button className={!showLanding && workspace === 'marketplace_pro' ? 'active' : ''} onClick={() => switchWorkspace('marketplace_pro')}>
          <ShoppingBag size={18} />
          <span>Marché</span>
        </button>
        <button className={!showLanding && workspace === 'admin_governance' ? 'active' : ''} onClick={() => switchWorkspace('admin_governance')}>
          <ShieldAlert size={18} />
          <span>Admin</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
