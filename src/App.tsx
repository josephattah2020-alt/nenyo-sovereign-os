import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ShieldCheck,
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
} from 'lucide-react';
import {
  B2BInvoice,
  BudgetProposal,
  CitizenProfile,
  CivicReport,
  CrowdequityDeal,
  CrowdfundingProject,
  EgovActRequest,
  FeatureFlagsMap,
  LangCode,
  LedgerEntry,
  LogisticsShipment,
  MediaBroadcast,
  ModuleKey,
  PaymentRail,
  ProofRecord,
  SovereignInstance,
  TerritoryNode,
  TontineGroup,
  UxLevel,
  WalletTransaction,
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
import { buildCitizenDid, formatFcfa, getOrCreateSovereignKeyPair, sha256Hex } from './services/cryptoEngine';
import { loadState, saveState } from './services/storageEngine';
import { enqueueOfflineMutation, listPendingMutations } from './services/offlineSyncEngine';
import { NenyoBrand } from './components/NenyoBrand';
import { RuralInclusionMode } from './components/RuralInclusionMode';
import { TerritorialNavigator } from './components/TerritorialNavigator';

const CrowdfundingProofModule = lazy(() =>
  import('./components/CrowdfundingProofModule').then((m) => ({ default: m.CrowdfundingProofModule }))
);
const WalletMobileMoneyModule = lazy(() =>
  import('./components/WalletMobileMoneyModule').then((m) => ({ default: m.WalletMobileMoneyModule }))
);
const MarketplaceLogisticsModule = lazy(() =>
  import('./components/MarketplaceLogisticsModule').then((m) => ({ default: m.MarketplaceLogisticsModule }))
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
  crowdfunding: <ShieldCheck size={15} />,
  wallet: <Wallet size={15} />,
  marketplace: <ShoppingBag size={15} />,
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
  const [lang, setLang] = useState<LangCode>(() => loadState('lang_v3', 'fr'));
  const [uxLevel, setUxLevel] = useState<UxLevel>(() => loadState('uxLevel_v3', 2));
  const [activeTab, setActiveTab] = useState<ModuleKey>('dashboard');
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  const [instances, setInstances] = useState<SovereignInstance[]>(() => loadState('instances_v3', INITIAL_INSTANCES));
  const [activeInstanceId, setActiveInstanceId] = useState<string>(() => loadState('activeInstanceId_v3', INITIAL_INSTANCES[0].id));
  const [territoryNodes, setTerritoryNodes] = useState<TerritoryNode[]>(() => loadState('territoryNodes_v3', INITIAL_TERRITORY_NODES));
  const [selectedNodeId, setSelectedNodeId] = useState<string>('node-danyi');

  const [projects, setProjects] = useState<CrowdfundingProject[]>(() => loadState('projects_v3', INITIAL_PROJECTS));
  const [proofs, setProofs] = useState<ProofRecord[]>(() => loadState('proofs_v3', INITIAL_PROOFS));
  const [reports, setReports] = useState<CivicReport[]>(() => loadState('reports_v3', INITIAL_REPORTS));
  const [transactions, setTransactions] = useState<WalletTransaction[]>(() => loadState('transactions_v3', INITIAL_TRANSACTIONS));
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>(() => loadState('ledger_v3', INITIAL_LEDGER_ENTRIES));
  const [shipments, setShipments] = useState<LogisticsShipment[]>(() => loadState('shipments_v3', INITIAL_LOGISTICS_SHIPMENTS));
  const [invoices, setInvoices] = useState<B2BInvoice[]>(() => loadState('invoices_v3', []));

  const [egovActs, setEgovActs] = useState<EgovActRequest[]>(() => loadState('egovActs_v3', INITIAL_EGOV_ACTS));
  const [budgetProposals, setBudgetProposals] = useState<BudgetProposal[]>(() => loadState('budgetProposals_v3', INITIAL_BUDGET_PROPOSALS));
  const [tontines, setTontines] = useState<TontineGroup[]>(() => loadState('tontines_v3', INITIAL_TONTINES));
  const [deals, setDeals] = useState<CrowdequityDeal[]>(() => loadState('deals_v3', INITIAL_CROWDEQUITY));
  const [broadcasts, setBroadcasts] = useState<MediaBroadcast[]>(() => loadState('broadcasts_v3', INITIAL_MEDIA));
  const [flags, setFlags] = useState<FeatureFlagsMap>(() => ({ ...DEFAULT_FEATURE_FLAGS_V2, ...loadState('flags_v3', DEFAULT_FEATURE_FLAGS_V2) }));
  const [profile, setProfile] = useState<CitizenProfile>(() =>
    loadState('profile_v3', {
      did: buildCitizenDid('TG', 'contact@nenyo.africa'),
      fullName: 'Citoyen Pilote — Préfecture de Danyi',
      email: 'contact@nenyo.africa',
      role: 'prefect',
      kycLevel: 2,
      trustScore: 88,
      trustBreakdown: {
        genealogyTreePoints: 18,
        villageAnchorPoints: 26,
        cantonChiefValidationPoints: 44,
      },
      impactPoints: 340,
      territoryName: 'Préfecture de Danyi',
      scopeLtree: 'af.wa.tg.plateaux.danyi',
      authenticated: false,
      passkeyEnrolled: false,
      publicKeyFingerprint: 'init-ecdsa-p256',
      authProvider: 'local',
    })
  );
  const [toast, setToast] = useState('');

  useEffect(() => saveState('lang_v3', lang), [lang]);
  useEffect(() => saveState('uxLevel_v3', uxLevel), [uxLevel]);
  useEffect(() => saveState('instances_v3', instances), [instances]);
  useEffect(() => saveState('activeInstanceId_v3', activeInstanceId), [activeInstanceId]);
  useEffect(() => saveState('territoryNodes_v3', territoryNodes), [territoryNodes]);
  useEffect(() => saveState('projects_v3', projects), [projects]);
  useEffect(() => saveState('proofs_v3', proofs), [proofs]);
  useEffect(() => saveState('reports_v3', reports), [reports]);
  useEffect(() => saveState('transactions_v3', transactions), [transactions]);
  useEffect(() => saveState('ledger_v3', ledgerEntries), [ledgerEntries]);
  useEffect(() => saveState('shipments_v3', shipments), [shipments]);
  useEffect(() => saveState('invoices_v3', invoices), [invoices]);
  useEffect(() => saveState('egovActs_v3', egovActs), [egovActs]);
  useEffect(() => saveState('budgetProposals_v3', budgetProposals), [budgetProposals]);
  useEffect(() => saveState('tontines_v3', tontines), [tontines]);
  useEffect(() => saveState('deals_v3', deals), [deals]);
  useEffect(() => saveState('broadcasts_v3', broadcasts), [broadcasts]);
  useEffect(() => saveState('flags_v3', flags), [flags]);
  useEffect(() => saveState('profile_v3', profile), [profile]);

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
    setTimeout(() => setToast(''), 3800);
  };

  const trackMutation = async (entity: string, action: string, payload: Record<string, unknown>) => {
    await enqueueOfflineMutation(entity, action, payload);
    refreshSyncCount();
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
    notify(`Contribution ${formatFcfa(amount, activeInstance.currency)} scellée en Escrow partie double (+25 pts).`);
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

  const handleActivateNode = (nodeId: string) => {
    setTerritoryNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId
          ? {
              ...n,
              lifecycleStatus: 'ACTIVE',
              scorecard: n.scorecard || 80,
              budgetFcfa: n.budgetFcfa || 75000000,
              projectsCount: n.projectsCount || 1,
            }
          : n
      )
    );
    const target = territoryNodes.find((n) => n.id === nodeId);
    notify(`Territoire « ${target?.name || nodeId} » activé en mode ACTIVE sans modification de code !`);
  };

  const visibleModules = (Object.keys(NAV_ICONS) as ModuleKey[]).filter((m) => flags[m]);

  return (
    <div className="nenyo-shell">
      <header className="nenyo-topbar">
        <NenyoBrand tagline={t.tagline} />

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

      {toast && (
        <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 12, background: 'rgba(0, 150, 110, 0.25)', border: '1px solid #00966E', fontSize: '0.88rem', fontWeight: 600 }}>
          ✅ {toast}
        </div>
      )}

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
        <Suspense fallback={<div className="card">Chargement du module souverain...</div>}>
          {activeTab === 'dashboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Bandeau Cockpit Danyi-First V3.0 */}
              <div className="card">
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <span className="badge badge-orange">
                      {activeInstance.flag} {activeInstance.countryName} • {UX_LEVEL_INFO[uxLevel].title}
                    </span>
                    <h1 style={{ fontSize: '1.48rem', marginTop: 8 }}>
                      NENYO V3.0 — Cockpit Territorial Danyi-First
                    </h1>
                    <p style={{ fontSize: '0.84rem', color: '#D2DDF5', marginTop: 4 }}>
                      Rôle ABAC : <strong>{ROLE_LABELS[profile.role].label}</strong> • Scope :{' '}
                      <span className="mono">{profile.scopeLtree || 'af.wa.tg.plateaux.danyi'}</span> • Cellule :{' '}
                      <span className="mono">{activeInstance.isolatedDbName}</span>
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button className="btn btn-primary" onClick={() => setActiveTab('marketplace')}>
                      Marché B2B &amp; Logistique
                    </button>
                    <button className="btn btn-violet" onClick={() => setActiveTab('observatory_ai')}>
                      Yield Oracle IA
                    </button>
                    <button className="btn btn-emerald" onClick={() => setUxLevel(1)}>
                      Mode Rural N1
                    </button>
                  </div>
                </div>
              </div>

              {/* Navigateur Hiérarchique Danyi-First & Ossature Polymorphe */}
              <TerritorialNavigator
                nodes={territoryNodes}
                selectedNodeId={selectedNodeId}
                currency={activeInstance.currency}
                onSelectNode={setSelectedNodeId}
                onActivateNode={handleActivateNode}
              />

              {/* KPIs Consolidés */}
              <div className="grid-4">
                <div className="card">
                  <div className="kpi-label">Fonds Escrow Mobilisés</div>
                  <div className="kpi-value">{formatFcfa(totalRaised, activeInstance.currency)}</div>
                  <div className="kpi-sub">Grand-Livre Partie Double • SROI 10,8x</div>
                </div>
                <div className="card">
                  <div className="kpi-label">Preuves 3-Nœuds &amp; Actes</div>
                  <div className="kpi-value">{proofs.length + egovActs.length}</div>
                  <div className="kpi-sub">NENYO • Univ. Lomé • Préf. Danyi</div>
                </div>
                <div className="card">
                  <div className="kpi-label">Citoyens Impactés</div>
                  <div className="kpi-value">{totalBeneficiaries.toLocaleString('fr-FR')}</div>
                  <div className="kpi-sub">{instProjects.length} chantiers pilotes actifs</div>
                </div>
                <div className="card">
                  <div className="kpi-label">Trust Score &amp; Alertes SIG</div>
                  <div className="kpi-value">{profile.trustScore}/100</div>
                  <div className="kpi-sub">{instReports.length} alertes • Micro-crédit {profile.trustScore >= 80 ? '1,0 %' : profile.trustScore >= 50 ? '1,5 %' : '2,0 %'}</div>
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
                  notify('Preuve scellée SHA-256 + ECDSA + Consensus 3 Nœuds (+15 pts).');
                }}
                onVerifyProof={(id) =>
                  setProofs((prev) => prev.map((p) => (p.id === id ? { ...p, verifications: p.verifications + 1 } : p)))
                }
              />
            </div>
          )}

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

          {activeTab === 'marketplace' && (
            <MarketplaceLogisticsModule
              instance={activeInstance}
              products={INITIAL_MARKETPLACE_PRODUCTS}
              shipments={shipments}
              invoices={invoices}
              onCreateInvoice={async (inv, shp) => {
                setInvoices((prev) => [inv, ...prev]);
                setShipments((prev) => [shp, ...prev]);
                await trackMutation('b2b_invoices', 'insert', inv as unknown as Record<string, unknown>);
                notify(`Facture B2B ${inv.invoiceNumber} (NIF/RCCM/QR) et bordereau ${shp.trackingCode} générés.`);
              }}
              onAdvanceShipment={(shipmentId) => {
                const order: LogisticsShipment['status'][] = ['Collecté', 'En transit', 'Douane / Hub', 'Livré'];
                setShipments((prev) =>
                  prev.map((s) => {
                    if (s.id !== shipmentId) return s;
                    const idx = order.indexOf(s.status);
                    const nextStatus = order[Math.min(order.length - 1, idx + 1)];
                    return { ...s, status: nextStatus };
                  })
                );
                notify('Statut d’expédition logistique mis à jour.');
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

      <footer className="nenyo-footer">
        <div>
          <strong>NENYO Sovereign Territorial OS V3.0</strong> — Danyi-First • Ossature Polymorphe <code className="mono">ltree</code> • Proof-of-Impact 3 Nœuds • CNPD Togo
        </div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <span>Préfecture de Danyi (Apéyémé &amp; Elavagnon) → Plateaux → Togo → Mali → 54 Pays</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
