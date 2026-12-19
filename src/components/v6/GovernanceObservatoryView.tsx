import React from 'react';
import { BarChart3, CheckCircle2, Download, FileJson, Lock, ShieldCheck, XCircle } from 'lucide-react';
import {
  ADMINISTRATIVE_UNITS,
  INFRASTRUCTURE_ASSETS,
  TERRITORIAL_INDICATORS,
} from '../../data/nenyoCanonicalData';
import {
  AdministrativeUnit,
  AuditDecisionRecord,
  AuthSession,
  CitizenReportRecord,
  EconomyListing,
  ProjectRecord,
} from '../../types/nenyo';
import { StatusBadge } from './StatusBadge';

interface Props {
  activeUnit: AdministrativeUnit;
  session: AuthSession;
  reports: CitizenReportRecord[];
  projects: ProjectRecord[];
  listings: EconomyListing[];
  auditDecisions: AuditDecisionRecord[];
  onSupervisorDecision: (
    entityType: 'civic_reports' | 'projects' | 'economy_listings',
    entityId: string,
    entityTitle: string,
    decision: 'verified' | 'rejected'
  ) => void;
}

export const GovernanceObservatoryView: React.FC<Props> = ({
  activeUnit,
  session,
  reports,
  projects,
  listings,
  auditDecisions,
  onSupervisorDecision,
}) => {
  const isAuthorizedAdmin =
    session.authenticated &&
    session.mode === 'supabase' &&
    (session.role === 'collectivite' || session.role === 'superviseur' || session.role === 'admin_nenyo');

  const pendingReports = reports.filter((r) => r.provenanceStatus === 'declared' || r.provenanceStatus === 'pending_verification');
  const pendingProjects = projects.filter((p) => p.provenance.status === 'declared' || p.provenance.status === 'pending_verification');
  const pendingListings = listings.filter((l) => l.provenance.status === 'declared' || l.provenance.status === 'pending_verification');
  const totalPending = pendingReports.length + pendingProjects.length + pendingListings.length;

  const handleExportGeoJson = () => {
    const fc = {
      type: 'FeatureCollection',
      metadata: {
        source: 'NENYO V6.2 Open Data (Propriété d’HorizonXpert)',
        exportedAt: new Date().toISOString(),
        license: 'Données publiques non personnelles · Provenance étiquetée',
      },
      features: INFRASTRUCTURE_ASSETS.map((inf) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [inf.lng, inf.lat] },
        properties: {
          qrCode: inf.qrCode,
          name: inf.name,
          category: inf.category,
          locality: inf.locality,
          condition: inf.condition,
          status: inf.provenance.status,
          source: inf.provenance.source,
          updatedAt: inf.provenance.updatedAt,
        },
      })),
    };
    const blob = new Blob([JSON.stringify(fc, null, 2)], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nenyo-danyi-infrastructures-${new Date().toISOString().slice(0, 10)}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const header = 'Domaine;Indicateur;Valeur;Statut;Source;MiseAJour\n';
    const rows = TERRITORIAL_INDICATORS.map(
      (i) =>
        `"${i.domain}";"${i.label}";"${i.value}";"${i.provenance.status}";"${i.provenance.source}";"${i.provenance.updatedAt}"`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nenyo-danyi-indicateurs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="v6-stack">
      <div className="v6-page-header">
        <div>
          <span className="v6-eyebrow">Observatoire & Pilotage Territorial · {activeUnit.name}</span>
          <h1>Données ouvertes & gouvernance fédérée</h1>
          <p className="v6-muted">
            Chaque indicateur affiche sa source, sa date et son statut de vérification. Les données personnelles sont exclues des exports Open Data.
          </p>
        </div>
      </div>

      {/* INDICATEURS SOURCÉS */}
      <div className="v6-cards-grid">
        {TERRITORIAL_INDICATORS.map((ind) => (
          <div key={ind.id} className="v6-card">
            <div className="v6-card-top">
              <span className="v6-eyebrow">{ind.domain}</span>
              <StatusBadge status={ind.provenance.status} title={ind.provenance.source} />
            </div>
            <div className="v6-kpi-value">{ind.value}</div>
            <div style={{ fontWeight: 600, marginTop: 4 }}>{ind.label}</div>
            <p className="v6-provenance-line" style={{ marginTop: 8 }}>
              Source : {ind.provenance.source} ({ind.provenance.updatedAt})
              {ind.provenance.uncertaintyNote ? ` · ${ind.provenance.uncertaintyNote}` : ''}
            </p>
          </div>
        ))}
      </div>

      {/* CONSOLE DE SUPERVISION & VALIDATION SOD */}
      <div className="v6-card">
        <div className="v6-card-top">
          <h3>
            <ShieldCheck size={17} style={{ display: 'inline', marginRight: 6 }} />
            Console de Supervision & Validation SoD ({totalPending} en attente)
          </h3>
          <span className={`pill ${isAuthorizedAdmin ? 'pill-green' : 'pill-slate'}`}>
            {isAuthorizedAdmin ? `Habilité : ${session.role}` : 'Lecture seule (non habilité)'}
          </span>
        </div>

        {!isAuthorizedAdmin && (
          <div className="v6-notice v6-notice-info" style={{ marginTop: 12 }}>
            <Lock size={16} />
            <span>
              Les boutons de validation/rejet sont réservés aux comptes <strong>collectivite</strong>, <strong>superviseur</strong> ou <strong>admin_nenyo</strong> authentifiés via Supabase Auth (RLS + contrainte SQL <code>verified_by &lt;&gt; submitted_by</code>).
            </span>
          </div>
        )}

        {totalPending === 0 ? (
          <p className="v6-muted" style={{ marginTop: 12 }}>
            Aucun signalement, projet ou offre en attente de validation sur cette session.
          </p>
        ) : (
          <div className="v6-places-stack" style={{ marginTop: 12 }}>
            {pendingReports.map((r) => (
              <div key={r.id} className="v6-place-row">
                <div>
                  <span className="v6-result-kind">Signalement terrain</span>
                  <strong>{r.category} · {r.locality}</strong>
                  <p className="v6-muted">{r.description}</p>
                </div>
                <div className="v6-btn-row">
                  <StatusBadge status={r.provenanceStatus} />
                  {isAuthorizedAdmin && (
                    <>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => onSupervisorDecision('civic_reports', r.id, `${r.category} (${r.locality})`, 'verified')}
                      >
                        <CheckCircle2 size={14} /> Valider
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => onSupervisorDecision('civic_reports', r.id, `${r.category} (${r.locality})`, 'rejected')}
                      >
                        <XCircle size={14} /> Rejeter
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
            {pendingProjects.map((p) => (
              <div key={p.id} className="v6-place-row">
                <div>
                  <span className="v6-result-kind">Projet territorial</span>
                  <strong>{p.title}</strong>
                  <p className="v6-muted">{p.carrier} · {p.locality}</p>
                </div>
                <div className="v6-btn-row">
                  <StatusBadge status={p.provenance.status} />
                  {isAuthorizedAdmin && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onSupervisorDecision('projects', p.id, p.title, 'verified')}
                    >
                      <CheckCircle2 size={14} /> Valider
                    </button>
                  )}
                </div>
              </div>
            ))}
            {pendingListings.map((l) => (
              <div key={l.id} className="v6-place-row">
                <div>
                  <span className="v6-result-kind">Offre Marché</span>
                  <strong>{l.title}</strong>
                  <p className="v6-muted">{l.providerName} · {l.locality}</p>
                </div>
                <div className="v6-btn-row">
                  <StatusBadge status={l.provenance.status} />
                  {isAuthorizedAdmin && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onSupervisorDecision('economy_listings', l.id, l.title, 'verified')}
                    >
                      <CheckCircle2 size={14} /> Valider
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {auditDecisions.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <span className="v6-meta-label">Journal d’audit récent ({auditDecisions.length})</span>
            <div className="v6-places-stack" style={{ marginTop: 6 }}>
              {auditDecisions.map((d) => (
                <div key={d.id} className="v6-provenance-line">
                  [{d.timestamp.slice(11, 19)}] <strong>{d.reviewer}</strong> → {d.decision.toUpperCase()} · {d.entityTitle}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* OPEN DATA & GARANTIES */}
      <div className="v6-split-section">
        <div className="v6-card">
          <h3>
            <BarChart3 size={17} style={{ display: 'inline', marginRight: 6 }} />
            Portail Open Data & Interopérabilité
          </h3>
          <p className="v6-muted">
            Téléchargez les jeux de données territoriaux non personnels ou consultez le contrat OpenAPI 3.1 officiel de NENYO.
          </p>
          <div className="v6-btn-row" style={{ marginTop: 14 }}>
            <button type="button" className="btn-secondary" onClick={handleExportGeoJson}>
              <Download size={14} /> Export GeoJSON (Infrastructures)
            </button>
            <button type="button" className="btn-secondary" onClick={handleExportCsv}>
              <Download size={14} /> Export CSV (Indicateurs)
            </button>
            <a href="/openapi-nenyo-v6.json" target="_blank" rel="noreferrer" className="btn-secondary">
              <FileJson size={14} /> Contrat OpenAPI 3.1
            </a>
          </div>
          <p className="v6-provenance-line" style={{ marginTop: 12 }}>
            Référentiel actif : {ADMINISTRATIVE_UNITS.length} territoires configurés · {projects.length} fiche(s) projet · {reports.length} signalement(s).
          </p>
        </div>

        <div className="v6-card">
          <h3>Garanties Architecturales V6.2</h3>
          <ul className="v6-clean-list" style={{ marginTop: 10 }}>
            <li><CheckCircle2 size={13} style={{ display: 'inline', marginRight: 5, color: '#00966E' }} />RLS PostgreSQL activé sur 100 % des tables (migrations 001–007)</li>
            <li><CheckCircle2 size={13} style={{ display: 'inline', marginRight: 5, color: '#00966E' }} />Webhook PSP sécurisé par HMAC-SHA256 + RPC atomique</li>
            <li><CheckCircle2 size={13} style={{ display: 'inline', marginRight: 5, color: '#00966E' }} />Règle SoD SQL : <code>verified_by &lt;&gt; submitted_by</code></li>
            <li><CheckCircle2 size={13} style={{ display: 'inline', marginRight: 5, color: '#00966E' }} />Preuves terrain horodatées avec empreinte SHA-256</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
