import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  FolderKanban,
  Plus,
  Send,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import { enqueueOfflineMutation, generateIdempotencyKey } from '../../services/offlineSyncEngine';
import { invokeCreatePaymentIntent } from '../../services/supabaseClient';
import {
  AdministrativeUnit,
  CountryConfig,
  EconomyListing,
  ListingCategory,
  MarketRequestRecord,
  PaymentIntentRecord,
  ProjectRecord,
} from '../../types/nenyo';
import { StatusBadge } from './StatusBadge';

interface Props {
  initialMode: 'projects' | 'economy';
  initialCategory?: ListingCategory | 'all';
  activeUnit: AdministrativeUnit;
  activeCountry: CountryConfig;
  liteMode: boolean;
  projects: ProjectRecord[];
  listings: EconomyListing[];
  paymentIntents: PaymentIntentRecord[];
  onCreatePaymentIntent: (intent: PaymentIntentRecord) => void;
  onAddProject: (project: ProjectRecord) => void;
  onAddListing: (listing: EconomyListing) => void;
  onCreateMarketRequest: (req: MarketRequestRecord) => void;
}

const LIFECYCLE_LABELS: Array<{ key: ProjectRecord['stage']; label: string }> = [
  { key: 'identification', label: '1. Besoin' },
  { key: 'conception', label: '2. Conception' },
  { key: 'verification', label: '3. Vérification' },
  { key: 'publication', label: '4. Publication' },
  { key: 'mobilisation', label: '5. Mobilisation' },
  { key: 'execution', label: '6. Exécution' },
  { key: 'evaluation', label: '7. Impact' },
];

const CATEGORY_LABELS: Record<ListingCategory | 'all', string> = {
  all: 'Tout voir',
  product: 'Produits locaux',
  service: 'Services',
  job: 'Emplois',
  tourism: 'Tourisme',
  opportunity: 'Opportunités B2B',
  real_estate: 'Immobilier',
};

export const EconomyAndProjectsView: React.FC<Props> = ({
  initialMode,
  initialCategory = 'all',
  activeUnit,
  activeCountry,
  liteMode,
  projects,
  listings,
  paymentIntents,
  onCreatePaymentIntent,
  onAddProject,
  onAddListing,
  onCreateMarketRequest,
}) => {
  const [mode, setMode] = useState<'projects' | 'economy'>(initialMode);
  const [category, setCategory] = useState<ListingCategory | 'all'>(initialCategory);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const [amount, setAmount] = useState<string>('5000');
  const [provider, setProvider] = useState<string>(activeCountry.paymentRails[0] || 'PSP agréé');
  const [intentFeedback, setIntentFeedback] = useState<string | null>(null);

  // Modals création & interaction
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [listingModalOpen, setListingModalOpen] = useState(false);
  const [activeListingForRequest, setActiveListingForRequest] = useState<EconomyListing | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  // Formulaire Nouveau Projet
  const [prjTitle, setPrjTitle] = useState('');
  const [prjSector, setPrjSector] = useState<ProjectRecord['sector']>('Éducation');
  const [prjCarrier, setPrjCarrier] = useState('');
  const [prjTarget, setPrjTarget] = useState('5000000');
  const [prjBeneficiaries, setPrjBeneficiaries] = useState('');
  const [prjSummary, setPrjSummary] = useState('');

  // Formulaire Nouvelle Offre
  const [lstTitle, setLstTitle] = useState('');
  const [lstCat, setLstCat] = useState<ListingCategory>('product');
  const [lstProvider, setLstProvider] = useState('');
  const [lstPrice, setLstPrice] = useState('');
  const [lstDesc, setLstDesc] = useState('');

  // Formulaire Demande Marché
  const [reqName, setReqName] = useState('');
  const [reqContact, setReqContact] = useState('');
  const [reqMsg, setReqMsg] = useState('');

  useEffect(() => {
    setProvider(activeCountry.paymentRails[0] || 'PSP agréé');
  }, [activeCountry]);

  const selectedProject = projects.find((p) => p.id === selectedProjectId) || projects[0];
  const filteredListings =
    category === 'all' ? listings : listings.filter((l) => l.category === category);

  const handleRequestContribution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;
    const numericAmount = Math.max(500, Number(amount) || 0);
    const idempotencyKey = generateIdempotencyKey('pay');

    const intent: PaymentIntentRecord = {
      id: `pi-${Date.now().toString(36)}`,
      idempotencyKey,
      projectId: selectedProject.id,
      projectTitle: selectedProject.title,
      amount: numericAmount,
      currency: activeCountry.currency,
      provider,
      status: 'EN_ATTENTE_PSP',
      createdAt: new Date().toISOString(),
      note: 'Intention enregistrée. Aucun fonds n’est comptabilisé avant confirmation signée du prestataire de paiement.',
    };

    onCreatePaymentIntent(intent);
    const serverRes = await invokeCreatePaymentIntent({
      idempotencyKey,
      projectId: selectedProject.id,
      amount: numericAmount,
      currency: activeCountry.currency,
      provider,
    });
    setIntentFeedback(
      serverRes.ok
        ? `${serverRes.message} (${numericAmount.toLocaleString('fr-FR')} ${activeCountry.currency}, réf. ${idempotencyKey.slice(0, 18)}…).`
        : 
      `Intention de contribution créée (${numericAmount.toLocaleString('fr-FR')} ${activeCountry.currency} via ${provider}, réf. ${idempotencyKey.slice(0, 18)}…). Statut : EN_ATTENTE_PSP.`
    );
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prjTitle.trim() || !prjCarrier.trim()) return;

    const queued = await enqueueOfflineMutation('projects', 'INSERT', {
      unit_id: activeUnit.id,
      title: prjTitle.trim(),
      sector: prjSector,
      carrier: prjCarrier.trim(),
      target_amount: Math.max(100000, Number(prjTarget) || 0),
      currency: activeCountry.currency,
      stage: 'identification',
      provenance_status: 'declared',
    });

    const created: ProjectRecord = {
      id: `prj-local-${Date.now().toString(36)}`,
      unitId: activeUnit.id,
      locality: `${activeUnit.chefLieu || activeUnit.name} · ${activeUnit.name}`,
      title: prjTitle.trim(),
      sector: prjSector,
      carrier: prjCarrier.trim(),
      stage: 'identification',
      targetAmount: Math.max(100000, Number(prjTarget) || 0),
      mobilizedAmount: 0,
      currency: activeCountry.currency,
      contributorsCount: 0,
      imageUrl: '/images/chantier-danyi-wetrope.jpg',
      summary: prjSummary.trim() || 'Proposition territoriale enregistrée en étape 1 (Identification).',
      beneficiaries: prjBeneficiaries.trim() || 'Communauté locale (à préciser en phase de conception)',
      proofs: [],
      provenance: {
        status: 'declared',
        source: `Proposition locale hors-ligne (${queued.idempotencyKey.slice(0, 16)}…)`,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    };

    onAddProject(created);
    setSelectedProjectId(created.id);
    setProjectModalOpen(false);
    setPrjTitle('');
    setPrjCarrier('');
    setPrjBeneficiaries('');
    setPrjSummary('');
    setActionFeedback('Votre proposition de projet a été enregistrée en file hors-ligne (statut : Déclaré, étape 1 : Besoin).');
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lstTitle.trim() || !lstProvider.trim()) return;

    const queued = await enqueueOfflineMutation('economy_listings', 'INSERT', {
      unit_id: activeUnit.id,
      category: lstCat,
      title: lstTitle.trim(),
      provider_name: lstProvider.trim(),
      price_label: lstPrice.trim() || 'Sur devis',
      provenance_status: 'declared',
    });

    const workflowByCat: Record<ListingCategory, string> = {
      product: 'Demander un devis',
      service: 'Prendre contact',
      job: 'Postuler',
      tourism: 'Réserver',
      opportunity: 'Proposer un partenariat',
      real_estate: 'Demander une visite',
    };

    const created: EconomyListing = {
      id: `eco-local-${Date.now().toString(36)}`,
      unitId: activeUnit.id,
      locality: `${activeUnit.chefLieu || activeUnit.name} · ${activeUnit.countryIso2}`,
      category: lstCat,
      title: lstTitle.trim(),
      providerName: lstProvider.trim(),
      providerVerified: false,
      priceLabel: lstPrice.trim() || 'Sur devis',
      workflowLabel: workflowByCat[lstCat],
      description: lstDesc.trim() || 'Annonce locale publiée sur NENYO en attente de vérification.',
      provenance: {
        status: 'declared',
        source: `Publication locale (${queued.idempotencyKey.slice(0, 16)}…)`,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    };

    onAddListing(created);
    setListingModalOpen(false);
    setLstTitle('');
    setLstProvider('');
    setLstPrice('');
    setLstDesc('');
    setActionFeedback('Votre offre a été ajoutée au catalogue local (statut : Déclaré, en file hors-ligne).');
  };

  const handleSubmitMarketRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeListingForRequest || !reqName.trim() || !reqContact.trim()) return;

    const queued = await enqueueOfflineMutation('market_requests', 'INSERT', {
      listing_id: activeListingForRequest.id,
      requester_name: reqName.trim(),
      contact: reqContact.trim(),
      message: reqMsg.trim(),
    });

    const record: MarketRequestRecord = {
      id: queued.id,
      idempotencyKey: queued.idempotencyKey,
      listingId: activeListingForRequest.id,
      listingTitle: activeListingForRequest.title,
      providerName: activeListingForRequest.providerName,
      workflowLabel: activeListingForRequest.workflowLabel,
      requesterName: reqName.trim(),
      contact: reqContact.trim(),
      message: reqMsg.trim(),
      createdAt: queued.createdAt,
      status: 'ENREGISTRE_HORS_LIGNE',
    };

    onCreateMarketRequest(record);
    setActiveListingForRequest(null);
    setReqName('');
    setReqContact('');
    setReqMsg('');
    setActionFeedback(
      `Demande enregistrée (${queued.idempotencyKey.slice(0, 18)}…) pour ${record.providerName}. Retrouvez-la dans « Compte > Mes demandes ».`
    );
  };

  return (
    <div className="v6-stack">
      <div className="v6-page-header">
        <div>
          <span className="v6-eyebrow">Économie & Développement Local · {activeCountry.flag} {activeUnit.name}</span>
          <h1>{mode === 'projects' ? 'Projets territoriaux & transparence' : 'Marché, services & opportunités'}</h1>
          <p className="v6-muted">
            {mode === 'projects'
              ? 'Suivi complet du cycle de vie des projets, preuves documentées et paiements exclusivement via opérateurs agréés.'
              : 'Catalogue structuré par type d’offre : produits locaux, artisans, emplois, tourisme et partenariats.'}
          </p>
        </div>
        {mode === 'projects' ? (
          <button type="button" className="btn-primary" onClick={() => setProjectModalOpen(true)}>
            <Plus size={15} /> Proposer un projet
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={() => setListingModalOpen(true)}>
            <Plus size={15} /> Publier une offre
          </button>
        )}
      </div>

      {actionFeedback && (
        <div className="v6-notice v6-notice-ok">
          <CheckCircle2 size={16} />
          <span>{actionFeedback}</span>
        </div>
      )}

      <div className="v6-subtabs">
        <button
          type="button"
          className={`v6-subtab ${mode === 'projects' ? 'active' : ''}`}
          onClick={() => setMode('projects')}
        >
          <FolderKanban size={15} /> Projets ({projects.length})
        </button>
        <button
          type="button"
          className={`v6-subtab ${mode === 'economy' ? 'active' : ''}`}
          onClick={() => setMode('economy')}
        >
          <ShoppingBag size={15} /> Marché & Services ({listings.length})
        </button>
      </div>

      {mode === 'projects' && selectedProject ? (
        <div className="v6-stack">
          <div className="v6-scroll-pills">
            {projects.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`v6-filter-pill ${p.id === selectedProject.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedProjectId(p.id);
                  setIntentFeedback(null);
                }}
              >
                {p.title}
              </button>
            ))}
          </div>

          <div className="v6-split-section">
            <div className="v6-card">
              {!liteMode && (
                <div className="v6-project-thumb-wrap">
                  <img src={selectedProject.imageUrl} alt={selectedProject.title} className="v6-project-thumb" />
                </div>
              )}
              <div className="v6-card-top" style={{ marginTop: liteMode ? 0 : 14 }}>
                <span className="v6-eyebrow">{selectedProject.locality}</span>
                <StatusBadge status={selectedProject.provenance.status} title={selectedProject.provenance.source} />
              </div>
              <h2>{selectedProject.title}</h2>
              <p className="v6-muted">Porteur : <strong>{selectedProject.carrier}</strong></p>
              <p style={{ marginTop: 8 }}>{selectedProject.summary}</p>
              <p className="v6-muted" style={{ marginTop: 8 }}>
                Bénéficiaires visés : {selectedProject.beneficiaries}
              </p>

              {/* CYCLE DE VIE 7 ÉTAPES */}
              <div className="v6-lifecycle">
                {LIFECYCLE_LABELS.map((step) => {
                  const isCurrent = step.key === selectedProject.stage;
                  return (
                    <span key={step.key} className={`v6-step-chip ${isCurrent ? 'current' : ''}`}>
                      {step.label}
                    </span>
                  );
                })}
              </div>

              {/* PREUVES VISUELLES */}
              <div style={{ marginTop: 20 }}>
                <h3>Pièces justificatives & suivi terrain</h3>
                {selectedProject.proofs.length === 0 ? (
                  <p className="v6-muted">
                    Aucune pièce d’exécution publiée à ce stade (projet en phase d’identification ou de conception).
                  </p>
                ) : (
                  <div className="v6-proofs-list">
                    {selectedProject.proofs.map((prf) => (
                      <div key={prf.id} className="v6-proof-item">
                        {!liteMode && prf.imageUrl && (
                          <img src={prf.imageUrl} alt={prf.title} className="v6-proof-img" />
                        )}
                        <div className="v6-proof-body">
                          <div className="v6-card-top">
                            <strong>{prf.title}</strong>
                            <StatusBadge status={prf.status} />
                          </div>
                          <div className="v6-muted">{prf.location} · GPS {prf.gps} · {prf.date}</div>
                          <p className="v6-provenance-line">{prf.note}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* COLONNE CONTRIBUTION CONFORME PSP (ADAPTÉE AU PAYS ACTIF) */}
            <div className="v6-stack">
              <form className="v6-card v6-form" onSubmit={handleRequestContribution}>
                <h3>Initier une contribution</h3>
                <div className="v6-project-meta-row">
                  <div>
                    <span className="v6-meta-label">Objectif</span>
                    <strong>{selectedProject.targetAmount.toLocaleString('fr-FR')} {selectedProject.currency}</strong>
                  </div>
                  <div>
                    <span className="v6-meta-label">Encaissé vérifié</span>
                    <strong>{selectedProject.mobilizedAmount.toLocaleString('fr-FR')} {selectedProject.currency}</strong>
                  </div>
                </div>

                <div className="v6-notice v6-notice-info">
                  <ShieldCheck size={16} />
                  <span>
                    NENYO ne conserve aucun dépôt et ne crédite jamais un projet depuis le navigateur. Toute contribution réelle transite par un prestataire de paiement agréé ({activeCountry.name}) avec confirmation serveur signée.
                  </span>
                </div>

                <label className="v6-field">
                  <span>Montant ({activeCountry.currency})</span>
                  <input
                    type="number"
                    min={500}
                    step={500}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </label>

                <label className="v6-field">
                  <span>Opérateur partenaire ({activeCountry.flag} {activeCountry.name})</span>
                  <select value={provider} onChange={(e) => setProvider(e.target.value)}>
                    {activeCountry.paymentRails.map((rail) => (
                      <option key={rail} value={rail}>{rail}</option>
                    ))}
                  </select>
                </label>

                <button type="submit" className="btn-primary">
                  Créer une demande de paiement
                </button>

                {intentFeedback && (
                  <div className="v6-notice v6-notice-ok">
                    <CheckCircle2 size={16} />
                    <span>{intentFeedback}</span>
                  </div>
                )}
              </form>

              {paymentIntents.length > 0 && (
                <div className="v6-card">
                  <h3>Mes demandes de paiement ({paymentIntents.length})</h3>
                  <div className="v6-places-stack">
                    {paymentIntents.map((pi) => (
                      <div key={pi.id} className="v6-place-row">
                        <div>
                          <strong>{pi.amount.toLocaleString('fr-FR')} {pi.currency}</strong>
                          <div className="v6-muted">{pi.provider}</div>
                          <div className="v6-provenance-line">Clé : {pi.idempotencyKey.slice(0, 22)}…</div>
                        </div>
                        <span className="pill pill-amber">{pi.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="v6-stack">
          <div className="v6-scroll-pills">
            {(['all', 'product', 'service', 'job', 'tourism', 'opportunity'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                className={`v6-filter-pill ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <div className="v6-cards-grid">
            {filteredListings.map((item) => (
              <div key={item.id} className="v6-card">
                {!liteMode && item.imageUrl && (
                  <div className="v6-listing-thumb-wrap">
                    <img src={item.imageUrl} alt={item.title} className="v6-listing-thumb" />
                  </div>
                )}
                <div className="v6-card-top" style={{ marginTop: !liteMode && item.imageUrl ? 12 : 0 }}>
                  <span className="v6-eyebrow">{CATEGORY_LABELS[item.category]}</span>
                  <StatusBadge status={item.provenance.status} title={item.provenance.source} />
                </div>
                <h3>{item.title}</h3>
                <p className="v6-muted">
                  {item.providerName} · {item.locality}
                </p>
                <p style={{ marginTop: 8 }}>{item.description}</p>
                <div className="v6-infra-foot" style={{ marginTop: 14 }}>
                  <strong>{item.priceLabel}</strong>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setActiveListingForRequest(item)}
                  >
                    <Briefcase size={14} /> {item.workflowLabel}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL PROPOSER UN PROJET */}
      {projectModalOpen && (
        <div className="v6-modal-backdrop" role="dialog" aria-modal="true" aria-label="Proposer un projet">
          <div className="v6-modal">
            <div className="v6-card-top">
              <h3>Proposer un projet territorial</h3>
              <button type="button" className="v6-icon-close" onClick={() => setProjectModalOpen(false)} aria-label="Fermer">
                <X size={18} />
              </button>
            </div>
            <p className="v6-muted" style={{ marginBottom: 12 }}>
              Déposez un besoin local (Étape 1 : Identification). Le projet restera en statut <strong>Déclaré</strong> jusqu’à vérification indépendante.
            </p>
            <form className="v6-form" onSubmit={handleCreateProject}>
              <label className="v6-field">
                <span>Intitulé du projet</span>
                <input type="text" value={prjTitle} onChange={(e) => setPrjTitle(e.target.value)} placeholder="Ex. Éclairage solaire du marché de Yikpa" required />
              </label>
              <label className="v6-field">
                <span>Secteur</span>
                <select value={prjSector} onChange={(e) => setPrjSector(e.target.value as ProjectRecord['sector'])}>
                  <option value="Éducation">Éducation</option>
                  <option value="Eau & Énergie">Eau & Énergie</option>
                  <option value="Agriculture">Agriculture</option>
                  <option value="Santé">Santé</option>
                  <option value="Routes & Mobilité">Routes & Mobilité</option>
                </select>
              </label>
              <label className="v6-field">
                <span>Organisation / Porteur</span>
                <input type="text" value={prjCarrier} onChange={(e) => setPrjCarrier(e.target.value)} placeholder="Ex. CVD ou Association locale" required />
              </label>
              <label className="v6-field">
                <span>Budget indicatif ({activeCountry.currency})</span>
                <input type="number" min={100000} step={100000} value={prjTarget} onChange={(e) => setPrjTarget(e.target.value)} required />
              </label>
              <label className="v6-field">
                <span>Bénéficiaires estimés</span>
                <input type="text" value={prjBeneficiaries} onChange={(e) => setPrjBeneficiaries(e.target.value)} placeholder="Ex. 450 habitants du canton" />
              </label>
              <label className="v6-field">
                <span>Description du besoin</span>
                <textarea rows={3} value={prjSummary} onChange={(e) => setPrjSummary(e.target.value)} required />
              </label>
              <button type="submit" className="btn-primary">
                <Send size={15} /> Soumettre le projet
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PUBLIER UNE OFFRE */}
      {listingModalOpen && (
        <div className="v6-modal-backdrop" role="dialog" aria-modal="true" aria-label="Publier une offre">
          <div className="v6-modal">
            <div className="v6-card-top">
              <h3>Publier une offre sur {activeUnit.name}</h3>
              <button type="button" className="v6-icon-close" onClick={() => setListingModalOpen(false)} aria-label="Fermer">
                <X size={18} />
              </button>
            </div>
            <form className="v6-form" onSubmit={handleCreateListing} style={{ marginTop: 10 }}>
              <label className="v6-field">
                <span>Catégorie</span>
                <select value={lstCat} onChange={(e) => setLstCat(e.target.value as ListingCategory)}>
                  <option value="product">Produit local</option>
                  <option value="service">Service / Artisan</option>
                  <option value="job">Offre d’emploi</option>
                  <option value="tourism">Tourisme / Circuit</option>
                  <option value="opportunity">Opportunité B2B</option>
                </select>
              </label>
              <label className="v6-field">
                <span>Titre de l’offre</span>
                <input type="text" value={lstTitle} onChange={(e) => setLstTitle(e.target.value)} placeholder="Ex. Miel de forêt du plateau de Danyi" required />
              </label>
              <label className="v6-field">
                <span>Entreprise / Coopérative / Porteur</span>
                <input type="text" value={lstProvider} onChange={(e) => setLstProvider(e.target.value)} required />
              </label>
              <label className="v6-field">
                <span>Tarif ou condition</span>
                <input type="text" value={lstPrice} onChange={(e) => setLstPrice(e.target.value)} placeholder={`Ex. 4 500 ${activeCountry.currency} / litre`} />
              </label>
              <label className="v6-field">
                <span>Description</span>
                <textarea rows={3} value={lstDesc} onChange={(e) => setLstDesc(e.target.value)} required />
              </label>
              <button type="submit" className="btn-primary">
                <Send size={15} /> Publier (statut Déclaré)
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DEMANDE DE DEVIS / CONTACT / CANDIDATURE */}
      {activeListingForRequest && (
        <div className="v6-modal-backdrop" role="dialog" aria-modal="true" aria-label="Contacter le prestataire">
          <div className="v6-modal">
            <div className="v6-card-top">
              <h3>{activeListingForRequest.workflowLabel}</h3>
              <button type="button" className="v6-icon-close" onClick={() => setActiveListingForRequest(null)} aria-label="Fermer">
                <X size={18} />
              </button>
            </div>
            <p className="v6-muted" style={{ marginBottom: 12 }}>
              <strong>{activeListingForRequest.title}</strong> · {activeListingForRequest.providerName}
            </p>
            <form className="v6-form" onSubmit={handleSubmitMarketRequest}>
              <label className="v6-field">
                <span>Votre nom complet</span>
                <input type="text" value={reqName} onChange={(e) => setReqName(e.target.value)} required />
              </label>
              <label className="v6-field">
                <span>Téléphone (WhatsApp / SMS) ou e-mail</span>
                <input type="text" value={reqContact} onChange={(e) => setReqContact(e.target.value)} placeholder="+228 ..." required />
              </label>
              <label className="v6-field">
                <span>Votre besoin (quantité, date, profil...)</span>
                <textarea rows={3} value={reqMsg} onChange={(e) => setReqMsg(e.target.value)} required />
              </label>
              <button type="submit" className="btn-primary">
                <Send size={15} /> Envoyer la demande
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
