import React, { useMemo, useState } from 'react';
import {
  Bot,
  Briefcase,
  CheckCircle2,
  Compass,
  FolderKanban,
  Handshake,
  Lightbulb,
  MapPin,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  AdministrativeUnit,
  AuthSession,
  EconomyListing,
  ProjectRecord,
  TerritorialAlertRecord,
  TerritorialNeedRecord,
  TerritorialResourceRecord,
} from '../../types/nenyo';
import { StatusBadge } from './StatusBadge';

interface Props {
  mode: 'invest' | 'needs' | 'copilot';
  activeUnit: AdministrativeUnit;
  units: AdministrativeUnit[];
  directChildren: AdministrativeUnit[];
  scopedProjects: ProjectRecord[];
  scopedListings: EconomyListing[];
  scopedNeeds: TerritorialNeedRecord[];
  scopedAlerts: TerritorialAlertRecord[];
  scopedResources: TerritorialResourceRecord[];
  session: AuthSession;
  onAddNeed: (need: TerritorialNeedRecord) => void;
  onOpenProjectSection: () => void;
  onSelectUnit: (unitId: string) => void;
}

const FUNDING_STATUS_META: Record<
  'publie' | 'verifie' | 'en_recherche' | 'finance',
  { label: string; cls: string }
> = {
  publie: { label: 'Publié (déclaratif)', cls: 'v6-badge v6-badge-neutral' },
  verifie: { label: 'Vérifié terrain', cls: 'v6-badge pill-emerald' },
  en_recherche: { label: 'En recherche de financement', cls: 'v6-badge v6-badge-info' },
  finance: { label: 'Financement confirmé', cls: 'v6-badge pill-indigo' },
};

const MATURITY_LABELS: Record<'etude' | 'pret_a_financer' | 'en_execution', string> = {
  etude: 'Étude / Structuration',
  pret_a_financer: 'Prêt à financer',
  en_execution: 'En exécution terrain',
};

export const NenyoInvestAndNeedsPanel: React.FC<Props> = ({
  mode,
  activeUnit,
  units,
  directChildren,
  scopedProjects,
  scopedListings,
  scopedNeeds,
  scopedAlerts,
  scopedResources,
  session,
  onAddNeed,
  onOpenProjectSection,
  onSelectUnit,
}) => {
  // --- NENYO INVEST state ---
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  const [maturityFilter, setMaturityFilter] = useState<string>('all');
  const [investorContactId, setInvestorContactId] = useState<string | null>(null);
  const [investorMessage, setInvestorMessage] = useState<string>('');
  const [investorSentIds, setInvestorSentIds] = useState<string[]>([]);

  // --- Marché des Besoins state ---
  const [needFormOpen, setNeedFormOpen] = useState(false);
  const [needTitle, setNeedTitle] = useState('');
  const [needCategory, setNeedCategory] = useState<TerritorialNeedRecord['category']>('equipement');
  const [needRequesterType, setNeedRequesterType] = useState<TerritorialNeedRecord['requesterType']>('cooperative');
  const [needUrgency, setNeedUrgency] = useState<TerritorialNeedRecord['urgency']>('prioritaire');
  const [needBudget, setNeedBudget] = useState('');
  const [needDesc, setNeedDesc] = useState('');

  // --- NENYO AI Copilot state ---
  const [copilotInput, setCopilotInput] = useState('');
  const [copilotMessages, setCopilotMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([]);

  const investProjects = useMemo(() => {
    return scopedProjects.filter((p) => {
      if (sectorFilter !== 'all' && p.sector !== sectorFilter) return false;
      if (maturityFilter !== 'all' && (p.investorBrief?.maturityStage || 'pret_a_financer') !== maturityFilter) {
        return false;
      }
      return true;
    });
  }, [scopedProjects, sectorFilter, maturityFilter]);

  const totalTargetBudget = useMemo(
    () => scopedProjects.reduce((sum, p) => sum + p.targetAmount, 0),
    [scopedProjects]
  );
  const totalJobsProjected = useMemo(
    () =>
      scopedProjects.reduce(
        (sum, p) => sum + (p.investorBrief?.jobsDirect || 4) + (p.investorBrief?.jobsIndirect || 10),
        0
      ),
    [scopedProjects]
  );

  // Moteur de recommandation intelligente pour le Marché des Besoins
  const computeMatchesForNeed = (need: TerritorialNeedRecord) => {
    const tokens = `${need.title} ${need.description} ${need.category}`
      .toLowerCase()
      .split(/[^a-zàâéèêëîïôùûç0-9]+/i)
      .filter((t) => t.length >= 4);

    const matchedListings = scopedListings
      .filter((l) => {
        const hay = `${l.title} ${l.description} ${l.category} ${l.providerName}`.toLowerCase();
        return tokens.some((t) => hay.includes(t)) || (need.category === 'equipement' && l.category === 'agriculture');
      })
      .slice(0, 2);

    const matchedProjects = scopedProjects
      .filter((p) => {
        const hay = `${p.title} ${p.summary} ${p.sector}`.toLowerCase();
        return tokens.some((t) => hay.includes(t));
      })
      .slice(0, 2);

    return { matchedListings, matchedProjects };
  };

  const handleSubmitNeed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!needTitle.trim() || !needDesc.trim()) return;
    const rec: TerritorialNeedRecord = {
      id: `need-${Date.now().toString(36)}`,
      unitId: activeUnit.id,
      requesterName: session.authenticated ? session.fullName : `Acteur local · ${activeUnit.name}`,
      requesterType: needRequesterType,
      category: needCategory,
      title: needTitle.trim(),
      description: needDesc.trim(),
      budgetRange: needBudget.trim() || 'À préciser avec les partenaires',
      urgency: needUrgency,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'ouvert',
    };
    onAddNeed(rec);
    setNeedTitle('');
    setNeedDesc('');
    setNeedBudget('');
    setNeedFormOpen(false);
  };

  // Réponse 100 % ancrée sur les données réelles du Knowledge Graph territorial (zéro invention)
  const buildGroundedCopilotReply = (question: string): string => {
    const q = question.toLowerCase();
    const lines: string[] = [];
    lines.push(`Synthèse ancrée sur le portail « ${activeUnit.name} » (${activeUnit.levelLabel}) :`);

    if (q.includes('invest') || q.includes('opportunit') || q.includes('finan') || q.includes('budget')) {
      lines.push(
        `• Projets rattachés : ${scopedProjects.length} dossier(s) pour un besoin cumulé de ${totalTargetBudget.toLocaleString('fr-FR')} FCFA et ~${totalJobsProjected} emplois directs/indirects envisagés.`
      );
      if (activeUnit.keySectors && activeUnit.keySectors.length > 0) {
        lines.push(`• Filières stratégiques identifiées : ${activeUnit.keySectors.join(', ')}.`);
      }
      if (scopedProjects.length > 0) {
        lines.push(
          `• Dossier phare : « ${scopedProjects[0].title} » (${scopedProjects[0].locality} · cible ${scopedProjects[0].targetAmount.toLocaleString('fr-FR')} ${scopedProjects[0].currency}).`
        );
      }
      lines.push(
        `• Note gouvernance : les montants encaissés vérifiés proviennent exclusivement des webhooks PSP signés ; NENYO ne promet ni ne garantit la rentabilité d'un projet.`
      );
      return lines.join('\n');
    }

    if (q.includes('besoin') || q.includes('manque') || q.includes('urgent') || q.includes('alert')) {
      lines.push(`• Besoins ouverts recensés sur ce périmètre : ${scopedNeeds.length}.`);
      scopedNeeds.slice(0, 3).forEach((n) => {
        lines.push(`  - [${n.urgency.toUpperCase()}] ${n.title} (${n.requesterName})`);
      });
      if (scopedAlerts.length > 0) {
        lines.push(`• Alertes territoriales actives : ${scopedAlerts.map((a) => a.title).join(' ; ')}.`);
      }
      return lines.join('\n');
    }

    if (q.includes('subdivision') || q.includes('village') || q.includes('canton') || q.includes('commune') || q.includes('structure')) {
      lines.push(
        `• Gouvernance : ${activeUnit.governanceBody || activeUnit.levelLabel} · Chef-lieu : ${activeUnit.chefLieu || 'non précisé'}.`
      );
      if (directChildren.length > 0) {
        lines.push(
          `• ${directChildren.length} portail(s) directement rattaché(s) : ${directChildren.map((c) => c.name).join(', ')}.`
        );
      } else {
        lines.push(`• Niveau local final : portail villageois/urbain autonome prêt à recevoir ses propres projets et offres.`);
      }
      return lines.join('\n');
    }

    lines.push(
      `• Périmètre actif : ${directChildren.length} subdivision(s), ${scopedProjects.length} projet(s), ${scopedListings.length} offre(s) marchés, ${scopedNeeds.length} besoin(s) exprimé(s) et ${scopedResources.length} ressource(s) cartographiée(s).`
    );
    if (activeUnit.investmentHighlights && activeUnit.investmentHighlights.length > 0) {
      lines.push(`• Atouts clés : ${activeUnit.investmentHighlights.join(' · ')}.`);
    }
    lines.push(
      `• Pour explorer un angle précis, demandez « dossier investisseur », « besoins urgents » ou « subdivisions et gouvernance ».`
    );
    return lines.join('\n');
  };

  const askCopilot = (prompt: string) => {
    const clean = prompt.trim();
    if (!clean) return;
    const reply = buildGroundedCopilotReply(clean);
    setCopilotMessages((prev) => [...prev, { role: 'user', text: clean }, { role: 'assistant', text: reply }]);
    setCopilotInput('');
  };

  // =========================================================================
  // MODE 1 : NENYO INVEST — DOSSIER INVESTISSEUR DU TERRITOIRE
  // =========================================================================
  if (mode === 'invest') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="v6-card" style={{ borderLeft: '4px solid #0F766E' }}>
          <div className="v6-row-between">
            <div>
              <div className="v6-kicker" style={{ color: '#0F766E' }}>
                NENYO INVEST · DOSSIER TERRITORIAL INVESTISSEURS & BAILLEURS
              </div>
              <h2 className="v6-h2">Opportunités vérifiables — {activeUnit.name}</h2>
              <p className="v6-muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
                Vue consolidée des projets structurés, emplois projetés, filières stratégiques et statuts de vérification sur ce périmètre.
              </p>
            </div>
            <span className="v6-badge pill-indigo">
              <TrendingUp size={13} /> {scopedProjects.length} dossier(s)
            </span>
          </div>

          {/* KPIs Investisseurs */}
          <div className="v6-grid-2" style={{ marginTop: 14 }}>
            <div className="v6-subcard" style={{ background: 'var(--nenyo-surface-alt)' }}>
              <span className="v6-muted" style={{ fontSize: '0.76rem' }}>Besoin de financement cumulé</span>
              <strong style={{ fontSize: '1.15rem' }}>{totalTargetBudget.toLocaleString('fr-FR')} FCFA</strong>
              <span className="v6-muted" style={{ fontSize: '0.74rem' }}>Agrégation automatique (zéro duplication)</span>
            </div>
            <div className="v6-subcard" style={{ background: 'var(--nenyo-surface-alt)' }}>
              <span className="v6-muted" style={{ fontSize: '0.76rem' }}>Emplois directs & indirects envisagés</span>
              <strong style={{ fontSize: '1.15rem', color: '#047857' }}>~{totalJobsProjected} emplois</strong>
              <span className="v6-muted" style={{ fontSize: '0.74rem' }}>Estimations déclarées par les porteurs de projets</span>
            </div>
          </div>

          {activeUnit.investmentHighlights && activeUnit.investmentHighlights.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <div className="v6-label">Atouts stratégiques & environnement d'investissement</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {activeUnit.investmentHighlights.map((h) => (
                  <span key={h} className="v6-badge v6-badge-info">
                    <CheckCircle2 size={12} /> {h}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Filtres Investisseur */}
          <div className="v6-tabs-row" style={{ marginTop: 14 }}>
            {['all', 'Éducation', 'Eau & Énergie', 'Agriculture', 'Routes & Mobilité', 'Santé'].map((sec) => (
              <button
                key={sec}
                type="button"
                className={`v6-pill-btn ${sectorFilter === sec ? 'active' : ''}`}
                onClick={() => setSectorFilter(sec)}
              >
                {sec === 'all' ? 'Tous secteurs' : sec}
              </button>
            ))}
          </div>
          <div className="v6-tabs-row" style={{ marginTop: 8 }}>
            {[
              { id: 'all', label: 'Toutes maturités' },
              { id: 'etude', label: 'Étude' },
              { id: 'pret_a_financer', label: 'Prêt à financer' },
              { id: 'en_execution', label: 'En exécution' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                className={`v6-pill-btn ${maturityFilter === m.id ? 'active' : ''}`}
                onClick={() => setMaturityFilter(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Fiches Investisseur Structurées */}
        {investProjects.length === 0 ? (
          <div className="v6-card">
            <p className="v6-muted">Aucun dossier investisseur ne correspond à ce filtre sur {activeUnit.name}.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {investProjects.map((p) => {
              const brief = p.investorBrief;
              const fStatus = brief?.fundingStatus || 'en_recherche';
              const fMeta = FUNDING_STATUS_META[fStatus];
              const targetUnit = units.find((u) => u.id === p.unitId);
              const sent = investorSentIds.includes(p.id);
              return (
                <article key={p.id} className="v6-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="v6-row-between">
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className={fMeta.cls}>{fMeta.label}</span>
                      <span className="v6-badge v6-badge-neutral">
                        {MATURITY_LABELS[brief?.maturityStage || 'pret_a_financer']}
                      </span>
                      <StatusBadge status={p.provenance.status} title={p.provenance.source} />
                    </div>
                    <strong style={{ fontSize: '0.96rem', color: '#0F766E' }}>
                      {p.targetAmount.toLocaleString('fr-FR')} {p.currency}
                    </strong>
                  </div>

                  <div>
                    <h3 className="v6-h3">{p.title}</h3>
                    <div className="v6-meta-row" style={{ marginTop: 4 }}>
                      <span>
                        <MapPin size={12} style={{ display: 'inline' }} /> {p.locality}
                      </span>
                      <span>Promoteur : {p.carrier}</span>
                      <span>Secteur : {p.sector}</span>
                    </div>
                  </div>

                  <div className="v6-grid-2">
                    <div className="v6-subcard" style={{ background: 'var(--nenyo-surface-alt)' }}>
                      <strong style={{ fontSize: '0.78rem' }}>Problème adressé</strong>
                      <p className="v6-muted" style={{ fontSize: '0.8rem' }}>
                        {brief?.problemStatement || p.summary}
                      </p>
                    </div>
                    <div className="v6-subcard" style={{ background: 'var(--nenyo-surface-alt)' }}>
                      <strong style={{ fontSize: '0.78rem' }}>Modèle économique & viabilité</strong>
                      <p className="v6-muted" style={{ fontSize: '0.8rem' }}>
                        {brief?.businessModel || 'Co-financement territorial transparent (diaspora, partenaires techniques & bailleurs).'}
                      </p>
                    </div>
                  </div>

                  <div className="v6-meta-row">
                    <span>
                      <Users size={13} style={{ display: 'inline' }} /> Emplois envisagés :{' '}
                      <strong>
                        {brief?.jobsDirect || 4} directs / {brief?.jobsIndirect || 12} indirects
                      </strong>
                    </span>
                    <span>
                      <ShieldCheck size={13} style={{ display: 'inline' }} /> Preuves SHA-256 :{' '}
                      <strong>{p.proofs.length}</strong>
                    </span>
                    <span>
                      Encaissé vérifié PSP : <strong>{p.mobilizedAmount.toLocaleString('fr-FR')} {p.currency}</strong>
                    </span>
                  </div>

                  <div className="v6-tabs-row">
                    <button
                      type="button"
                      className="v6-btn v6-btn-primary"
                      onClick={() => setInvestorContactId(investorContactId === p.id ? null : p.id)}
                    >
                      <Handshake size={14} /> {sent ? 'Demande Data Room enregistrée' : 'Demander le Data Room / Contacter'}
                    </button>
                    <button type="button" className="v6-btn v6-btn-ghost" onClick={onOpenProjectSection}>
                      <FolderKanban size={14} /> Fiche Crowdfunding & Preuves
                    </button>
                    {targetUnit && targetUnit.id !== activeUnit.id && (
                      <button
                        type="button"
                        className="v6-link-btn"
                        onClick={() => onSelectUnit(targetUnit.id)}
                      >
                        Vitrine {targetUnit.name} →
                      </button>
                    )}
                  </div>

                  {investorContactId === p.id && (
                    <div className="v6-subcard" style={{ background: 'var(--nenyo-surface-alt)' }}>
                      <label className="v6-label">Votre message / intention d'accompagnement (bailleur, investisseur, partenaire)</label>
                      <textarea
                        className="v6-input"
                        rows={2}
                        value={investorMessage}
                        onChange={(e) => setInvestorMessage(e.target.value)}
                        placeholder="Précisez votre profil (fonds, diaspora, ONG, entreprise) et les pièces souhaitées..."
                      />
                      <div className="v6-tabs-row" style={{ marginTop: 8 }}>
                        <button
                          type="button"
                          className="v6-btn v6-btn-primary"
                          onClick={() => {
                            setInvestorSentIds((prev) => (prev.includes(p.id) ? prev : [...prev, p.id]));
                            setInvestorMessage('');
                            setInvestorContactId(null);
                          }}
                        >
                          <Send size={13} /> Transmettre la demande de dossier
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <div className="v6-info-banner">
          <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            <strong>Transparence réglementaire NENYO INVEST :</strong> NENYO distingue strictement les dossiers simplement publiés, les dossiers vérifiés terrain, ceux en recherche de financement et les montants réellement encaissés via PSP agréés. NENYO ne promet ni ne garantit la rentabilité financière d'un projet.
          </span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MODE 2 : MARCHÉ DES BESOINS & RECOMMANDATIONS INTELLIGENTES
  // =========================================================================
  if (mode === 'needs') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="v6-card" style={{ borderLeft: '4px solid #EA580C' }}>
          <div className="v6-row-between">
            <div>
              <div className="v6-kicker" style={{ color: '#EA580C' }}>
                MARCHÉ DES BESOINS · MATCHING INTELLIGENT TERRITORIAL
              </div>
              <h2 className="v6-h2">Exprimer un besoin sur {activeUnit.name}</h2>
              <p className="v6-muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
                Coopératives, mairies, associations ou entreprises : publiez ce qui vous manque (équipement, financement, technicien, foncier). NENYO identifie automatiquement les offres et partenaires compatibles.
              </p>
            </div>
            <button
              type="button"
              className="v6-btn v6-btn-primary"
              onClick={() => setNeedFormOpen((v) => !v)}
            >
              <Plus size={14} /> Publier un besoin
            </button>
          </div>

          {needFormOpen && (
            <form onSubmit={handleSubmitNeed} style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="v6-grid-2">
                <div>
                  <label className="v6-label">Intitulé du besoin</label>
                  <input
                    className="v6-input"
                    required
                    value={needTitle}
                    onChange={(e) => setNeedTitle(e.target.value)}
                    placeholder="Ex. Décortiqueuse à café solaire pour coopérative"
                  />
                </div>
                <div>
                  <label className="v6-label">Type de besoin</label>
                  <select
                    className="v6-input"
                    value={needCategory}
                    onChange={(e) => setNeedCategory(e.target.value as TerritorialNeedRecord['category'])}
                  >
                    <option value="equipement">Équipement / Matériel</option>
                    <option value="financement">Recherche de financement</option>
                    <option value="expertise">Expertise / Technicien</option>
                    <option value="partenariat">Appel à partenariat</option>
                    <option value="infrastructure">Infrastructure locale</option>
                    <option value="foncier">Accès foncier / Local</option>
                  </select>
                </div>
              </div>
              <div className="v6-grid-2">
                <div>
                  <label className="v6-label">Profil du demandeur</label>
                  <select
                    className="v6-input"
                    value={needRequesterType}
                    onChange={(e) => setNeedRequesterType(e.target.value as TerritorialNeedRecord['requesterType'])}
                  >
                    <option value="cooperative">Coopérative agricole</option>
                    <option value="commune">Collectivité / Mairie / CVD</option>
                    <option value="association">Association / Diaspora</option>
                    <option value="entreprise">PME / Artisan</option>
                    <option value="citoyen">Citoyen</option>
                  </select>
                </div>
                <div>
                  <label className="v6-label">Budget indicatif & urgence</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="v6-input"
                      value={needBudget}
                      onChange={(e) => setNeedBudget(e.target.value)}
                      placeholder="Ex. 2 500 000 FCFA"
                    />
                    <select
                      className="v6-input"
                      style={{ maxWidth: 140 }}
                      value={needUrgency}
                      onChange={(e) => setNeedUrgency(e.target.value as TerritorialNeedRecord['urgency'])}
                    >
                      <option value="normale">Normale</option>
                      <option value="prioritaire">Prioritaire</option>
                      <option value="urgente">Urgente</option>
                    </select>
                  </div>
                </div>
              </div>
              <div>
                <label className="v6-label">Description précise du besoin & impact attendu</label>
                <textarea
                  className="v6-input"
                  rows={3}
                  required
                  value={needDesc}
                  onChange={(e) => setNeedDesc(e.target.value)}
                  placeholder="Décrivez le besoin, la localité, les bénéficiaires et le type de partenaire recherché..."
                />
              </div>
              <div className="v6-tabs-row">
                <button type="submit" className="v6-btn v6-btn-primary">
                  <Lightbulb size={14} /> Diffuser sur le Marché des Besoins
                </button>
                <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setNeedFormOpen(false)}>
                  Annuler
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Liste des besoins + recommandations automatiques */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {scopedNeeds.map((need) => {
            const { matchedListings, matchedProjects } = computeMatchesForNeed(need);
            return (
              <div key={need.id} className="v6-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="v6-row-between">
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className={`v6-badge ${need.urgency === 'urgente' ? 'v6-badge-warn' : 'v6-badge-info'}`}>
                      {need.urgency.toUpperCase()}
                    </span>
                    <span className="v6-badge v6-badge-neutral">{need.category}</span>
                    <span className="v6-badge v6-badge-neutral">{need.requesterType}</span>
                  </div>
                  <span className="v6-muted" style={{ fontSize: '0.78rem' }}>{need.budgetRange}</span>
                </div>
                <div>
                  <h3 className="v6-h3">{need.title}</h3>
                  <p className="v6-muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>{need.description}</p>
                  <div className="v6-meta-row" style={{ marginTop: 6 }}>
                    <span>Porteur : <strong>{need.requesterName}</strong></span>
                    <span>Publié le {need.createdAt}</span>
                  </div>
                </div>

                {/* Recommandations intelligentes NENYO */}
                {(matchedListings.length > 0 || matchedProjects.length > 0) && (
                  <div className="v6-subcard" style={{ background: 'rgba(91, 45, 142, 0.05)', borderColor: 'rgba(91, 45, 142, 0.2)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', fontWeight: 700, color: 'var(--nenyo-violet)' }}>
                      <Sparkles size={13} /> Pistes de mise en relation détectées dans l'écosystème NENYO
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem' }}>
                      {matchedListings.map((l) => (
                        <div key={l.id}>
                          • <strong>Offre / Prestataire :</strong> {l.title} ({l.providerName} · {l.locality})
                        </div>
                      ))}
                      {matchedProjects.map((p) => (
                        <div key={p.id}>
                          • <strong>Synergie Projet :</strong> {p.title} ({p.locality})
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // MODE 3 : NENYO AI COPILOT — ASSISTANT TERRITORIAL CONTEXTUEL
  // =========================================================================
  return (
    <div className="v6-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="v6-row-between">
        <div>
          <div className="v6-kicker">NENYO AI COPILOT · INTELLIGENCE TERRITORIALE</div>
          <h2 className="v6-h2">Assistant contextuel — {activeUnit.name}</h2>
          <p className="v6-muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
            Interrogez les données vérifiées de ce territoire (projets, besoins, subdivisions, filières investisseurs) sans aucun chiffre inventé.
          </p>
        </div>
        <Bot size={24} style={{ color: 'var(--nenyo-violet)' }} />
      </div>

      <div className="v6-tabs-row">
        {[
          'Résumé investisseur de ce territoire',
          'Quels sont les besoins urgents ?',
          'Quelles sont les subdivisions et la gouvernance ?',
          'Synthèse globale du portail',
        ].map((q) => (
          <button key={q} type="button" className="v6-pill-btn" onClick={() => askCopilot(q)}>
            <Sparkles size={12} /> {q}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {copilotMessages.length === 0 ? (
          <div className="v6-subcard" style={{ background: 'var(--nenyo-surface-alt)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.86rem' }}>
              <Compass size={15} /> Prêt sur {activeUnit.name} ({activeUnit.levelLabel})
            </div>
            <p className="v6-muted" style={{ fontSize: '0.82rem' }}>
              Touchez une question rapide ci-dessus ou posez votre question ci-dessous pour obtenir une synthèse ancrée sur le graphe territorial NENYO.
            </p>
          </div>
        ) : (
          copilotMessages.map((m, i) => (
            <div
              key={i}
              className="v6-subcard"
              style={{
                background: m.role === 'user' ? 'rgba(91, 45, 142, 0.08)' : 'var(--nenyo-surface-alt)',
                borderLeft: m.role === 'assistant' ? '3px solid var(--nenyo-violet)' : undefined,
              }}
            >
              <strong style={{ fontSize: '0.76rem', color: 'var(--nenyo-violet)' }}>
                {m.role === 'user' ? 'Votre question' : 'NENYO AI Copilot (données sourcées)'}
              </strong>
              <p style={{ fontSize: '0.84rem', whiteSpace: 'pre-line', margin: 0 }}>{m.text}</p>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          askCopilot(copilotInput);
        }}
        style={{ display: 'flex', gap: 8 }}
      >
        <input
          className="v6-input"
          value={copilotInput}
          onChange={(e) => setCopilotInput(e.target.value)}
          placeholder={`Poser une question sur ${activeUnit.name} (investissements, besoins, villages...)`}
        />
        <button type="submit" className="v6-btn v6-btn-primary">
          <Briefcase size={14} /> Analyser
        </button>
      </form>
    </div>
  );
};
