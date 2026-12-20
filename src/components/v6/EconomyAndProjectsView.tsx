import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  FileCheck2,
  FolderPlus,
  Globe,
  HeartHandshake,
  MapPin,
  Plus,
  Send,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { matchesTerritoryScope } from '../../data/nenyoCanonicalData';
import { enqueueOperation } from '../../services/offlineSyncEngine';
import { invokeCreatePaymentIntent } from '../../services/supabaseClient';
import {
  AdministrativeUnit,
  AuthSession,
  ContributionType,
  CountryConfig,
  EconomyListing,
  ListingCategory,
  MarketRequestRecord,
  PaymentIntentRecord,
  ProjectContributionRecord,
  ProjectRecord,
} from '../../types/nenyo';
import { AlibabaProductMarketplace } from './AlibabaProductMarketplace';
import { TwelveMarketplacesHub } from './TwelveMarketplacesHub';
import { StatusBadge } from './StatusBadge';

interface EconomyAndProjectsViewProps {
  mode: 'economy' | 'projects';
  units: AdministrativeUnit[];
  activeUnit: AdministrativeUnit;
  activeCountry: CountryConfig;
  initialCategory?: ListingCategory | 'all';
  searchQuery: string;
  liteMode: boolean;
  session: AuthSession;
  projects: ProjectRecord[];
  listings: EconomyListing[];
  onCreateProject: (project: ProjectRecord) => void;
  onAddContribution: (projectId: string, contribution: ProjectContributionRecord) => void;
  onCreateListing: (listing: EconomyListing) => void;
  paymentIntents: PaymentIntentRecord[];
  onPaymentIntentCreated: (intent: PaymentIntentRecord) => void;
  marketRequests: MarketRequestRecord[];
  onMarketRequestCreated: (req: MarketRequestRecord) => void;
  onSelectUnit: (unitId: string) => void;
}

const MARKET_TABS: Array<{ id: ListingCategory | 'all'; label: string; badge?: string }> = [
  { id: 'all', label: 'Toutes (8 Marketplaces)' },
  { id: 'product', label: '1. Produits & Export B2B', badge: 'Alibaba' },
  { id: 'agriculture', label: '2. Agriculture & Coopératives', badge: 'Alibaba' },
  { id: 'service', label: '3. Services & Artisans' },
  { id: 'job', label: '4. Emploi & Talents' },
  { id: 'real_estate', label: '5. Immobilier & Foncier' },
  { id: 'rental', label: '6. Location & Équipements' },
  { id: 'tourism', label: '7. Tourisme & Événements' },
  { id: 'training', label: '8. Formations & Appels B2B' },
];

const CONTRIBUTION_TYPES: Array<{ id: ContributionType; label: string; hint: string }> = [
  { id: 'financiere', label: 'Financière (PSP agréé)', hint: 'Don via opérateur de paiement agréé (Mixx, Flooz, Carte)' },
  { id: 'materielle', label: 'Matérielle', hint: 'Ciment, tables-bancs, cahiers, matériel solaire...' },
  { id: 'professionnelle', label: 'Professionnelle / Expertise', hint: 'Ingénierie, maçonnerie, agronomie, audit...' },
  { id: 'intellectuelle', label: 'Intellectuelle / Étude', hint: 'Étude technique, plan, dossier bailleur...' },
  { id: 'relationnelle', label: 'Relationnelle / Partenaire', hint: 'Mise en relation ONG, bailleur ou diaspora' },
  { id: 'humaine', label: 'Humaine / Mission terrain', hint: 'Bénévolat sur chantier ou accompagnement local' },
  { id: 'commerciale', label: 'Commerciale / Débouché', hint: 'Engagement d’achat pour la production locale' },
];

export const EconomyAndProjectsView: React.FC<EconomyAndProjectsViewProps> = ({
  mode,
  units,
  activeUnit,
  activeCountry,
  initialCategory = 'all',
  searchQuery,
  liteMode,
  session,
  projects,
  listings,
  onCreateProject,
  onAddContribution,
  onCreateListing,
  paymentIntents,
  onPaymentIntentCreated,
  marketRequests,
  onMarketRequestCreated,
  onSelectUnit,
}) => {
  const [category, setCategory] = useState<ListingCategory | 'all'>(initialCategory);
  const [geoScope, setGeoScope] = useState<'territory' | 'country' | 'africa'>('territory');

  // Modale de contribution (7 types + anonymat + message)
  const [contribProject, setContribProject] = useState<ProjectRecord | null>(null);
  const [contribType, setContribType] = useState<ContributionType>('financiere');
  const [contribAmount, setContribAmount] = useState('10000');
  const [contribProvider, setContribProvider] = useState(activeCountry.paymentRails[0] || 'Mixx by Yas (Togo)');
  const [contribDesc, setContribDesc] = useState('');
  const [contribMessage, setContribMessage] = useState('');
  const [contribAnonymous, setContribAnonymous] = useState(false);
  const [contribFeedback, setContribFeedback] = useState<string | null>(null);

  // Vérificateur public SHA-256
  const [verifyProjectId, setVerifyProjectId] = useState<string | null>(null);
  const [verifyHashResult, setVerifyHashResult] = useState<string | null>(null);

  // Création de projet multi-territorial
  const [newProjOpen, setNewProjOpen] = useState(false);
  const [projTitle, setProjTitle] = useState('');
  const [projUnitId, setProjUnitId] = useState(activeUnit.id);
  const [projExtraUnitId, setProjExtraUnitId] = useState('');
  const [projSector, setProjSector] = useState<ProjectRecord['sector']>('Éducation');
  const [projBudget, setProjBudget] = useState('5000000');
  const [projSummary, setProjSummary] = useState('');

  // Création d'offre marché
  const [newListOpen, setNewListOpen] = useState(false);
  const [listTitle, setListTitle] = useState('');
  const [listCategory, setListCategory] = useState<ListingCategory>('agriculture');
  const [listUnitId, setListUnitId] = useState(activeUnit.id);
  const [listPrice, setListPrice] = useState('');
  const [listDesc, setListDesc] = useState('');

  // Modale Demande de devis / Candidature / Réservation
  const [activeListing, setActiveListing] = useState<EconomyListing | null>(null);
  const [reqName, setReqName] = useState(session.fullName || '');
  const [reqContact, setReqContact] = useState(session.email || '');
  const [reqMessage, setReqMessage] = useState('');
  const [reqFeedback, setReqFeedback] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (geoScope === 'territory' && !matchesTerritoryScope(units, activeUnit.id, p.unitId, p.relatedUnitIds)) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.locality.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.sector.toLowerCase().includes(q)
      );
    });
  }, [projects, geoScope, units, activeUnit.id, searchQuery]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((l) => {
      if (category !== 'all') {
        const matchesGrouped =
          l.category === category ||
          (category === 'tourism' && l.category === 'event') ||
          (category === 'training' && l.category === 'opportunity');
        if (!matchesGrouped) return false;
      }
      if (geoScope === 'territory' && !matchesTerritoryScope(units, activeUnit.id, l.unitId, l.relatedUnitIds)) {
        return false;
      }
      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        l.locality.toLowerCase().includes(q) ||
        l.providerName.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q)
      );
    });
  }, [listings, category, geoScope, units, activeUnit.id, searchQuery]);

  const handleCreateProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim()) return;
    const primaryUnit = units.find((u) => u.id === projUnitId) || activeUnit;
    const related = projExtraUnitId && projExtraUnitId !== primaryUnit.id ? [projExtraUnitId] : [];
    const newProject: ProjectRecord = {
      id: `prj-${Date.now().toString(36)}`,
      unitId: primaryUnit.id,
      relatedUnitIds: related,
      locality: related.length > 0 ? `${primaryUnit.name} (multi-territorial)` : primaryUnit.name,
      title: projTitle.trim(),
      sector: projSector,
      carrier: session.fullName || 'Porteur local NENYO',
      stage: 'identification',
      targetAmount: Math.max(100000, Number(projBudget) || 5000000),
      mobilizedAmount: 0,
      currency: activeCountry.currency,
      contributorsCount: 0,
      imageUrl: '/images/danyi-hero-plateau.jpg',
      summary: projSummary.trim() || `Projet communautaire proposé pour ${primaryUnit.name}.`,
      beneficiaries: `Habitants de ${primaryUnit.name}`,
      proofs: [],
      contributions: [],
      provenance: {
        status: 'pending_verification',
        source: `Proposé par ${session.fullName} (en attente de validation 3-nœuds)`,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    };
    await enqueueOperation('projects', 'INSERT', {
      id: newProject.id,
      unit_id: newProject.unitId,
      related_unit_ids: related,
      title: newProject.title,
      sector: newProject.sector,
      target_amount: newProject.targetAmount,
      summary: newProject.summary,
    });
    onCreateProject(newProject);
    setProjTitle('');
    setProjSummary('');
    setNewProjOpen(false);
  };

  const handleContributionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contribProject) return;

    if (contribType === 'financiere') {
      const amountNum = Math.max(500, Number(contribAmount) || 5000);
      const idempotencyKey = `pay-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const res = await invokeCreatePaymentIntent({
        idempotencyKey,
        projectId: contribProject.id,
        amount: amountNum,
        currency: contribProject.currency,
        provider: contribProvider,
      });
      onPaymentIntentCreated({
        id: `pi-${Date.now().toString(36)}`,
        idempotencyKey,
        projectId: contribProject.id,
        projectTitle: contribProject.title,
        amount: amountNum,
        currency: contribProject.currency,
        provider: contribProvider,
        status: 'EN_ATTENTE_PSP',
        createdAt: new Date().toISOString().slice(0, 10),
        note: res.message,
      });
      onAddContribution(contribProject.id, {
        id: `ctr-${Date.now().toString(36)}`,
        projectId: contribProject.id,
        contributorName: contribAnonymous ? 'Contributeur anonyme' : session.fullName || 'Membre NENYO',
        isAnonymous: contribAnonymous,
        type: 'financiere',
        amount: amountNum,
        currency: contribProject.currency,
        description: `Intention de don via ${contribProvider} (en attente confirmation webhook PSP)`,
        message: contribMessage.trim() || undefined,
        provider: contribProvider,
        status: 'EN_ATTENTE_PSP',
        createdAt: new Date().toISOString().slice(0, 10),
      });
      setContribFeedback(
        `${res.message} Le compteur "Encaissé vérifié PSP" n’augmentera qu’après confirmation réelle du prestataire.`
      );
    } else {
      onAddContribution(contribProject.id, {
        id: `ctr-${Date.now().toString(36)}`,
        projectId: contribProject.id,
        contributorName: contribAnonymous ? 'Contributeur anonyme' : session.fullName || 'Membre NENYO',
        isAnonymous: contribAnonymous,
        type: contribType,
        description: contribDesc.trim() || `Engagement de contribution (${contribType})`,
        message: contribMessage.trim() || undefined,
        status: 'ENGAGEMENT_DECLARE',
        createdAt: new Date().toISOString().slice(0, 10),
      });
      setContribFeedback('Engagement non financier enregistré sur la fiche projet (statut : Déclaré, en attente de réception terrain).');
    }
    setContribDesc('');
    setContribMessage('');
  };

  const handleVerifyLocalProofFile = async (expectedHash: string, file?: File) => {
    if (!file || typeof crypto === 'undefined' || !crypto.subtle) return;
    const buf = await file.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buf);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    if (hex.toLowerCase() === expectedHash.toLowerCase()) {
      setVerifyHashResult(`✓ PREUVE CONFORME — Empreinte SHA-256 identique (${hex.slice(0, 16)}…).`);
    } else {
      setVerifyHashResult(`✕ EMPREINTE DIFFÉRENTE — Fichier calculé : ${hex.slice(0, 16)}… ≠ ${expectedHash.slice(0, 16)}…`);
    }
  };

  const handleCreateListingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listTitle.trim()) return;
    const targetUnit = units.find((u) => u.id === listUnitId) || activeUnit;
    const created: EconomyListing = {
      id: `eco-${Date.now().toString(36)}`,
      unitId: targetUnit.id,
      locality: targetUnit.name,
      category: listCategory,
      title: listTitle.trim(),
      providerName: session.fullName || 'Acteur local NENYO',
      providerVerified: session.verificationBadge !== 'non_verifie',
      priceLabel: listPrice.trim() || 'Sur devis',
      workflowLabel: listCategory === 'job' ? 'Postuler en ligne' : listCategory === 'rental' ? 'Réserver' : 'Demander un devis',
      description: listDesc.trim() || `Offre publiée dans le marché ${listCategory} de ${targetUnit.name}.`,
      provenance: {
        status: 'declared',
        source: `Publié par ${session.fullName}`,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    };
    await enqueueOperation('economy_listings', 'INSERT', {
      id: created.id,
      unit_id: created.unitId,
      category: created.category,
      title: created.title,
      price_label: created.priceLabel,
      description: created.description,
    });
    onCreateListing(created);
    setListTitle('');
    setListPrice('');
    setListDesc('');
    setNewListOpen(false);
  };

  const handleSubmitMarketRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeListing || !reqMessage.trim()) return;
    const reqType: MarketRequestRecord['requestType'] =
      activeListing.category === 'job'
        ? 'candidature'
        : activeListing.category === 'rental' || activeListing.category === 'tourism'
        ? 'reservation'
        : 'devis';
    const queued = await enqueueOperation('market_requests', 'INSERT', {
      listing_id: activeListing.id,
      request_type: reqType,
      requester_name: reqName.trim() || 'Utilisateur NENYO',
      contact: reqContact.trim(),
      message: reqMessage.trim(),
    });
    onMarketRequestCreated({
      id: queued.id,
      idempotencyKey: queued.idempotencyKey,
      listingId: activeListing.id,
      listingTitle: activeListing.title,
      providerName: activeListing.providerName,
      workflowLabel: activeListing.workflowLabel,
      requestType: reqType,
      requesterName: reqName.trim() || 'Utilisateur NENYO',
      contact: reqContact.trim(),
      message: reqMessage.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'ENREGISTRE_HORS_LIGNE',
    });
    setReqMessage('');
    setReqFeedback(`Votre ${reqType} a bien été enregistré(e) et transmis(e) à ${activeListing.providerName}.`);
  };

  if (mode === 'projects') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="v6-card">
          <div className="v6-row-between">
            <div>
              <div className="v6-kicker">NENYO DEVELOPMENT · CROWDFUNDING TRANSPARENT PAR VILLAGE</div>
              <h2 className="v6-h2">Projets & Financements — {geoScope === 'territory' ? activeUnit.name : 'Tout le réseau'}</h2>
              <p className="v6-muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
                Chaque village porte ses projets. Les montants encaissés proviennent uniquement de confirmations PSP
                réelles (aucun compteur fictif). Contributions financières, matérielles et d’expertise acceptées.
              </p>
            </div>
            <button type="button" className="v6-btn v6-btn-primary" onClick={() => setNewProjOpen((v) => !v)}>
              <FolderPlus size={15} /> Proposer un projet
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`v6-pill-btn ${geoScope === 'territory' ? 'active' : ''}`}
              onClick={() => setGeoScope('territory')}
            >
              <MapPin size={13} /> Périmètre : {activeUnit.name}
            </button>
            <button
              type="button"
              className={`v6-pill-btn ${geoScope === 'africa' ? 'active' : ''}`}
              onClick={() => setGeoScope('africa')}
            >
              <Globe size={13} /> Tous les territoires ({projects.length})
            </button>
          </div>
        </div>

        {/* FORMULAIRE PROJET MULTI-TERRITORIAL */}
        {newProjOpen && (
          <form className="v6-card" onSubmit={handleCreateProjectSubmit}>
            <h3 className="v6-h3" style={{ marginBottom: 10 }}>
              Créer un projet communautaire (rattachement village & multi-territorial)
            </h3>
            <div className="v6-grid-2">
              <div>
                <label className="v6-label">Titre du projet *</label>
                <input
                  className="v6-input"
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  placeholder="Ex. Forage solaire à Yikpa-Dzigbé"
                  required
                />
              </div>
              <div>
                <label className="v6-label">Village / Territoire principal *</label>
                <select className="v6-input" value={projUnitId} onChange={(e) => setProjUnitId(e.target.value)}>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.levelLabel})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="v6-label">2e territoire associé (projet inter-villages, optionnel)</label>
                <select className="v6-input" value={projExtraUnitId} onChange={(e) => setProjExtraUnitId(e.target.value)}>
                  <option value="">Aucun (territoire unique)</option>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.levelLabel})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="v6-label">Secteur & Budget cible ({activeCountry.currency})</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <select
                    className="v6-input"
                    value={projSector}
                    onChange={(e) => setProjSector(e.target.value as ProjectRecord['sector'])}
                  >
                    <option value="Éducation">Éducation</option>
                    <option value="Eau & Énergie">Eau & Énergie</option>
                    <option value="Agriculture">Agriculture</option>
                    <option value="Santé">Santé</option>
                    <option value="Routes & Mobilité">Routes & Mobilité</option>
                  </select>
                  <input
                    className="v6-input"
                    type="number"
                    value={projBudget}
                    onChange={(e) => setProjBudget(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <label className="v6-label" style={{ marginTop: 8 }}>
              Problème identifié, solution & bénéficiaires
            </label>
            <textarea
              className="v6-input"
              rows={2}
              value={projSummary}
              onChange={(e) => setProjSummary(e.target.value)}
              placeholder="Décrivez le besoin du village et les résultats attendus..."
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button type="submit" className="v6-btn v6-btn-primary">
                Publier sur les portails concernés
              </button>
              <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setNewProjOpen(false)}>
                Annuler
              </button>
            </div>
          </form>
        )}

        {/* LISTE DES PROJETS */}
        <div className="v6-grid-2">
          {filteredProjects.map((p) => {
            const pct = p.targetAmount > 0 ? Math.min(100, Math.round((p.mobilizedAmount / p.targetAmount) * 100)) : 0;
            const contribs = p.contributions || [];
            return (
              <div key={p.id} className="v6-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {!liteMode && (
                  <img
                    src={p.imageUrl}
                    alt={p.title}
                    style={{ width: '100%', height: 155, objectFit: 'cover', borderRadius: 10 }}
                  />
                )}
                <div className="v6-row-between">
                  <span className="v6-kicker">{p.sector}</span>
                  <StatusBadge status={p.provenance.status} />
                </div>
                <h3 className="v6-h3">{p.title}</h3>
                <div className="v6-row-between" style={{ fontSize: '0.8rem' }}>
                  <button type="button" className="v6-link-btn" onClick={() => onSelectUnit(p.unitId)}>
                    <MapPin size={13} /> {p.locality}
                  </button>
                  <span className="v6-badge v6-badge-neutral">Étape : {p.stage}</span>
                </div>
                <p className="v6-muted" style={{ fontSize: '0.84rem' }}>
                  {p.summary}
                </p>

                <div className="v6-subcard" style={{ padding: 10 }}>
                  <div className="v6-row-between" style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                    <span>Encaissé vérifié PSP : {p.mobilizedAmount.toLocaleString('fr-FR')} {p.currency}</span>
                    <span>Cible : {p.targetAmount.toLocaleString('fr-FR')} {p.currency}</span>
                  </div>
                  <div style={{ height: 7, background: '#E2E8F0', borderRadius: 999, marginTop: 6, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: '#5B21B6' }} />
                  </div>
                  <div className="v6-muted" style={{ fontSize: '0.75rem', marginTop: 5 }}>
                    <Users size={12} style={{ display: 'inline' }} /> {contribs.length} contribution(s) enregistrée(s) ·
                    Porteur : {p.carrier}
                  </div>
                </div>

                {/* LISTE PUBLIQUE DES CONTRIBUTEURS */}
                {contribs.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>Contributions publiques ({contribs.length})</div>
                    {contribs.slice(0, 3).map((c) => (
                      <div
                        key={c.id}
                        style={{
                          fontSize: '0.78rem',
                          background: 'var(--v6-surface-alt)',
                          padding: '6px 8px',
                          borderRadius: 8,
                        }}
                      >
                        <div className="v6-row-between">
                          <strong>{c.isAnonymous ? 'Contributeur anonyme' : c.contributorName}</strong>
                          <span className="v6-badge v6-badge-info">{c.type}</span>
                        </div>
                        <div className="v6-muted">{c.description}</div>
                        {c.message && <div style={{ fontStyle: 'italic', marginTop: 2 }}>« {c.message} »</div>}
                      </div>
                    ))}
                  </div>
                )}

                {/* PREUVES VISUELLES & VÉRIFICATEUR SHA-256 (FIDÈLE À LA MAQUETTE) */}
                {p.proofs.length > 0 && (
                  <div className="v6-subcard" style={{ padding: 12, gap: 10 }}>
                    <div className="v6-row-between">
                      <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#047857' }}>
                        <ShieldCheck size={14} style={{ display: 'inline', marginRight: 4 }} />
                        Preuves terrain vérifiables SHA-256 ({p.proofs.length})
                      </span>
                      <button
                        type="button"
                        className="v6-link-btn"
                        onClick={() => {
                          setVerifyProjectId(verifyProjectId === p.id ? null : p.id);
                          setVerifyHashResult(null);
                        }}
                      >
                        <FileCheck2 size={13} /> Vérifier un fichier local
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {p.proofs.map((proof, idx) => (
                        <div
                          key={proof.id}
                          style={{
                            display: 'flex',
                            gap: 10,
                            alignItems: 'flex-start',
                            padding: 9,
                            borderRadius: 11,
                            border: '1px solid var(--nenyo-border)',
                            background: 'var(--nenyo-surface-alt)',
                            flexWrap: 'wrap',
                          }}
                        >
                          {!liteMode && (
                            <img
                              src={proof.imageUrl || '/images/preuve-ciment-wetrope.jpg'}
                              alt={proof.title}
                              style={{
                                width: 84,
                                height: 64,
                                objectFit: 'cover',
                                borderRadius: 8,
                                border: '1px solid var(--nenyo-border)',
                                flexShrink: 0,
                              }}
                            />
                          )}
                          <div style={{ flex: 1, minWidth: 180 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                              <span
                                style={{
                                  width: 20,
                                  height: 20,
                                  borderRadius: '50%',
                                  background: '#5B2D8E',
                                  color: '#fff',
                                  fontSize: '0.7rem',
                                  fontWeight: 800,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                {idx + 1}
                              </span>
                              <strong style={{ fontSize: '0.83rem' }}>{proof.title}</strong>
                            </div>
                            <div className="v6-muted" style={{ fontSize: '0.75rem', marginTop: 3 }}>
                              {proof.location} · {proof.date}
                            </div>
                            {proof.sha256Hash && (
                              <div
                                style={{
                                  marginTop: 6,
                                  padding: '6px 8px',
                                  borderRadius: 8,
                                  background: 'rgba(0, 150, 110, 0.09)',
                                  border: '1px solid rgba(0, 150, 110, 0.25)',
                                  fontSize: '0.72rem',
                                }}
                              >
                                <div style={{ fontWeight: 700, color: '#047857' }}>
                                  <CheckCircle2 size={12} style={{ display: 'inline', marginRight: 4 }} />
                                  Empreinte SHA-256 enregistrée
                                </div>
                                <div style={{ fontFamily: 'monospace', wordBreak: 'break-all', marginTop: 2 }}>
                                  {proof.sha256Hash}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {verifyProjectId === p.id && p.proofs[0].sha256Hash && (
                      <div style={{ marginTop: 4 }}>
                        <label className="v6-btn v6-btn-ghost" style={{ cursor: 'pointer', fontSize: '0.78rem' }}>
                          Sélectionner la facture / photo originale pour recalculer le SHA-256
                          <input
                            type="file"
                            style={{ display: 'none' }}
                            onChange={(e) => handleVerifyLocalProofFile(p.proofs[0].sha256Hash!, e.target.files?.[0])}
                          />
                        </label>
                        {verifyHashResult && (
                          <div className="v6-info-banner" style={{ marginTop: 6, fontSize: '0.78rem' }}>
                            {verifyHashResult}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  className="v6-btn"
                  style={{
                    background: '#FF6B35',
                    color: '#FFFFFF',
                    border: 'none',
                    boxShadow: '0 4px 14px rgba(255, 107, 53, 0.3)',
                  }}
                  onClick={() => {
                    setContribProject(p);
                    setContribFeedback(null);
                  }}
                >
                  <HeartHandshake size={15} /> Faire un don / Contribuer (7 formes)
                </button>
              </div>
            );
          })}
        </div>

        {/* HISTORIQUE DES INTENTIONS PSP */}
        {paymentIntents.length > 0 && (
          <div className="v6-card">
            <h3 className="v6-h3" style={{ marginBottom: 8 }}>
              Mes intentions de paiement PSP ({paymentIntents.length})
            </h3>
            {paymentIntents.map((pi) => (
              <div key={pi.id} className="v6-subcard" style={{ marginBottom: 6 }}>
                <div className="v6-row-between">
                  <strong>{pi.projectTitle}</strong>
                  <span className="v6-badge v6-badge-warn">{pi.status}</span>
                </div>
                <div className="v6-muted" style={{ fontSize: '0.8rem' }}>
                  {pi.amount.toLocaleString('fr-FR')} {pi.currency} via {pi.provider} · {pi.note}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODALE CONTRIBUTION 7 TYPES */}
        {contribProject && (
          <div className="v6-modal-backdrop" onClick={() => setContribProject(null)}>
            <div className="v6-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
              <h3 className="v6-h3">Contribuer à : {contribProject.title}</h3>
              <p className="v6-muted" style={{ fontSize: '0.82rem', margin: '4px 0 12px' }}>
                {contribProject.locality}
              </p>
              <form onSubmit={handleContributionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label className="v6-label">Type de contribution (7 formes reconnues)</label>
                <select
                  className="v6-input"
                  value={contribType}
                  onChange={(e) => setContribType(e.target.value as ContributionType)}
                >
                  {CONTRIBUTION_TYPES.map((ct) => (
                    <option key={ct.id} value={ct.id}>
                      {ct.label} — {ct.hint}
                    </option>
                  ))}
                </select>

                {contribType === 'financiere' ? (
                  <>
                    <div className="v6-grid-2">
                      <div>
                        <label className="v6-label">Montant ({contribProject.currency})</label>
                        <input
                          className="v6-input"
                          type="number"
                          min={500}
                          value={contribAmount}
                          onChange={(e) => setContribAmount(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="v6-label">Prestataire agréé (PSP)</label>
                        <select
                          className="v6-input"
                          value={contribProvider}
                          onChange={(e) => setContribProvider(e.target.value)}
                        >
                          {activeCountry.paymentRails.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="v6-label">Détail de votre contribution *</label>
                    <input
                      className="v6-input"
                      value={contribDesc}
                      onChange={(e) => setContribDesc(e.target.value)}
                      placeholder="Ex. 20 sacs de ciment, étude topographique, débouché commercial..."
                      required
                    />
                  </div>
                )}

                <label className="v6-label">Message d’encouragement (optionnel)</label>
                <input
                  className="v6-input"
                  value={contribMessage}
                  onChange={(e) => setContribMessage(e.target.value)}
                  placeholder="Un mot pour le village et le comité de suivi..."
                />
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.83rem' }}>
                  <input
                    type="checkbox"
                    checked={contribAnonymous}
                    onChange={(e) => setContribAnonymous(e.target.checked)}
                  />
                  Afficher ma contribution comme « Contributeur anonyme »
                </label>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="submit" className="v6-btn v6-btn-primary">
                    Valider la contribution
                  </button>
                  <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setContribProject(null)}>
                    Fermer
                  </button>
                </div>
              </form>
              {contribFeedback && (
                <div className="v6-info-banner" style={{ marginTop: 10 }}>
                  <CheckCircle2 size={15} /> {contribFeedback}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // === MODE ÉCONOMIE : NENYO MARKETS (10 MARCHÉS SPÉCIALISÉS) ===
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="v6-card">
        <div className="v6-row-between">
          <div>
            <div className="v6-kicker">NENYO MARKETS · 8 MARKETPLACES SPÉCIALISÉES (PRODUITS B2C/B2B TYPE ALIBABA)</div>
            <h2 className="v6-h2">Économie, Emploi & Opportunités</h2>
            <p className="v6-muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
              Un moteur commercial commun connecté aux portails de villages, communes, pays et échanges panafricains.
            </p>
          </div>
          <button type="button" className="v6-btn v6-btn-primary" onClick={() => setNewListOpen((v) => !v)}>
            <Plus size={15} /> Publier une offre
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`v6-pill-btn ${geoScope === 'territory' ? 'active' : ''}`}
            onClick={() => setGeoScope('territory')}
          >
            <MapPin size={13} /> {activeUnit.name}
          </button>
          <button
            type="button"
            className={`v6-pill-btn ${geoScope === 'africa' ? 'active' : ''}`}
            onClick={() => setGeoScope('africa')}
          >
            <Globe size={13} /> Réseau panafricain ({listings.length})
          </button>
        </div>

        <div className="v6-tabs-row" style={{ marginTop: 10 }}>
          {MARKET_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`v6-pill-btn ${category === t.id ? 'active' : ''}`}
              onClick={() => setCategory(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {newListOpen && (
        <form className="v6-card" onSubmit={handleCreateListingSubmit}>
          <h3 className="v6-h3" style={{ marginBottom: 10 }}>
            Publier dans NENYO MARKETS
          </h3>
          <div className="v6-grid-2">
            <div>
              <label className="v6-label">Marché spécialisé</label>
              <select
                className="v6-input"
                value={listCategory}
                onChange={(e) => setListCategory(e.target.value as ListingCategory)}
              >
                {MARKET_TABS.filter((t) => t.id !== 'all').map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="v6-label">Territoire / Village</label>
              <select className="v6-input" value={listUnitId} onChange={(e) => setListUnitId(e.target.value)}>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.levelLabel})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="v6-label">Titre de l’offre *</label>
              <input
                className="v6-input"
                value={listTitle}
                onChange={(e) => setListTitle(e.target.value)}
                placeholder="Ex. Manioc frais 2 tonnes, Poste comptable, Tracteur à louer..."
                required
              />
            </div>
            <div>
              <label className="v6-label">Prix / Tarif / Rémunération</label>
              <input
                className="v6-input"
                value={listPrice}
                onChange={(e) => setListPrice(e.target.value)}
                placeholder="Ex. 12 000 FCFA / sac ou Sur devis"
              />
            </div>
          </div>
          <label className="v6-label" style={{ marginTop: 8 }}>
            Description, quantités, conditions
          </label>
          <textarea
            className="v6-input"
            rows={2}
            value={listDesc}
            onChange={(e) => setListDesc(e.target.value)}
            placeholder="Détails utiles pour les acheteurs, candidats ou partenaires..."
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button type="submit" className="v6-btn v6-btn-primary">
              Publier maintenant
            </button>
            <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setNewListOpen(false)}>
              Annuler
            </button>
          </div>
        </form>
      )}

      {filteredListings.some((l) => l.category === 'product' || l.category === 'agriculture' || Boolean(l.commerce)) && (
        <>
        <TwelveMarketplacesHub
          activeTerritoryName={activeUnit.name}
        />
        <AlibabaProductMarketplace
          listings={filteredListings.filter(
            (l) => l.category === 'product' || l.category === 'agriculture' || Boolean(l.commerce)
          )}
          activeCountry={activeCountry}
          session={session}
          liteMode={liteMode}
          onSelectUnit={onSelectUnit}
          onPaymentIntentCreated={onPaymentIntentCreated}
          onMarketRequestCreated={onMarketRequestCreated}
        />
        </>
      )}

      {filteredListings.some((l) => l.category !== 'product' && l.category !== 'agriculture' && !l.commerce) && (
        <div className="v6-grid-2">
          {filteredListings
            .filter((l) => l.category !== 'product' && l.category !== 'agriculture' && !l.commerce)
            .map((l) => (
          <div key={l.id} className="v6-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="v6-row-between">
              <span className="v6-badge v6-badge-info">
                {l.category === 'job' ? <Briefcase size={12} style={{ display: 'inline' }} /> : <ShoppingBag size={12} style={{ display: 'inline' }} />}{' '}
                {MARKET_TABS.find((t) => t.id === l.category)?.label || l.category}
              </span>
              <strong>{l.priceLabel}</strong>
            </div>
            <h3 className="v6-h3">{l.title}</h3>
            <div className="v6-row-between" style={{ fontSize: '0.8rem' }}>
              <span className="v6-muted">{l.providerName}</span>
              <button type="button" className="v6-link-btn" onClick={() => onSelectUnit(l.unitId)}>
                <MapPin size={12} /> {l.locality}
              </button>
            </div>
            <p className="v6-muted" style={{ fontSize: '0.84rem' }}>
              {l.description}
            </p>
            <div className="v6-row-between" style={{ marginTop: 'auto', paddingTop: 6 }}>
              <StatusBadge status={l.provenance.status} />
              <button
                type="button"
                className="v6-btn v6-btn-primary"
                onClick={() => {
                  setActiveListing(l);
                  setReqFeedback(null);
                }}
              >
                <Send size={13} /> {l.workflowLabel}
              </button>
            </div>
          </div>
        ))}
        </div>
      )}

      {marketRequests.length > 0 && (
        <div className="v6-card">
          <h3 className="v6-h3" style={{ marginBottom: 8 }}>
            Suivi de mes demandes, candidatures & réservations ({marketRequests.length})
          </h3>
          {marketRequests.map((r) => (
            <div key={r.id} className="v6-subcard" style={{ marginBottom: 6 }}>
              <div className="v6-row-between">
                <strong>{r.listingTitle}</strong>
                <span className="v6-badge v6-badge-info">{r.requestType} · {r.status}</span>
              </div>
              <div className="v6-muted" style={{ fontSize: '0.8rem' }}>
                Destinataire : {r.providerName} · {r.message}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeListing && (
        <div className="v6-modal-backdrop" onClick={() => setActiveListing(null)}>
          <div className="v6-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
            <h3 className="v6-h3">{activeListing.workflowLabel}</h3>
            <p className="v6-muted" style={{ fontSize: '0.82rem', margin: '4px 0 12px' }}>
              {activeListing.title} · {activeListing.providerName}
            </p>
            <form onSubmit={handleSubmitMarketRequest} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                className="v6-input"
                value={reqName}
                onChange={(e) => setReqName(e.target.value)}
                placeholder="Votre nom ou entreprise"
                required
              />
              <input
                className="v6-input"
                value={reqContact}
                onChange={(e) => setReqContact(e.target.value)}
                placeholder="Téléphone ou e-mail de contact"
                required
              />
              <textarea
                className="v6-input"
                rows={3}
                value={reqMessage}
                onChange={(e) => setReqMessage(e.target.value)}
                placeholder={
                  activeListing.category === 'job'
                    ? 'Présentez votre profil, expériences et disponibilités (candidature)...'
                    : 'Précisez quantité, dates souhaitées ou besoin...'
                }
                required
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" className="v6-btn v6-btn-primary">
                  Envoyer
                </button>
                <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setActiveListing(null)}>
                  Fermer
                </button>
              </div>
            </form>
            {reqFeedback && (
              <div className="v6-info-banner" style={{ marginTop: 10 }}>
                <CheckCircle2 size={15} /> {reqFeedback}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
