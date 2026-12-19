import React, { useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  FolderKanban,
  Info,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { ECONOMY_LISTINGS, PROJECTS_CATALOG } from '../../data/nenyoCanonicalData';
import { generateIdempotencyKey } from '../../services/offlineSyncEngine';
import { ListingCategory, PaymentIntentRecord, ProjectRecord } from '../../types/nenyo';
import { StatusBadge } from './StatusBadge';

interface Props {
  initialMode: 'projects' | 'economy';
  initialCategory?: ListingCategory | 'all';
  liteMode: boolean;
  paymentIntents: PaymentIntentRecord[];
  onCreatePaymentIntent: (intent: PaymentIntentRecord) => void;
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
  liteMode,
  paymentIntents,
  onCreatePaymentIntent,
}) => {
  const [mode, setMode] = useState<'projects' | 'economy'>(initialMode);
  const [category, setCategory] = useState<ListingCategory | 'all'>(initialCategory);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord>(PROJECTS_CATALOG[0]);
  const [amount, setAmount] = useState<string>('5000');
  const [provider, setProvider] = useState<string>('Mixx by Yas (PSP agréé)');
  const [intentFeedback, setIntentFeedback] = useState<string | null>(null);
  const [contactNotice, setContactNotice] = useState<string | null>(null);

  const filteredListings =
    category === 'all' ? ECONOMY_LISTINGS : ECONOMY_LISTINGS.filter((l) => l.category === category);

  const handleRequestContribution = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Math.max(500, Number(amount) || 0);
    const idempotencyKey = generateIdempotencyKey('pay');

    const intent: PaymentIntentRecord = {
      id: `pi-${Date.now().toString(36)}`,
      idempotencyKey,
      projectId: selectedProject.id,
      projectTitle: selectedProject.title,
      amount: numericAmount,
      currency: selectedProject.currency,
      provider,
      status: 'EN_ATTENTE_PSP',
      createdAt: new Date().toISOString(),
      note: 'Intention enregistrée. Aucun fonds n’est comptabilisé avant confirmation signée du prestataire de paiement.',
    };

    onCreatePaymentIntent(intent);
    setIntentFeedback(
      `Intention de contribution créée (${numericAmount.toLocaleString('fr-FR')} ${selectedProject.currency}, réf. ${idempotencyKey.slice(0, 18)}…). Statut : EN_ATTENTE_PSP — le compteur du projet reste inchangé tant que le webhook signé du prestataire n’a pas validé le règlement.`
    );
  };

  return (
    <div className="v6-stack">
      <div className="v6-page-header">
        <div>
          <span className="v6-eyebrow">Économie & Développement Local</span>
          <h1>{mode === 'projects' ? 'Projets territoriaux & transparence' : 'Marché, services & opportunités'}</h1>
          <p className="v6-muted">
            {mode === 'projects'
              ? 'Suivi complet du cycle de vie des projets, preuves documentées et paiements exclusivement via opérateurs agréés.'
              : 'Catalogue structuré par type d’offre : produits locaux, artisans, emplois, tourisme et partenariats.'}
          </p>
        </div>
      </div>

      <div className="v6-subtabs">
        <button
          type="button"
          className={`v6-subtab ${mode === 'projects' ? 'active' : ''}`}
          onClick={() => setMode('projects')}
        >
          <FolderKanban size={15} /> Projets & Contributions
        </button>
        <button
          type="button"
          className={`v6-subtab ${mode === 'economy' ? 'active' : ''}`}
          onClick={() => setMode('economy')}
        >
          <ShoppingBag size={15} /> Marché, Services & Emploi
        </button>
      </div>

      {mode === 'projects' ? (
        <div className="v6-stack">
          <div className="v6-scroll-pills">
            {PROJECTS_CATALOG.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`v6-filter-pill ${p.id === selectedProject.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedProject(p);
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
                    Aucune pièce d’exécution publiée à ce stade (projet en phase de conception).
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

            {/* COLONNE CONTRIBUTION CONFORME PSP */}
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
                    NENYO ne conserve aucun dépôt et ne crédite jamais un projet depuis le navigateur. Toute contribution réelle transite par un prestataire de paiement agréé avec confirmation serveur signée.
                  </span>
                </div>

                <label className="v6-field">
                  <span>Montant ({selectedProject.currency})</span>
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
                  <span>Opérateur de paiement partenaire</span>
                  <select value={provider} onChange={(e) => setProvider(e.target.value)}>
                    <option value="Mixx by Yas (PSP agréé)">Mixx by Yas (Togo)</option>
                    <option value="Flooz / Moov Money (PSP agréé)">Flooz / Moov Money (Togo)</option>
                    <option value="Wave / Orange Money (UEMOA)">Wave / Orange Money (UEMOA)</option>
                    <option value="Virement bancaire / Carte (Diaspora)">Virement bancaire / Carte (Diaspora)</option>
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

          {contactNotice && (
            <div className="v6-notice v6-notice-info">
              <Info size={16} />
              <span>{contactNotice}</span>
            </div>
          )}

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
                    onClick={() =>
                      setContactNotice(
                        `Parcours « ${item.workflowLabel} » sélectionné pour ${item.providerName}. La mise en relation directe sera activée dès l’ouverture des comptes vérifiés sur Supabase.`
                      )
                    }
                  >
                    <Briefcase size={14} /> {item.workflowLabel}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
