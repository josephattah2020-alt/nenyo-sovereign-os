import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ShieldCheck,
  Wallet,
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
  BudgetProposal,
  CitizenProfile,
  CivicReport,
  CrowdequityDeal,
  CrowdfundingProject,
  EgovActRequest,
  FeatureFlagsMap,
  LangCode,
  MediaBroadcast,
  ModuleKey,
  ProofRecord,
  SovereignInstance,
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
import { buildCitizenDid, formatFcfa, getOrCreateSovereignKeyPair, sha256Hex } from './services/cryptoEngine';
import { loadState, saveState } from './services/storageEngine';
import { enqueueOfflineMutation, listPendingMutations } from './services/offlineSyncEngine';
import { NenyoBrand } from './components/NenyoBrand';
import { RuralInclusionMode } from './components/RuralInclusionMode';

const CrowdfundingProofModule = lazy(() =>
  import('./components/CrowdfundingProofModule').then((m) => ({ default: m.CrowdfundingProofModule }))
);
const WalletMobileMoneyModule = lazy(() =>
  import('./components/WalletMobileMoneyModule').then((m) => ({ default: m.WalletMobileMoneyModule }))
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
  const [lang, setLang] = useState<LangCode>(() => loadState('lang', 'fr'));
  const [uxLevel, setUxLevel] = useState<UxLevel>(() => loadState('uxLevel', 2));
  const [activeTab, setActiveTab] = useState<ModuleKey>('dashboard');
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  const [instances, setInstances] = useState<SovereignInstance[]>(() => loadState('instances', INITIAL_INSTANCES));
  const [activeInstanceId, setActiveInstanceId] = useState<string>(() => loadState('activeInstanceId', INITIAL_INSTANCES[0].id));
  const [projects, setProjects] = useState<CrowdfundingProject[]>(() => loadState('projects', INITIAL_PROJECTS));
  const [proofs, setProofs] = useState<ProofRecord[]>(() => loadState('proofs', INITIAL_PROOFS));
  const [reports, setReports] = useState<CivicReport[]>(() => loadState('reports', INITIAL_REPORTS));
  const [transactions, setTransactions] = useState<WalletTransaction[]>(() => loadState('transactions', INITIAL_TRANSACTIONS));
  const [egovActs, setEgovActs] = useState<EgovActRequest[]>(() => loadState('egovActs', INITIAL_EGOV_ACTS));
  const [budgetProposals, setBudgetProposals] = useState<BudgetProposal[]>(() => loadState('budgetProposals', INITIAL_BUDGET_PROPOSALS));
  const [tontines, setTontines] = useState<TontineGroup[]>(() => loadState('tontines', INITIAL_TONTINES));
  const [deals, setDeals] = useState<CrowdequityDeal[]>(() => loadState('deals', INITIAL_CROWDEQUITY));
  const [broadcasts, setBroadcasts] = useState<MediaBroadcast[]>(() => loadState('broadcasts', INITIAL_MEDIA));
  const [flags, setFlags] = useState<FeatureFlagsMap>(() => ({ ...DEFAULT_FEATURE_FLAGS_V2, ...loadState('flags_v2', DEFAULT_FEATURE_FLAGS_V2) }));
  const [profile, setProfile] = useState<CitizenProfile>(() =>
    loadState('profile_v2', {
      did: buildCitizenDid('TG', 'joseph.attah@nenyo.africa'),
      fullName: 'Citoyen Pilote Danyi',
      email: 'contact@nenyo.africa',
      role: 'prefect',
      kycLevel: 2,
      trustScore: 86,
      impactPoints: 340,
      territoryName: 'Préfecture de Danyi',
      authenticated: false,
      passkeyEnrolled: false,
      publicKeyFingerprint: 'init-ecdsa-p256',
      authProvider: 'local',
    })
  );
  const [toast, setToast] = useState('');

  useEffect(() => saveState('lang', lang), [lang]);
  useEffect(() => saveState('uxLevel', uxLevel), [uxLevel]);
  useEffect(() => saveState('instances', instances), [instances]);
  useEffect(() => saveState('activeInstanceId', activeInstanceId), [activeInstanceId]);
  useEffect(() => saveState('projects', projects), [projects]);
  useEffect(() => saveState('proofs', proofs), [proofs]);
  useEffect(() => saveState('reports', reports), [reports]);
  useEffect(() => saveState('transactions', transactions), [transactions]);
  useEffect(() => saveState('egovActs', egovActs), [egovActs]);
  useEffect(() => saveState('budgetProposals', budgetProposals), [budgetProposals]);
  useEffect(() => saveState('tontines', tontines), [tontines]);
  useEffect(() => saveState('deals', deals), [deals]);
  useEffect(() => saveState('broadcasts', broadcasts), [broadcasts]);
  useEffect(() => saveState('flags_v2', flags), [flags]);
  useEffect(() => saveState('profile_v2', profile), [profile]);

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
    setTimeout(() => setToast(''), 3600);
  };

  const trackMutation = async (entity: string, action: string, payload: Record<string, unknown>) => {
    await enqueueOfflineMutation(entity, action, payload);
    refreshSyncCount();
  };

  const activeInstance = instances.find((i) => i.id === activeInstanceId) || instances[0];
  const t = I18N[lang];
  const instProjects = projects.filter((p) => p.instanceId === activeInstance.id);
  const instReports = reports.filter((r) => r.instanceId === activeInstance.id);
  const totalRaised = instProjects.reduce((s, p) => s + p.raisedAmount, 0);
  const totalBeneficiaries = instProjects.reduce((s, p) => s + p.beneficiaries, 0);

  const handleContribute = async (projectId: string, amount: number, rail: string) => {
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
      rail: rail as WalletTransaction['rail'],
      label: `Contribution Escrow — ${prj.title}`,
      grossAmount: amount,
      feeAmount: fee,
      netAmount: amount - fee,
      currency: activeInstance.currency,
      receiptSha256,
      timestamp: now,
    };
    setTransactions((prev) => [tx, ...prev]);
    setProfile((p) => ({ ...p, trustScore: Math.min(100, p.trustScore + 2), impactPoints: p.impactPoints + 25 }));
    await trackMutation('wallet_transactions', 'insert', tx as unknown as Record<string, unknown>);
    notify(`Contribution ${formatFcfa(amount, activeInstance.currency)} scellée en Escrow (+25 pts).`);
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
              <div className="card card-highlight">
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <span className="badge badge-orange">
                      {activeInstance.flag} {activeInstance.countryName} • {UX_LEVEL_INFO[uxLevel].title}
                    </span>
                    <h1 style={{ fontSize: '1.55rem', marginTop: 8 }}>
                      Cockpit Continental V2.0 — {activeInstance.pilotRegion}
                    </h1>
                    <p style={{ fontSize: '0.86rem', color: '#D2DDF5', marginTop: 4 }}>
                      Profil : <strong>{ROLE_LABELS[profile.role].label}</strong> • Clé ECDSA :{' '}
                      <span className="mono">{profile.publicKeyFingerprint}</span> • Base isolée :{' '}
                      <span className="mono">{activeInstance.isolatedDbName}</span>
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button className="btn btn-primary" onClick={() => setActiveTab('sig_reports')}>
                      {t.ctaReport}
                    </button>
                    <button className="btn btn-violet" onClick={() => setActiveTab('egov')}>
                      E-Gov &amp; Vote
                    </button>
                    <button className="btn btn-emerald" onClick={() => setUxLevel(1)}>
                      Mode Rural N1
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid-4">
                <div className="card">
                  <div className="kpi-label">Fonds Escrow Mobilisés</div>
                  <div className="kpi-value">{formatFcfa(totalRaised, activeInstance.currency)}</div>
                  <div className="kpi-sub">Merkle Root + ECDSA P-256</div>
                </div>
                <div className="card">
                  <div className="kpi-label">Preuves &amp; Actes Signés</div>
                  <div className="kpi-value">{proofs.length + egovActs.length}</div>
                  <div className="kpi-sub">Vérificateur Public W3C</div>
                </div>
                <div className="card">
                  <div className="kpi-label">Citoyens Impactés</div>
                  <div className="kpi-value">{totalBeneficiaries.toLocaleString('fr-FR')}</div>
                  <div className="kpi-sub">{instProjects.length} chantiers pilotes</div>
                </div>
                <div className="card">
                  <div className="kpi-label">IndexedDB &amp; Alertes</div>
                  <div className="kpi-value">{instReports.length} alertes</div>
                  <div className="kpi-sub">Trust Score : {profile.trustScore}/100 • {profile.impactPoints} pts</div>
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
                  notify('Preuve scellée en SHA-256 + signée ECDSA P-256 (+15 pts).');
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
                notify('Preuve scellée en SHA-256 + signée ECDSA P-256.');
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
              trustScore={profile.trustScore}
              onAddTransaction={async (tx) => {
                setTransactions((prev) => [tx, ...prev]);
                await trackMutation('wallet_transactions', 'insert', tx as unknown as Record<string, unknown>);
                notify(`Reçu SHA-256 généré (${tx.rail}) et mis en file IndexedDB.`);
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
              onUpdateProfile={(p) => {
                setProfile(p);
                notify('Identité souveraine DID / Passkey mise à jour.');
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
                notify('Bascule vers l’instance territoriale souveraine effectuée.');
              }}
              onCreateInstance={(inst) => {
                setInstances((prev) => [...prev, inst]);
                setActiveInstanceId(inst.id);
                notify(`Instance souveraine ${inst.countryName} (${inst.isolatedDbName}) créée.`);
              }}
              onToggleFlag={(key) => setFlags((prev) => ({ ...prev, [key]: !prev[key] }))}
              onRefreshSyncCount={refreshSyncCount}
            />
          )}
        </Suspense>
      )}

      <footer className="nenyo-footer">
        <div>
          <strong>nenyo V2.0</strong> — Infrastructure Numérique Territoriale Souveraine Africaine (Autonome • SIG Satellite • IndexedDB • ECDSA)
        </div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <span>Danyi-Apéyémé (Togo) • Bamako (Mali)</span>
          <a href="https://horizonxpert-portal.phattah6.workers.dev/" target="_blank" rel="noreferrer">
            HorizonXpert
          </a>
          <a href="https://equipmall-superapp.phattah6.workers.dev/" target="_blank" rel="noreferrer">
            EQUIPMALL
          </a>
        </div>
      </footer>
    </div>
  );
}

export default App;
