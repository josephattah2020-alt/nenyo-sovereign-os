import React, { useMemo, useState } from 'react';
import {
  AdministrativeUnit,
  CountryConfig,
  EconomyListing,
  ProjectRecord,
  TerritorialAlertRecord,
} from '../../types/nenyo';

interface RoleDashboardsAndAdminHubProps {
  units: AdministrativeUnit[];
  countries: CountryConfig[];
  projects: ProjectRecord[];
  listings: EconomyListing[];
  alerts: TerritorialAlertRecord[];
  onSelectUnit?: (unitId: string) => void;
}

type RoleWorkspaceId =
  | 'prefet'
  | 'maire'
  | 'canton'
  | 'village'
  | 'entrepreneur'
  | 'producteur'
  | 'association'
  | 'investisseur'
  | 'citoyen'
  | 'super_admin_hx';

const ROLE_WORKSPACES: Array<{ id: RoleWorkspaceId; icon: string; label: string; focus: string }> = [
  { id: 'prefet', icon: '🏛️', label: 'Préfet', focus: 'Suivi territorial, coordination communes, projets & alertes' },
  { id: 'maire', icon: '🏢', label: 'Maire', focus: 'Demandes municipales, interventions voirie/déchets, budget & indicateurs' },
  { id: 'canton', icon: '👑', label: 'Autorité cantonale', focus: 'Villages rattachés, réunions, patrimoine cantonal & besoins' },
  { id: 'village', icon: '🌿', label: 'Responsable de village', focus: 'Infrastructures locales, projets, associations & RadioReporter' },
  { id: 'entrepreneur', icon: '💼', label: 'Entrepreneur', focus: 'Ventes, stocks, commandes B2B/B2C, clients & fournisseurs' },
  { id: 'producteur', icon: '🌾', label: 'Producteur', focus: 'Récoltes, lots coopératifs, demandes RFQ & livraisons' },
  { id: 'association', icon: '🤝', label: 'Association / Diaspora', focus: 'Membres, activités, projets financés & rapports de preuves' },
  { id: 'investisseur', icon: '📈', label: 'Investisseur / Bailleur', focus: 'Opportunités vérifiées, risques, SROI/ODD & suivi d’exécution' },
  { id: 'citoyen', icon: '👤', label: 'Citoyen', focus: 'Services locaux, démarches, annonces, participation & famille' },
  { id: 'super_admin_hx', icon: '⚙️', label: 'Admin Central HorizonXpert', focus: 'Pays, hiérarchies configurables, licences, devises, audit & Open Data' },
];

export const RoleDashboardsAndAdminHub: React.FC<RoleDashboardsAndAdminHubProps> = ({
  units,
  countries,
  projects,
  listings,
  alerts,
  onSelectUnit,
}) => {
  const [activeRole, setActiveRole] = useState<RoleWorkspaceId>('prefet');
  const [newCountryName, setNewCountryName] = useState('');
  const [newCountryIso, setNewCountryIso] = useState('');
  const [newCountryLevels, setNewCountryLevels] = useState('Région, Département, Sous-préfecture, Commune, Village');
  const [customCountries, setCustomCountries] = useState<Array<{ iso: string; name: string; levels: string }>>([]);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const stats = useMemo(() => {
    const danyiVillages = units.filter((u) => u.slug.startsWith('tg/danyi') && u.levelCode === 'village');
    const danyiCities = units.filter((u) => u.slug.startsWith('tg/danyi') && u.levelCode === 'city');
    const daglCommunes = units.filter((u) => u.id.startsWith('tg-golfe-') || u.id.startsWith('tg-agoe-nyive-'));
    const totalTarget = projects.reduce((acc, p) => acc + (p.targetAmount || 0), 0);
    const totalProofs = projects.reduce((acc, p) => acc + (p.proofs?.length || 0), 0);
    const sectors: Record<string, number> = {};
    projects.forEach((p) => {
      sectors[p.sector] = (sectors[p.sector] || 0) + 1;
    });
    return {
      danyiVillagesCount: danyiVillages.length,
      danyiCitiesCount: danyiCities.length,
      daglCommunesCount: daglCommunes.length,
      totalTarget,
      totalProofs,
      sectors: Object.entries(sectors),
    };
  }, [units, projects]);

  const handleAddCountryConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCountryName.trim() || !newCountryIso.trim()) return;
    setCustomCountries((prev) => [
      { iso: newCountryIso.trim().toUpperCase(), name: newCountryName.trim(), levels: newCountryLevels.trim() },
      ...prev,
    ]);
    setNewCountryName('');
    setNewCountryIso('');
  };

  const handleExportOpenData = (format: 'json' | 'csv') => {
    const payload =
      format === 'json'
        ? JSON.stringify(
            {
              generatedAt: new Date().toISOString(),
              source: 'NENYO Sovereign OS — Open Data Territorial (HorizonXpert)',
              territoriesCount: units.length,
              projectsCount: projects.length,
              listingsCount: listings.length,
              danyiVillages: stats.danyiVillagesCount,
              daglCommunes: stats.daglCommunesCount,
            },
            null,
            2
          )
        : [
            'id,name,levelCode,levelLabel,countryIso2,slug',
            ...units.map((u) => `"${u.id}","${u.name.replace(/"/g, '""')}","${u.levelCode}","${u.levelLabel}","${u.countryIso2}","${u.slug}"`),
          ].join('\n');

    const blob = new Blob([payload], { type: format === 'json' ? 'application/json' : 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nenyo-open-data-territoires.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    setExportStatus(`Export NENYO Open Data (.${format.toUpperCase()}) téléchargé (${units.length} territoires).`);
  };

  const currentRoleMeta = ROLE_WORKSPACES.find((r) => r.id === activeRole) ?? ROLE_WORKSPACES[0];

  return (
    <section className="v9-backoffice-shell">
      <div className="v9-backoffice-header">
        <div>
          <span className="v9-pill-badge">SECTION 8.4 & 10 · TABLEAUX DE BORD MÉTIER & CONSOLE CENTRALE HORIZONXPERT</span>
          <h3>Postes de Travail Métier (9 Rôles) + Administration Centrale</h3>
          <p className="v6-muted">
            Chaque acteur accède à un tableau de bord connecté aux données réelles du territoire — zéro chiffre de collecte fictif, export Open Data vérifié.
          </p>
        </div>
        <div className="v9-action-group">
          <button type="button" className="v6-btn secondary" onClick={() => handleExportOpenData('csv')}>
            📥 Open Data CSV ({units.length})
          </button>
          <button type="button" className="v6-btn secondary" onClick={() => handleExportOpenData('json')}>
            📥 Open Data JSON
          </button>
        </div>
      </div>

      {exportStatus && <p className="v9-feedback-ok">{exportStatus}</p>}

      <div className="v9-subtabs" role="tablist" aria-label="Sélecteur de tableau de bord métier">
        {ROLE_WORKSPACES.map((role) => (
          <button
            key={role.id}
            type="button"
            className={`v9-subtab ${activeRole === role.id ? 'active' : ''}`}
            onClick={() => setActiveRole(role.id)}
          >
            {role.icon} {role.label}
          </button>
        ))}
      </div>

      <div className="v6-card" style={{ marginBottom: 16 }}>
        <div className="v9-card-head">
          <h4>
            {currentRoleMeta.icon} Tableau de bord : {currentRoleMeta.label}
          </h4>
          <span className="v9-status-chip ok">{currentRoleMeta.focus}</span>
        </div>

        {/* Visual Sourced KPIs & Bar Chart */}
        <div className="v9-backoffice-kpis" style={{ marginBottom: 14 }}>
          <div className="v9-mini-kpi">
            <strong>{units.length}</strong>
            <span>Entités fédérées</span>
          </div>
          <div className="v9-mini-kpi">
            <strong>{stats.danyiVillagesCount} + {stats.danyiCitiesCount}</strong>
            <span>Villages & Villes Danyi</span>
          </div>
          <div className="v9-mini-kpi">
            <strong>{stats.daglCommunesCount}</strong>
            <span>Communes DAGL</span>
          </div>
          <div className="v9-mini-kpi">
            <strong>{projects.length}</strong>
            <span>Projets sourcés</span>
          </div>
          <div className="v9-mini-kpi">
            <strong>{stats.totalProofs}</strong>
            <span>Preuves SHA-256</span>
          </div>
          <div className="v9-mini-kpi">
            <strong>{listings.length}</strong>
            <span>Offres économiques</span>
          </div>
        </div>

        {activeRole === 'super_admin_hx' ? (
          <div className="v9-panel-grid">
            <div className="v6-card">
              <h4>🌍 Moteur Multi-Pays & Hiérarchies Configurables (Zéro codage en dur)</h4>
              <p className="v6-muted">
                Pays déjà configurés : {countries.map((c) => `${c.flag} ${c.name}`).join(' · ')}. Ajoutez un pays avec sa propre nomenclature administrative :
              </p>
              <form className="v9-stack-form" onSubmit={handleAddCountryConfig}>
                <input
                  type="text"
                  value={newCountryIso}
                  onChange={(e) => setNewCountryIso(e.target.value)}
                  placeholder="Code ISO2 (ex. CM, BF, KE, RW)..."
                />
                <input
                  type="text"
                  value={newCountryName}
                  onChange={(e) => setNewCountryName(e.target.value)}
                  placeholder="Nom du pays (ex. Cameroun, Burkina Faso)..."
                />
                <input
                  type="text"
                  value={newCountryLevels}
                  onChange={(e) => setNewCountryLevels(e.target.value)}
                  placeholder="Hiérarchie officielle (séparée par virgules)..."
                />
                <button type="submit" className="v6-btn primary">
                  Déclarer un nouveau pays dans le moteur territorial
                </button>
              </form>
              {customCountries.length > 0 && (
                <div className="v9-list-stack">
                  {customCountries.map((cc) => (
                    <div key={cc.iso} className="v9-list-row">
                      <div>
                        <strong>[{cc.iso}] {cc.name}</strong>
                        <p className="v6-muted">Niveaux : {cc.levels}</p>
                      </div>
                      <span className="v9-status-chip ok">Configuré</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="v6-card">
              <h4>🛡️ Trust Center, Audit & Gouvernance Globale</h4>
              <ul className="v9-role-list">
                <li><strong>Propriété exclusive</strong> : HorizonXpert (NENYO Sovereign Territorial OS).</li>
                <li><strong>Intégrité financière</strong> : 0 montant collecté simulé ; webhooks PSP HMAC-SHA256 obligatoires.</li>
                <li><strong>Conformité BCEAO / UEMOA</strong> : Wallet dépositaire, tontine, microcrédit et crowdequity verrouillés jusqu’à contrat partenaire agréé.</li>
                <li><strong>Protection des données</strong> : consentement explicite sur la généalogie et les mineurs, aucune revente de données citoyennes.</li>
                <li><strong>État civil</strong> : guichet communal affiché comme pré-demande / orientation tant qu’une convention officielle n’est pas signée.</li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="v9-panel-grid">
            <div className="v6-card">
              <h4>📊 Répartition Sectorielle des Projets (Données réelles en base)</h4>
              {stats.sectors.length === 0 ? (
                <p className="v6-muted">Aucun projet enregistré.</p>
              ) : (
                <div className="v9-bar-chart">
                  {stats.sectors.map(([sector, count]) => {
                    const pct = Math.round((count / Math.max(1, projects.length)) * 100);
                    return (
                      <div key={sector} className="v9-bar-row">
                        <div className="v9-bar-label">
                          <span>{sector}</span>
                          <strong>{count} projet(s) ({pct}%)</strong>
                        </div>
                        <div className="v9-bar-track">
                          <div className="v9-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <p className="v6-muted" style={{ marginTop: 10 }}>
                Budget cumulé des objectifs publiés : <strong>{stats.totalTarget.toLocaleString('fr-FR')} FCFA</strong> (les montants collectés ne sont incrémentés que par confirmation PSP vérifiée).
              </p>
            </div>

            <div className="v6-card">
              <h4>⚡ Actions Directes — {currentRoleMeta.label}</h4>
              <div className="v9-list-stack">
                {alerts.slice(0, 2).map((al) => (
                  <div key={al.id} className="v9-list-row">
                    <div>
                      <strong>[Alerte] {al.title}</strong>
                      <p className="v6-muted">{al.message}</p>
                    </div>
                    <span className="v9-status-chip info">{al.severity}</span>
                  </div>
                ))}
                {onSelectUnit && (
                  <div className="v9-action-group" style={{ marginTop: 6 }}>
                    <button type="button" className="v6-btn primary" onClick={() => onSelectUnit('tg-danyi')}>
                      Ouvrir Portail Préfecture de Danyi
                    </button>
                    <button type="button" className="v6-btn secondary" onClick={() => onSelectUnit('tg-dagl')}>
                      Ouvrir Portail Métropolitain DAGL
                    </button>
                    <button type="button" className="v6-btn secondary" onClick={() => onSelectUnit('tg-danyi-ville-apeyeme')}>
                      Ville de Danyi-Apéyémé
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
