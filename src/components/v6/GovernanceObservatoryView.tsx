import React from 'react';
import { BarChart3, CheckCircle2, Download, FileJson, Lock, ShieldCheck } from 'lucide-react';
import {
  ADMINISTRATIVE_UNITS,
  INFRASTRUCTURE_ASSETS,
  TERRITORIAL_INDICATORS,
} from '../../data/nenyoCanonicalData';
import { AdministrativeUnit, AuthSession } from '../../types/nenyo';
import { StatusBadge } from './StatusBadge';

interface Props {
  activeUnit: AdministrativeUnit;
  session: AuthSession;
  reportsCount: number;
  projectsCount: number;
}

export const GovernanceObservatoryView: React.FC<Props> = ({
  activeUnit,
  session,
  reportsCount,
  projectsCount,
}) => {
  const isAuthorizedAdmin =
    session.authenticated &&
    session.mode === 'supabase' &&
    (session.role === 'collectivite' || session.role === 'superviseur' || session.role === 'admin_nenyo');

  const handleExportGeoJson = () => {
    const fc = {
      type: 'FeatureCollection',
      metadata: {
        source: 'NENYO V6.1 Open Data (Propriété d’HorizonXpert)',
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

      {/* OPEN DATA & GARANTIES D'INGÉNIERIE V2 */}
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
            Référentiel actif : {ADMINISTRATIVE_UNITS.length} territoires configurés · {projectsCount} fiche(s) projet · {reportsCount} signalement(s) local(aux).
          </p>
        </div>

        {/* ESPACE PILOTAGE & CONFORMITÉ */}
        <div className="v6-card">
          <h3>
            <ShieldCheck size={17} style={{ display: 'inline', marginRight: 6 }} />
            Garanties de Gouvernance & Séparation des Pouvoirs
          </h3>
          <ul className="v6-clean-list" style={{ marginTop: 10 }}>
            <li><CheckCircle2 size={13} style={{ display: 'inline', marginRight: 5, color: '#00966E' }} />RLS PostgreSQL activé sur 100 % des tables sensibles</li>
            <li><CheckCircle2 size={13} style={{ display: 'inline', marginRight: 5, color: '#00966E' }} />Règle SoD SQL : <code>verified_by &lt;&gt; submitted_by</code></li>
            <li><CheckCircle2 size={13} style={{ display: 'inline', marginRight: 5, color: '#00966E' }} />Paiements non-dépositaires via webhooks PSP signés</li>
          </ul>
          {isAuthorizedAdmin ? (
            <div className="v6-notice v6-notice-ok" style={{ marginTop: 12 }}>
              <span>Accès habilité confirmé côté serveur ({session.role}).</span>
            </div>
          ) : (
            <div className="v6-notice v6-notice-info" style={{ marginTop: 12 }}>
              <Lock size={16} />
              <span>
                Console d’administration réservée aux comptes institutionnels et administrateurs HorizonXpert authentifiés côté serveur (Supabase Auth + RLS).
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
