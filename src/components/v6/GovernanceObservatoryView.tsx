import { DonorReportExporter } from './DonorReportExporter';
import { OfficialEgovLinksPanel } from './OfficialEgovLinksPanel';
import { WhiteLabelProvisioner } from './WhiteLabelProvisioner';
import React, { Suspense, lazy, useState } from 'react';
import { AlertTriangle, BarChart3, CheckCircle2, Download, FileJson, FileText, Lightbulb, Lock, ShieldCheck, Sliders, TrendingUp, XCircle } from 'lucide-react';
import {
  ADMINISTRATIVE_UNITS,
  COUNTRIES_CONFIG,
  TERRITORIAL_ALERTS_INITIAL,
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
const RoleDashboardsAndAdminHub = lazy(() => import('./RoleDashboardsAndAdminHub').then((m) => ({ default: m.RoleDashboardsAndAdminHub })));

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

  const [simRate, setSimRate] = useState<number>(10);
  const [recDecisions, setRecDecisions] = useState<Record<string, 'approved' | 'rejected' | 'simulated'>>({});

  const totalBudgetTarget = projects.reduce((s, p) => s + p.targetAmount, 0);
  const totalProofsCount = projects.reduce((s, p) => s + p.proofs.length, 0);
  const simEstimatedGainPct = Math.round(simRate * 0.8);
  const simEstimatedBudget = Math.round((totalBudgetTarget || 15000000) * (simRate / 100));

  const handleDownloadPrintableReport = (reportTitle: string) => {
    const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"/><title>${reportTitle}</title>
<style>body{font-family:Inter,Arial,sans-serif;padding:32px;color:#0D0D2B;max-width:860px;margin:auto}h1{color:#5B2D8E}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #E5E7EF;padding:8px 10px;text-align:left;font-size:13px}th{background:#F2F0F7}</style></head>
<body><h1>NENYO — ${reportTitle}</h1>
<p><strong>Périmètre :</strong> ${activeUnit.name} (${activeUnit.levelLabel}) · <strong>Date :</strong> ${new Date().toISOString().slice(0, 10)}</p>
<p><strong>Propriété :</strong> HorizonXpert · Export Open Data non personnel</p>
<h2>Indicateurs sourcés</h2>
<table><thead><tr><th>Domaine</th><th>Indicateur</th><th>Valeur</th><th>Statut</th><th>Source</th></tr></thead><tbody>
${TERRITORIAL_INDICATORS.map((i) => `<tr><td>${i.domain}</td><td>${i.label}</td><td>${i.value}</td><td>${i.provenance.status}</td><td>${i.provenance.source}</td></tr>`).join('')}
</tbody></table>
<h2>Projets suivis (${projects.length})</h2>
<table><thead><tr><th>Projet</th><th>Localité</th><th>Secteur</th><th>Cible</th><th>Encaissé PSP</th><th>Preuves SHA-256</th></tr></thead><tbody>
${projects.map((p) => `<tr><td>${p.title}</td><td>${p.locality}</td><td>${p.sector}</td><td>${p.targetAmount.toLocaleString('fr-FR')} ${p.currency}</td><td>${p.mobilizedAmount.toLocaleString('fr-FR')} ${p.currency}</td><td>${p.proofs.length}</td></tr>`).join('')}
</tbody></table></body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nenyo-${reportTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
      <Suspense fallback={<div className="v6-card">Chargement du panneau admin…</div>}><RoleDashboardsAndAdminHub
        units={ADMINISTRATIVE_UNITS}
        countries={COUNTRIES_CONFIG}
        projects={projects}
        listings={listings}
        alerts={TERRITORIAL_ALERTS_INITIAL}
      /></Suspense>
      <div className="v6-page-header">
        <div>
          <span className="v6-eyebrow">Observatoire & Pilotage Territorial · {activeUnit.name}</span>
          <h1>Données ouvertes & gouvernance fédérée</h1>
          <p className="v6-muted">
            Chaque indicateur affiche sa source, sa date et son statut de vérification. Les données personnelles sont exclues des exports Open Data.
          </p>
        </div>
      </div>

      {/* 4 CARTES KPI COLORÉES (FIDÈLE À LA MAQUETTE OBSERVATOIRE) */}
      <div className="v8-kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <div className="v8-kpi-tile">
          <div className="v8-kpi-icon" style={{ background: 'rgba(0,150,110,0.14)', color: '#047857' }}>
            <TrendingUp size={19} />
          </div>
          <div>
            <div className="v8-kpi-val">{projects.length}</div>
            <div className="v8-kpi-lbl">Projets territoriaux suivis</div>
          </div>
        </div>
        <div className="v8-kpi-tile">
          <div className="v8-kpi-icon" style={{ background: 'rgba(91,45,142,0.14)', color: '#5B2D8E' }}>
            <BarChart3 size={19} />
          </div>
          <div>
            <div className="v8-kpi-val">{(totalBudgetTarget / 1000000).toFixed(1)}M FCFA</div>
            <div className="v8-kpi-lbl">Budget cumulé ciblé</div>
          </div>
        </div>
        <div className="v8-kpi-tile">
          <div className="v8-kpi-icon" style={{ background: 'rgba(234,88,12,0.14)', color: '#EA580C' }}>
            <ShieldCheck size={19} />
          </div>
          <div>
            <div className="v8-kpi-val">{totalProofsCount}</div>
            <div className="v8-kpi-lbl">Preuves SHA-256 publiées</div>
          </div>
        </div>
        <div className="v8-kpi-tile">
          <div className="v8-kpi-icon" style={{ background: 'rgba(2,132,199,0.14)', color: '#0284C7' }}>
            <CheckCircle2 size={19} />
          </div>
          <div>
            <div className="v8-kpi-val">{INFRASTRUCTURE_ASSETS.length}</div>
            <div className="v8-kpi-lbl">Infrastructures QR suivies</div>
          </div>
        </div>
      </div>

      {/* ALERTES PRIORITAIRES & RECOMMANDATIONS DE POLITIQUES PUBLIQUES */}
      <div className="v8-portal-split">
        <div className="v6-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="v6-kicker" style={{ color: '#DC2626' }}>
            <AlertTriangle size={13} style={{ display: 'inline', marginRight: 4 }} /> ALERTES PRIORITAIRES
          </div>
          <div style={{ padding: 12, borderRadius: 12, background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.3)' }}>
            <strong style={{ color: '#B91C1C', fontSize: '0.84rem' }}>VIGILANCE INFRASTRUCTURE :</strong>
            <p style={{ fontSize: '0.82rem', marginTop: 4 }}>
              Piste inter-villages Danyi-Elavagnon – Ahlon fortement sollicitée en saison des pluies : priorisation recommandée sur le suivi terrain.
            </p>
          </div>
          <div style={{ padding: 12, borderRadius: 12, background: 'rgba(217,119,6,0.09)', border: '1px solid rgba(217,119,6,0.3)' }}>
            <strong style={{ color: '#B45309', fontSize: '0.84rem' }}>ATTENTION FILIÈRE AGRICOLE :</strong>
            <p style={{ fontSize: '0.82rem', marginTop: 4 }}>
              Besoin d’unité de transformation locale signalé par la coopérative de Dzogbégan pour limiter les pertes post-récolte.
            </p>
          </div>
        </div>

        <div className="v6-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="v6-kicker">
            <Lightbulb size={13} style={{ display: 'inline', marginRight: 4 }} /> RECOMMANDATIONS D’AIDE À LA DÉCISION
          </div>
          {[
            {
              id: 'rec-1',
              title: 'Soutenir l’équipement solaire de transformation café/manioc (Canton de Kakpa)',
              impact: 'Valorisation locale estimée sur les récoltes coopératives',
            },
            {
              id: 'rec-2',
              title: 'Prioriser le forage solaire d’Atigba-Centre et l’entretien des points d’eau',
              impact: 'Sécurisation de l’accès eau potable en saison sèche',
            },
          ].map((rec, idx) => (
            <div key={rec.id} className="v6-subcard" style={{ padding: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="v6-badge v6-badge-info">{idx + 1}</span>
                <strong style={{ fontSize: '0.84rem' }}>{rec.title}</strong>
              </div>
              <p className="v6-muted" style={{ fontSize: '0.78rem' }}>{rec.impact}</p>
              <div className="v6-tabs-row">
                <button
                  type="button"
                  className="v6-btn v6-btn-ghost"
                  style={{ padding: '5px 10px', fontSize: '0.76rem' }}
                  onClick={() => {
                    setSimRate(idx === 0 ? 15 : 25);
                    setRecDecisions((p) => ({ ...p, [rec.id]: 'simulated' }));
                  }}
                >
                  <Sliders size={12} /> Simuler
                </button>
                <button
                  type="button"
                  className="v6-btn v6-btn-ghost"
                  style={{ padding: '5px 10px', fontSize: '0.76rem', color: '#047857' }}
                  onClick={() => setRecDecisions((p) => ({ ...p, [rec.id]: 'approved' }))}
                >
                  <CheckCircle2 size={12} /> {recDecisions[rec.id] === 'approved' ? 'Approuvé' : 'Approuver'}
                </button>
                <button
                  type="button"
                  className="v6-btn v6-btn-ghost"
                  style={{ padding: '5px 10px', fontSize: '0.76rem', color: '#BE123C' }}
                  onClick={() => setRecDecisions((p) => ({ ...p, [rec.id]: 'rejected' }))}
                >
                  <XCircle size={12} /> {recDecisions[rec.id] === 'rejected' ? 'Rejeté' : 'Rejeter'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SIMULATEUR D'IMPACT & RAPPORTS AUTOMATIQUES (FIDÈLE À LA MAQUETTE) */}
      <div className="v8-portal-split">
        <div className="v6-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="v6-kicker">SIMULATION D’IMPACT (MODÈLE ILLUSTRATIF)</div>
          <p className="v6-muted" style={{ fontSize: '0.83rem' }}>
            « Que se passe-t-il si on co-finance les équipements / intrants locaux à hauteur de <strong>{simRate} %</strong> ? »
          </p>
          <input
            type="range"
            min={0}
            max={50}
            step={5}
            value={simRate}
            onChange={(ev) => setSimRate(Number(ev.target.value))}
            aria-label="Taux de co-financement simulé"
            style={{ width: '100%', accentColor: '#5B2D8E' }}
          />
          <div className="v6-row-between" style={{ fontSize: '0.76rem' }}>
            <span>0 %</span>
            <strong>Taux simulé : {simRate} %</strong>
            <span>50 %</span>
          </div>
          <div className="v6-grid-2">
            <div className="v6-subcard" style={{ background: 'var(--nenyo-surface-alt)' }}>
              <span className="v6-muted" style={{ fontSize: '0.74rem' }}>Gain de capacité simulé</span>
              <strong style={{ color: '#047857', fontSize: '1.1rem' }}>+{simEstimatedGainPct} %</strong>
            </div>
            <div className="v6-subcard" style={{ background: 'var(--nenyo-surface-alt)' }}>
              <span className="v6-muted" style={{ fontSize: '0.74rem' }}>Effort budgétaire simulé</span>
              <strong style={{ fontSize: '1.05rem' }}>{simEstimatedBudget.toLocaleString('fr-FR')} FCFA</strong>
            </div>
          </div>
          <span className="v6-muted" style={{ fontSize: '0.72rem' }}>
            Simulation illustrative indicative pour l’aide à la décision — ne constitue pas une prévision certifiée.
          </span>
        </div>

        <div className="v6-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="v6-kicker">RAPPORTS AUTOMATIQUES (IMPRIMABLES PDF / HTML)</div>
          {[
            `Rapport mensuel — ${activeUnit.name}`,
            `Rapport trimestriel — Projets & Preuves SHA-256`,
            `Rapport ODD — Progression territoriale`,
          ].map((title) => (
            <button
              key={title}
              type="button"
              className="v6-subcard"
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px' }}
              onClick={() => handleDownloadPrintableReport(title)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 600 }}>
                <FileText size={16} style={{ color: '#5B2D8E' }} /> {title}
              </span>
              <Download size={15} style={{ color: '#5B2D8E' }} />
            </button>
          ))}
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
              La validation des signalements est réservée aux équipes et autorités territoriales habilitées.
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
            <li><CheckCircle2 size={13} style={{ display: 'inline', marginRight: 5, color: '#00966E' }} />Règle SoD SQL : séparation des validateurs</li>
            <li><CheckCircle2 size={13} style={{ display: 'inline', marginRight: 5, color: '#00966E' }} />Preuves terrain horodatées avec empreinte SHA-256</li>
          </ul>
        </div>
      </div>
      <DonorReportExporter projects={projects} />
      <OfficialEgovLinksPanel />
      <WhiteLabelProvisioner />
    </div>
  );
};
