import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Compass,
  FileCheck2,
  Globe2,
  HeartHandshake,
  Layers,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { fetchFromSupabaseTable, persistToSupabaseTable } from '../../services/supabaseClient';

export interface DevelopmentProjectDossier {
  id: string;
  territoryName: string;
  territoryUnitId: string;
  actorType: 'Village / Communauté' | 'Commune / Collectivité' | 'Association / ONG' | 'École / Centre de santé' | 'Coopérative';
  actorName: string;
  sector: 'Eau & Assainissement' | 'Éducation' | 'Santé' | 'Énergie Solaire' | 'Agro-industrie' | 'Infrastructures';
  title: string;
  summary: string;
  beneficiaries: string;
  budgetTargetFcfa: number;
  verifiedMobilizedFcfa: number;
  currentStage: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  fundingType: 'Don & Mécénat' | 'Subvention ONG / Fondation' | 'Cofinancement Collectivité + Diaspora' | 'Investissement productif (partenaire agréé)';
  fundingSources: string[];
  tranches: Array<{ label: string; percent: number; status: 'Validée' | 'En cours' | 'En attente de preuve' }>;
  verifiedHuman: boolean;
  createdAt: string;
}


const SECTOR_IMAGE: Record<string, string> = {
  'Éducation': '/images/epp-danyi-wetrope.jpg',
  'Eau & Assainissement': '/images/danyi-hero-plateau.jpg',
  'Agro-industrie': '/images/danyi-marche.jpg',
  'Santé': '/images/danyi-village.jpg',
  'Énergie Solaire': '/images/chantier-danyi-wetrope.jpg',
  'Infrastructures': '/images/preuve-ciment-wetrope.jpg',
};

const LIFECYCLE_STAGES: Array<{ step: number; short: string; label: string }> = [
  { step: 1, short: 'Besoin', label: '1. Identification du besoin' },
  { step: 2, short: 'Diagnostic', label: '2. Diagnostic territorial' },
  { step: 3, short: 'Conception', label: '3. Conception & Budget' },
  { step: 4, short: 'Vérification', label: '4. Validation humaine' },
  { step: 5, short: 'Publication', label: '5. Publication internationale' },
  { step: 6, short: 'Mobilisation', label: '6. Mobilisation multi-sources' },
  { step: 7, short: 'Exécution', label: '7. Réalisation par tranches' },
  { step: 8, short: 'Impact', label: '8. Évaluation & Audit' },
];

const INITIAL_DOSSIERS: DevelopmentProjectDossier[] = [
  {
    id: 'dev-wetrope-epp',
    territoryName: 'Danyi-Wétropé (Canton d’Atigba · Danyi 1)',
    territoryUnitId: 'tg-danyi-wetrope',
    actorType: 'École / Centre de santé',
    actorName: 'Comité Villageois & APE EPP Danyi-Wétropé',
    sector: 'Éducation',
    title: 'Réhabilitation & extension de 3 salles de classe + latrines propres — EPP Danyi-Wétropé',
    summary: 'Réfection complète de la toiture, bancs scolaires neufs, point d’eau potable et bloc sanitaire pour 240 élèves du village pilote de Danyi-Wétropé.',
    beneficiaries: '240 élèves et 8 enseignants',
    budgetTargetFcfa: 10000000,
    verifiedMobilizedFcfa: 0,
    currentStage: 5,
    fundingType: 'Cofinancement Collectivité + Diaspora',
    fundingSources: ['Diaspora Danyi', 'Habitants', 'Fondations Éducation', 'RSE Entreprises'],
    tranches: [
      { label: 'Tranche 1 · Étude technique & DQE matériaux', percent: 20, status: 'En attente de preuve' },
      { label: 'Tranche 2 · Gros œuvre, toiture & charpente', percent: 55, status: 'En attente de preuve' },
      { label: 'Tranche 3 · Mobilier scolaire & réception finale', percent: 25, status: 'En attente de preuve' },
    ],
    verifiedHuman: true,
    createdAt: '2026-12-01',
  },
  {
    id: 'dev-atigba-eau',
    territoryName: 'Atigba-Centre (Canton d’Atigba · Danyi 1)',
    territoryUnitId: 'tg-danyi-1-atigba',
    actorType: 'Village / Communauté',
    actorName: 'Comité Cantonal Eau & Développement d’Atigba',
    sector: 'Eau & Assainissement',
    title: 'Adduction d’eau potable solaire (Forage + Château 15 m³ + 4 bornes fontaines)',
    summary: 'Sécurisation de l’accès permanent à l’eau potable en saison sèche pour les ménages, le marché et le dispensaire d’Atigba.',
    beneficiaries: '1 850 habitants (5 localités voisines)',
    budgetTargetFcfa: 14500000,
    verifiedMobilizedFcfa: 0,
    currentStage: 5,
    fundingType: 'Subvention ONG / Fondation',
    fundingSources: ['ONG WASH', 'Fondations philanthropiques', 'Diaspora', 'Commune Danyi 1'],
    tranches: [
      { label: 'Tranche 1 · Étude hydrogéologique & forage', percent: 35, status: 'En attente de preuve' },
      { label: 'Tranche 2 · Pompe solaire & château 15 m³', percent: 45, status: 'En attente de preuve' },
      { label: 'Tranche 3 · Bornes fontaines & comité de gestion', percent: 20, status: 'En attente de preuve' },
    ],
    verifiedHuman: true,
    createdAt: '2026-12-05',
  },
  {
    id: 'dev-danyi-manioc',
    territoryName: 'Commune de Danyi 2 (Elavagnon / Ahlon)',
    territoryUnitId: 'tg-danyi-2',
    actorType: 'Coopérative',
    actorName: 'Union des Coopératives Féminines de Danyi 2',
    sector: 'Agro-industrie',
    title: 'Unité mécanisée de transformation manioc/gari & séchoir solaire',
    summary: 'Acquisition d’une ligne inox alimentaire (râpeuse, presse hydraulique, torréfacteur amélioré) pour tripler la valeur ajoutée locale des productrices.',
    beneficiaries: '120 productrices et leurs familles',
    budgetTargetFcfa: 8200000,
    verifiedMobilizedFcfa: 0,
    currentStage: 6,
    fundingType: 'Investissement productif (partenaire agréé)',
    fundingSources: ['Partenaires techniques', 'Diaspora', 'Mécénat entreprises'],
    tranches: [
      { label: 'Tranche 1 · Aménagement local sanitaire', percent: 25, status: 'En attente de preuve' },
      { label: 'Tranche 2 · Livraison & pose équipements inox', percent: 60, status: 'En attente de preuve' },
      { label: 'Tranche 3 · Formation qualité & mise en marché NENYO Agro', percent: 15, status: 'En attente de preuve' },
    ],
    verifiedHuman: true,
    createdAt: '2026-12-08',
  },
];

const SUBSCRIPTION_TIERS = [
  {
    id: 'sub-community',
    audience: 'Individuels & Communautés',
    price: 'Gratuit',
    badge: 'Base ouverte',
    accent: '#00966E',
    features: [
      'Profil public vérifiable et participation citoyenne',
      'Signalement de besoins et suivi des projets du village',
      'Accès libre aux portails territoriaux et marketplaces',
    ],
  },
  {
    id: 'sub-pro',
    audience: 'Professionnels, Producteurs & Entreprises',
    price: 'Formule Pro (Mensuelle / Annuelle)',
    badge: 'Croissance CA',
    accent: '#FF6B35',
    features: [
      'Boutique / vitrine pro personnalisable sur les marketplaces',
      'Catalogue illimité, devis RFQ, CRM clients & statistiques de ventes',
      'Accès aux consultations B2B, B2G et marchés diaspora / export',
    ],
  },
  {
    id: 'sub-ngo',
    audience: 'Associations, ONG, Écoles & Centres de santé',
    price: 'Formule Impact (Parrainable)',
    badge: 'Impact & Dons',
    accent: '#5B2D8E',
    features: [
      'Site institutionnel complet + bibliothèque documentaire',
      'Gestion des membres, bénévoles et campagnes de mobilisation',
      'Rapports d’impact publics et recherche de bailleurs internationaux',
    ],
  },
  {
    id: 'sub-collectivity',
    audience: 'Collectivités (Communes, Préfectures, Cantons)',
    price: 'Licence Territoriale (ou Sponsorisée)',
    badge: 'Autonomie locale',
    accent: '#0D0D2B',
    features: [
      'Portail territorial officiel + CMS multi-services administrable',
      'Observatoire local, budget participatif & suivi des chantiers',
      'Parrainage possible par la diaspora, une fondation ou un bailleur',
    ],
  },
];

const STORAGE_KEY = 'nenyo_v15_dev_dossiers';
const PLEDGE_KEY = 'nenyo_v15_dev_pledges';

interface PledgeRecord {
  id: string;
  dossierId: string;
  dossierTitle: string;
  contributorName: string;
  contributorType: string;
  currency: 'FCFA' | 'EUR' | 'USD';
  amount: string;
  contact: string;
  createdAt: string;
}

interface DevelopmentAndFundingHubProps {
  activeTerritoryName: string;
  activeTerritoryId: string;
  onOpenTerritory?: (unitId: string) => void;
}

export const DevelopmentAndFundingHub: React.FC<DevelopmentAndFundingHubProps> = ({
  activeTerritoryName,
  activeTerritoryId,
  onOpenTerritory,
}) => {
  const [subView, setSubView] = useState<'projects' | 'subscriptions' | 'submit'>('projects');
  const [dossiers, setDossiers] = useState<DevelopmentProjectDossier[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DevelopmentProjectDossier[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_DOSSIERS;
  });

  const [pledges, setPledges] = useState<PledgeRecord[]>(() => {
    try {
      const raw = localStorage.getItem(PLEDGE_KEY);
      if (raw) return JSON.parse(raw) as PledgeRecord[];
    } catch {
      // ignore
    }
    return [];
  });

  const [selectedSector, setSelectedSector] = useState('Tous');
  const [pledgeTarget, setPledgeTarget] = useState<DevelopmentProjectDossier | null>(null);
  const [pledgeForm, setPledgeForm] = useState({
    contributorName: '',
    contributorType: 'Diaspora',
    currency: 'FCFA' as 'FCFA' | 'EUR' | 'USD',
    amount: '',
    contact: '',
  });
  const [toast, setToast] = useState<string | null>(null);
  const [cloudStatus, setCloudStatus] = useState<'checking' | 'connected' | 'local'>('checking');

  useEffect(() => {
    let active = true;
    fetchFromSupabaseTable<{
      id: number;
      territory_id: string;
      territory_name: string;
      actor_name: string;
      sector: string;
      title: string;
      budget_target_fcfa: number;
      content_state?: string;
      created_at?: string;
    }>('territorial_projects', '&order=created_at.desc&limit=50')
      .then((rows) => {
        if (!active) return;
        if (rows === null) {
          setCloudStatus('local');
          return;
        }
        setCloudStatus('connected');
        if (rows.length > 0) {
          const mapped: DevelopmentProjectDossier[] = rows.map((r) => ({
            id: `sb-proj-${r.id}`,
            territoryName: r.territory_name || activeTerritoryName,
            territoryUnitId: r.territory_id || activeTerritoryId,
            actorType: 'Village / Communauté',
            actorName: r.actor_name || 'Porteur local',
            sector: (['Eau & Assainissement', 'Éducation', 'Santé', 'Énergie Solaire', 'Agro-industrie', 'Infrastructures'].includes(r.sector)
              ? r.sector
              : 'Infrastructures') as DevelopmentProjectDossier['sector'],
            title: r.title,
            summary: 'Dossier synchronisé depuis la base Supabase NENYO.',
            beneficiaries: 'À préciser lors du diagnostic',
            budgetTargetFcfa: Number(r.budget_target_fcfa) || 0,
            verifiedMobilizedFcfa: 0,
            currentStage: r.content_state === 'verifie' ? 5 : 1,
            fundingType: 'Cofinancement Collectivité + Diaspora',
            fundingSources: ['Diaspora', 'Habitants', 'ONG & Fondations'],
            tranches: [{ label: 'Tranche 1 · Étude & devis vérifié', percent: 100, status: 'En attente de preuve' }],
            verifiedHuman: r.content_state === 'verifie',
            createdAt: (r.created_at || new Date().toISOString()).slice(0, 10),
          }));
          setDossiers((prev) => {
            const existingTitles = new Set(prev.map((d) => d.title.toLowerCase()));
            const fresh = mapped.filter((m) => !existingTitles.has(m.title.toLowerCase()));
            return fresh.length > 0 ? [...fresh, ...prev] : prev;
          });
        }
      })
      .catch(() => {
        if (active) setCloudStatus('local');
      });
    return () => {
      active = false;
    };
  }, [activeTerritoryId, activeTerritoryName]);

  const [newProj, setNewProj] = useState({
    actorType: 'Village / Communauté' as DevelopmentProjectDossier['actorType'],
    actorName: '',
    sector: 'Eau & Assainissement' as DevelopmentProjectDossier['sector'],
    title: '',
    summary: '',
    beneficiaries: '',
    budgetTargetFcfa: '',
    fundingType: 'Cofinancement Collectivité + Diaspora' as DevelopmentProjectDossier['fundingType'],
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3400);
  };

  const filteredDossiers = useMemo(() => {
    if (selectedSector === 'Tous') return dossiers;
    return dossiers.filter((d) => d.sector === selectedSector);
  }, [dossiers, selectedSector]);

  const handleSubmitProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProj.title.trim() || !newProj.actorName.trim()) return;
    const budget = parseInt(newProj.budgetTargetFcfa.replace(/\D/g, ''), 10) || 5000000;
    const created: DevelopmentProjectDossier = {
      id: `dev-${Date.now()}`,
      territoryName: activeTerritoryName,
      territoryUnitId: activeTerritoryId,
      actorType: newProj.actorType,
      actorName: newProj.actorName.trim(),
      sector: newProj.sector,
      title: newProj.title.trim(),
      summary: newProj.summary.trim() || 'Projet territorial soumis pour diagnostic, vérification humaine et mobilisation internationale.',
      beneficiaries: newProj.beneficiaries.trim() || 'Communauté locale',
      budgetTargetFcfa: budget,
      verifiedMobilizedFcfa: 0,
      currentStage: 1,
      fundingType: newProj.fundingType,
      fundingSources: ['Diaspora', 'Habitants', 'ONG & Fondations', 'RSE'],
      tranches: [
        { label: 'Tranche 1 · Étude & devis vérifié', percent: 25, status: 'En attente de preuve' },
        { label: 'Tranche 2 · Réalisation terrain', percent: 55, status: 'En attente de preuve' },
        { label: 'Tranche 3 · Réception & audit d’impact', percent: 20, status: 'En attente de preuve' },
      ],
      verifiedHuman: false,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const next = [created, ...dossiers];
    setDossiers(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    void persistToSupabaseTable('territorial_projects', {
      territory_id: created.territoryUnitId,
      territory_name: created.territoryName,
      actor_name: created.actorName,
      sector: created.sector,
      title: created.title,
      budget_target_fcfa: created.budgetTargetFcfa,
    });
    setNewProj({
      actorType: 'Village / Communauté',
      actorName: '',
      sector: 'Eau & Assainissement',
      title: '',
      summary: '',
      beneficiaries: '',
      budgetTargetFcfa: '',
      fundingType: 'Cofinancement Collectivité + Diaspora',
    });
    setSubView('projects');
    showToast('Projet territorial enregistré à l’étape 1 (Identification) pour diagnostic et vérification humaine.');
  };

  const handleSubmitPledge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pledgeTarget || !pledgeForm.contributorName.trim() || !pledgeForm.amount.trim()) return;
    const rec: PledgeRecord = {
      id: `plg-${Date.now()}`,
      dossierId: pledgeTarget.id,
      dossierTitle: pledgeTarget.title,
      contributorName: pledgeForm.contributorName.trim(),
      contributorType: pledgeForm.contributorType,
      currency: pledgeForm.currency,
      amount: pledgeForm.amount.trim(),
      contact: pledgeForm.contact.trim(),
      createdAt: new Date().toLocaleDateString('fr-FR'),
    };
    const next = [rec, ...pledges];
    setPledges(next);
    try {
      localStorage.setItem(PLEDGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    void persistToSupabaseTable('project_pledges', {
      project_id: rec.dossierId,
      contributor_name: rec.contributorName,
      contributor_type: rec.contributorType,
      currency: rec.currency,
      amount: rec.amount,
      contact: rec.contact,
    });
    setPledgeTarget(null);
    setPledgeForm({ contributorName: '', contributorType: 'Diaspora', currency: 'FCFA', amount: '', contact: '' });
    showToast('Intention de contribution enregistrée (le compteur vérifié ne s’incrémente qu’après encaissement confirmé via partenaire agréé).');
  };

  return (
    <div className="v15-dev-root">
      {/* BANDEAU STRATÉGIQUE NENYO DEVELOPMENT & GLOBAL FUNDING */}
      <section className="v15-dev-hero">
        <span className="v15-dev-badge">
          <HeartHandshake size={13} /> PILIER 04 · NENYO DEVELOPMENT & GLOBAL FUNDING
        </span>
        <h1>Financement autonome & transparent des territoires africains</h1>
        <p>
          Transformez un besoin local (forage, école, dispensaire, unité agricole, énergie solaire) en dossier vérifié, finançable par tranches auprès de la diaspora, des ONG, des fondations, des entreprises (RSE) et des institutions — sans attendre passivement.
        </p>

        <div className="v171-sync-row">
          <span className={`v171-sync-pill ${cloudStatus === 'connected' ? 'is-live' : 'is-local'}`}>
            {cloudStatus === 'connected'
              ? 'Supabase connecté · Projets synchronisés'
              : cloudStatus === 'checking'
              ? 'Vérification Supabase…'
              : 'Mode local (non synchronisé) · Aucun paiement réel actif'}
          </span>
        </div>
        <div className="v15-dev-nav">
          <button
            type="button"
            className={`v15-dev-tab ${subView === 'projects' ? 'active' : ''}`}
            onClick={() => setSubView('projects')}
          >
            <Compass size={14} /> Projets finançables ({dossiers.length})
          </button>
          <button
            type="button"
            className={`v15-dev-tab ${subView === 'submit' ? 'active' : ''}`}
            onClick={() => setSubView('submit')}
          >
            <Plus size={14} /> Soumettre un projet territorial
          </button>
          <button
            type="button"
            className={`v15-dev-tab ${subView === 'subscriptions' ? 'active' : ''}`}
            onClick={() => setSubView('subscriptions')}
          >
            <Sparkles size={14} /> Abonnements & Parrainage Diaspora
          </button>
        </div>
      </section>

      {toast && (
        <div className="v14-toast">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* ==================== VUE 1 : PROJETS & CYCLE EN 8 ÉTAPES ==================== */}
      {subView === 'projects' && (
        <>
          <div className="v15-compliance-strip">
            <ShieldCheck size={16} />
            <span>
              <strong>Règle de transparence absolue :</strong> aucun fonds n’est simulé. Les montants mobilisés restent à <strong>0 FCFA vérifié</strong> jusqu’à confirmation comptable par un opérateur de paiement / escrow légalement habilité. Les dons, subventions et investissements réglementés suivent des circuits distincts.
            </span>
          </div>

          <div className="v16-proj-counters">
            <div><strong>{dossiers.length}</strong><span>Projets publiés</span></div>
            <div><strong>{dossiers.filter((x) => x.currentStage === 8).length}</strong><span>Achevés</span></div>
            <div><strong>{dossiers.filter((x) => x.currentStage === 7).length}</strong><span>En cours</span></div>
            <div><strong>{dossiers.filter((x) => x.currentStage < 7).length}</strong><span>À financer</span></div>
          </div>

          <div className="v14-cat-pills">
            {['Tous', 'Éducation', 'Eau & Assainissement', 'Agro-industrie', 'Santé', 'Énergie Solaire', 'Infrastructures'].map((sec) => (
              <button
                key={sec}
                type="button"
                className={`v14-cat-pill ${selectedSector === sec ? 'active' : ''}`}
                onClick={() => setSelectedSector(sec)}
              >
                {sec}
              </button>
            ))}
          </div>

          <div className="v15-dossiers-stack">
            {filteredDossiers.map((d) => {
              const dossierPledges = pledges.filter((p) => p.dossierId === d.id);
              return (
                <article key={d.id} className="v15-dossier-card v18-dossier-photo-card">
                  <div className="v18-dossier-cover">
                    <img src={SECTOR_IMAGE[d.sector] || '/images/chantier-danyi-wetrope.jpg'} alt={d.title} />
                    <div className="v18-dossier-cover-scrim" />
                    <div className="v18-dossier-cover-badges">
                      <span className="v12-tag-purple">{d.sector}</span>
                      {d.verifiedHuman ? (
                        <span className="v12-tag-green">
                          <FileCheck2 size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                          Vérifié humainement
                        </span>
                      ) : (
                        <span className="v15-pending-tag">En vérification</span>
                      )}
                    </div>
                  </div>
                  <div className="v18-dossier-inner">
                  <div className="v15-dossier-top">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                      <span className="v12-tag-coral">{d.fundingType}</span>
                    </div>
                    {onOpenTerritory && (
                      <button
                        type="button"
                        className="v14-origin-link"
                        onClick={() => onOpenTerritory(d.territoryUnitId)}
                      >
                        <MapPin size={12} /> {d.territoryName} →
                      </button>
                    )}
                  </div>

                  <h3>{d.title}</h3>
                  <p className="v15-dossier-desc">{d.summary}</p>

                  <div className="v18-dossier-meta-grid">
                    <div className="v18-meta-cell">
                      <span className="v18-meta-label"><Building2 size={13} /> Porteur du projet</span>
                      <strong>{d.actorName}</strong>
                      <small>{d.actorType}</small>
                    </div>
                    <div className="v18-meta-cell">
                      <span className="v18-meta-label"><Users size={13} /> Bénéficiaires</span>
                      <strong>{d.beneficiaries}</strong>
                    </div>
                  </div>

                  {/* CYCLE DE VIE EN 8 ÉTAPES */}
                  <div className="v15-lifecycle-wrap">
                    <div className="v15-sub-kicker">CYCLE DE VIE DU PROJET (8 ÉTAPES)</div>
                    <div className="v15-stages-strip">
                      {LIFECYCLE_STAGES.map((st) => (
                        <div
                          key={st.step}
                          className={`v15-stage-pill ${
                            st.step < d.currentStage ? 'done' : st.step === d.currentStage ? 'current' : ''
                          }`}
                          title={st.label}
                        >
                          <span>{st.step}. {st.short}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* TRANSPARENCE FINANCIÈRE & FINANCEMENT PAR TRANCHES */}
                  <div className="v16-five-states">
                    <div className="v15-fin-box">
                      <span>Objectif budgétaire</span>
                      <strong>{d.budgetTargetFcfa.toLocaleString('fr-FR')} FCFA</strong>
                    </div>
                    <div className="v15-fin-box">
                      <span>1. Fonds promis ({dossierPledges.length})</span>
                      <strong>{dossierPledges.length > 0 ? `${dossierPledges.length} engagement(s)` : '0 FCFA'}</strong>
                    </div>
                    <div className="v15-fin-box">
                      <span>2. Reçus confirmés (Escrow)</span>
                      <strong style={{ color: '#00966E' }}>{d.verifiedMobilizedFcfa.toLocaleString('fr-FR')} FCFA</strong>
                    </div>
                    <div className="v15-fin-box">
                      <span>3. Solde disponible</span>
                      <strong>{d.verifiedMobilizedFcfa.toLocaleString('fr-FR')} FCFA</strong>
                    </div>
                    <div className="v15-fin-box">
                      <span>4. Engagés / 5. Payés</span>
                      <strong>0 FCFA / 0 FCFA</strong>
                    </div>
                  </div>

                  <div className="v15-tranches-list">
                    <div className="v15-sub-kicker">DÉBLOCAGE PAR TRANCHES SUR PREUVES TERRAIN</div>
                    {d.tranches.map((tr) => (
                      <div key={tr.label} className="v15-tranche-row">
                        <span>{tr.label}</span>
                        <strong>{tr.percent} % · {tr.status}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="v15-dossier-foot">
                    <div className="v15-sources-row">
                      <Globe2 size={13} />
                      {d.fundingSources.map((src) => (
                        <span key={src} className="v15-source-chip">{src}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="v14-rfq-primary"
                      style={{ background: '#FF6B35', maxWidth: 260 }}
                      onClick={() => setPledgeTarget(d)}
                    >
                      <HeartHandshake size={14} /> Contribuer / Parrainer (Multidevise)
                    </button>
                  </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* ==================== VUE 2 : SOUMETTRE UN PROJET TERRITORIAL ==================== */}
      {subView === 'submit' && (
        <div className="v14-workspace-panel">
          <div className="v14-ws-header">
            <div>
              <h2>Soumettre un besoin ou projet territorial ({activeTerritoryName})</h2>
              <p>Toute communauté, commune, association, école ou coopérative peut initier un dossier à l’étape 1 pour diagnostic et publication internationale.</p>
            </div>
          </div>

          <form className="v14-seller-form" onSubmit={handleSubmitProject}>
            <label>
              <span>Type d’acteur porteur</span>
              <select
                value={newProj.actorType}
                onChange={(e) => setNewProj({ ...newProj, actorType: e.target.value as DevelopmentProjectDossier['actorType'] })}
              >
                <option value="Village / Communauté">Village / Communauté</option>
                <option value="Commune / Collectivité">Commune / Collectivité</option>
                <option value="Association / ONG">Association / ONG</option>
                <option value="École / Centre de santé">École / Centre de santé</option>
                <option value="Coopérative">Coopérative</option>
              </select>
            </label>

            <label>
              <span>Nom de l’organisation / comité porteur *</span>
              <input
                type="text"
                required
                placeholder="Ex : Comité de Développement du Village..."
                value={newProj.actorName}
                onChange={(e) => setNewProj({ ...newProj, actorName: e.target.value })}
              />
            </label>

            <label>
              <span>Secteur prioritaire</span>
              <select
                value={newProj.sector}
                onChange={(e) => setNewProj({ ...newProj, sector: e.target.value as DevelopmentProjectDossier['sector'] })}
              >
                <option value="Eau & Assainissement">Eau & Assainissement</option>
                <option value="Éducation">Éducation</option>
                <option value="Santé">Santé</option>
                <option value="Énergie Solaire">Énergie Solaire</option>
                <option value="Agro-industrie">Agro-industrie</option>
                <option value="Infrastructures">Infrastructures</option>
              </select>
            </label>

            <label>
              <span>Mécanisme de financement visé</span>
              <select
                value={newProj.fundingType}
                onChange={(e) => setNewProj({ ...newProj, fundingType: e.target.value as DevelopmentProjectDossier['fundingType'] })}
              >
                <option value="Cofinancement Collectivité + Diaspora">Cofinancement Collectivité + Diaspora</option>
                <option value="Don & Mécénat">Don & Mécénat</option>
                <option value="Subvention ONG / Fondation">Subvention ONG / Fondation</option>
                <option value="Investissement productif (partenaire agréé)">Investissement productif (partenaire agréé)</option>
              </select>
            </label>

            <label className="v14-span-2">
              <span>Intitulé du projet *</span>
              <input
                type="text"
                required
                placeholder="Ex : Électrification solaire du centre de santé..."
                value={newProj.title}
                onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
              />
            </label>

            <label>
              <span>Budget estimé (FCFA) *</span>
              <input
                type="number"
                required
                placeholder="Ex : 12000000"
                value={newProj.budgetTargetFcfa}
                onChange={(e) => setNewProj({ ...newProj, budgetTargetFcfa: e.target.value })}
              />
            </label>

            <label>
              <span>Bénéficiaires directs</span>
              <input
                type="text"
                placeholder="Ex : 1 200 habitants / 300 élèves"
                value={newProj.beneficiaries}
                onChange={(e) => setNewProj({ ...newProj, beneficiaries: e.target.value })}
              />
            </label>

            <label className="v14-span-2">
              <span>Diagnostic du besoin & objectifs</span>
              <textarea
                rows={3}
                placeholder="Décrivez la situation actuelle, l’impact attendu et les pièces justificatives disponibles..."
                value={newProj.summary}
                onChange={(e) => setNewProj({ ...newProj, summary: e.target.value })}
              />
            </label>

            <div className="v14-span-2" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="v14-detail-btn" onClick={() => setSubView('projects')}>
                Annuler
              </button>
              <button type="submit" className="v14-rfq-primary" style={{ background: '#5B2D8E' }}>
                <Plus size={15} /> Soumettre le dossier à l’étape 1
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== VUE 3 : ABONNEMENTS MULTI-ACTEURS & PARRAINAGE ==================== */}
      {subView === 'subscriptions' && (
        <div className="v15-subs-stack">
          <div className="v15-compliance-strip">
            <Layers size={16} />
            <span>
              <strong>Gouvernance & Parrainage :</strong> l’abonnement finance l’infrastructure et donne des capacités numériques avancées, mais n’achète jamais une légitimité officielle ni une influence publique. Une <strong>diaspora</strong> ou une <strong>fondation</strong> peut parrainer directement l’abonnement d’un village, d’une commune ou d’une association.
            </span>
          </div>

          <div className="v15-subs-grid">
            {SUBSCRIPTION_TIERS.map((tier) => (
              <div key={tier.id} className="v15-sub-card">
                <div className="v15-sub-top">
                  <span className="v15-sub-badge" style={{ background: `${tier.accent}18`, color: tier.accent }}>
                    {tier.badge}
                  </span>
                </div>
                <h3>{tier.audience}</h3>
                <div className="v15-sub-price" style={{ color: tier.accent }}>{tier.price}</div>
                <ul>
                  {tier.features.map((f) => (
                    <li key={f}>
                      <CheckCircle2 size={14} style={{ color: '#00966E', flexShrink: 0 }} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="v14-rfq-primary"
                  style={{ background: tier.accent, marginTop: 'auto' }}
                  onClick={() => showToast(`Demande d’activation / parrainage « ${tier.audience} » enregistrée.`)}
                >
                  Activer ou parrainer cette formule
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODALE D'INTENTION DE CONTRIBUTION / PARRAINAGE MULTIDEVISE */}
      {pledgeTarget && (
        <div className="v14-modal-backdrop" onClick={() => setPledgeTarget(null)}>
          <div className="v14-modal-sheet compact" onClick={(e) => e.stopPropagation()}>
            <div className="v14-modal-head">
              <div>
                <span className="v14-modal-kicker">MOBILISATION MULTIDEVISE · ESCROW PARTENAIRE AGRÉÉ</span>
                <h2>{pledgeTarget.title}</h2>
              </div>
              <button type="button" className="v14-close-btn" onClick={() => setPledgeTarget(null)}>
                <X size={18} />
              </button>
            </div>

            <form className="v14-rfq-form" onSubmit={handleSubmitPledge}>
              <label>
                <span>Votre nom / Organisation / Diaspora *</span>
                <input
                  type="text"
                  required
                  placeholder="Ex : Association Diaspora Danyi Europe / Fondation..."
                  value={pledgeForm.contributorName}
                  onChange={(e) => setPledgeForm({ ...pledgeForm, contributorName: e.target.value })}
                />
              </label>
              <label>
                <span>Catégorie de financeur</span>
                <select
                  value={pledgeForm.contributorType}
                  onChange={(e) => setPledgeForm({ ...pledgeForm, contributorType: e.target.value })}
                >
                  <option>Diaspora</option>
                  <option>Habitant / Communauté</option>
                  <option>ONG internationale</option>
                  <option>Fondation philanthropique</option>
                  <option>Entreprise (RSE / Mécénat)</option>
                  <option>Collectivité / Institution</option>
                </select>
              </label>
              <div className="v14-rfq-row">
                <label>
                  <span>Devise</span>
                  <select
                    value={pledgeForm.currency}
                    onChange={(e) => setPledgeForm({ ...pledgeForm, currency: e.target.value as 'FCFA' | 'EUR' | 'USD' })}
                  >
                    <option value="FCFA">FCFA (XOF)</option>
                    <option value="EUR">Euro (EUR)</option>
                    <option value="USD">Dollar (USD)</option>
                  </select>
                </label>
                <label>
                  <span>Montant d’engagement *</span>
                  <input
                    type="text"
                    required
                    placeholder="Ex : 250 000"
                    value={pledgeForm.amount}
                    onChange={(e) => setPledgeForm({ ...pledgeForm, amount: e.target.value })}
                  />
                </label>
              </div>
              <label>
                <span>Contact (WhatsApp ou Email) *</span>
                <input
                  type="text"
                  required
                  placeholder="+33 / +228 ou email"
                  value={pledgeForm.contact}
                  onChange={(e) => setPledgeForm({ ...pledgeForm, contact: e.target.value })}
                />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="v14-detail-btn" onClick={() => setPledgeTarget(null)}>
                  Annuler
                </button>
                <button type="submit" className="v14-rfq-primary" style={{ background: '#00966E' }}>
                  <CheckCircle2 size={15} /> Enregistrer mon engagement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
