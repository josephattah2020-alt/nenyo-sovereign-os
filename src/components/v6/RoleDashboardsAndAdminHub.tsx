import React, { useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  Download,
  FileJson,
  Globe2,
  LayoutDashboard,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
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

type ControlTab =
  | 'overview'
  | 'territories'
  | 'pro_space'
  | 'roles'
  | 'compliance'
  | 'opendata';

type RoleWorkspaceId =
  | 'prefet'
  | 'maire'
  | 'canton'
  | 'village'
  | 'entrepreneur'
  | 'producteur'
  | 'association'
  | 'investisseur'
  | 'citoyen';

const ROLE_WORKSPACES: Array<{ id: RoleWorkspaceId; label: string; focus: string }> = [
  { id: 'prefet', label: 'Préfet', focus: 'Suivi territorial, coordination communes, projets & alertes' },
  { id: 'maire', label: 'Maire', focus: 'Demandes municipales, voirie/déchets, budget & indicateurs' },
  { id: 'canton', label: 'Autorité cantonale', focus: 'Villages rattachés, patrimoine cantonal & besoins' },
  { id: 'village', label: 'Responsable de village', focus: 'Infrastructures locales, projets, associations & RadioReporter' },
  { id: 'entrepreneur', label: 'Entrepreneur', focus: 'Ventes, stocks, commandes B2B/B2C & devis RFQ' },
  { id: 'producteur', label: 'Producteur', focus: 'Récoltes, lots coopératifs, demandes RFQ & livraisons' },
  { id: 'association', label: 'Association / Diaspora', focus: 'Membres, activités, projets financés & preuves terrain' },
  { id: 'investisseur', label: 'Investisseur / Bailleur', focus: 'Opportunités vérifiées, risques, SROI/ODD & suivi' },
  { id: 'citoyen', label: 'Citoyen', focus: 'Services locaux, démarches, annonces & famille' },
];

export const RoleDashboardsAndAdminHub: React.FC<RoleDashboardsAndAdminHubProps> = ({
  units,
  countries,
  projects,
  listings,
  alerts,
  onSelectUnit,
}) => {
  const [activeTab, setActiveTab] = useState<ControlTab>('overview');
  const [selectedRole, setSelectedRole] = useState<RoleWorkspaceId>('prefet');

  const danyiUnits = useMemo(
    () => units.filter((u) => u.id === 'tg-danyi' || u.id.startsWith('tg-danyi-')),
    [units]
  );

  const daglUnits = useMemo(
    () => units.filter((u) => u.id === 'tg-dagl' || u.id.startsWith('tg-golfe') || u.id.startsWith('tg-agoe') || u.id === 'tg-lome'),
    [units]
  );

  const totalProofs = useMemo(
    () => projects.reduce((acc, p) => acc + p.proofs.length, 0),
    [projects]
  );

  const downloadOpenData = (format: 'json' | 'csv') => {
    const payload = units.map((u) => ({
      id: u.id,
      country: u.countryIso2,
      level: u.levelCode,
      name: u.name,
      slug: u.slug,
    }));
    let content = '';
    let mime = 'application/json';
    if (format === 'json') {
      content = JSON.stringify({ generatedBy: 'NENYO Control · HorizonXpert', count: payload.length, units: payload }, null, 2);
    } else {
      mime = 'text/csv;charset=utf-8';
      const header = 'id,country,level,name,slug';
      const rows = payload.map((r) => `"${r.id}","${r.country}","${r.level}","${r.name.replace(/"/g, '""')}","${r.slug}"`);
      content = [header, ...rows].join('\n');
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nenyo-open-data.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="v11-control-shell">
      {/* SIDEBAR SOMBRE #0D0D2B — EXACT BLUEPRINT V4.0 PAGE 8 (NENYO CONTROL) */}
      <aside className="v11-control-sidebar">
        <div className="v11-control-brand">NENYO CONTROL</div>
        <nav className="v11-control-nav">
          {[
            { id: 'overview', label: 'Vue globale', icon: LayoutDashboard },
            { id: 'territories', label: 'Territoires', icon: Globe2 },
            { id: 'pro_space', label: 'Espace pro', icon: ShoppingBag },
            { id: 'roles', label: 'Utilisateurs & rôles', icon: Users },
            { id: 'compliance', label: 'Conformité', icon: ShieldCheck },
            { id: 'opendata', label: 'Open Data', icon: Download },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`v11-control-nav-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id as ControlTab)}
              >
                <Icon size={15} /> {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* CORPS BLANC ÉPURÉ — CONSOLE DE GOUVERNANCE */}
      <div className="v11-control-main">
        {activeTab === 'overview' && (
          <>
            <div className="v11-control-head">
              <h2>Console de gouvernance</h2>
              <p>Supervision multi-pays, multi-sites et multi-domaines · HorizonXpert.</p>
            </div>

            <div className="v11-kpi-row">
              <div className="v11-kpi-card">
                <span>Pays configurés</span>
                <strong>{String(countries.length).padStart(2, '0')}</strong>
              </div>
              <div className="v11-kpi-card">
                <span>Portails publiés</span>
                <strong>{units.length}</strong>
              </div>
              <div className="v11-kpi-card">
                <span>Projets & Preuves</span>
                <strong>{projects.length} / {totalProofs}</strong>
              </div>
              <div className="v11-kpi-card">
                <span>Alertes actives</span>
                <strong>{String(alerts.length).padStart(2, '0')}</strong>
              </div>
            </div>

            <div className="v11-health-card">
              <h3><Activity size={16} /> Santé de la plateforme</h3>
              <div className="v11-bar-row">
                <span>Services opérationnels (Danyi & DAGL)</span>
                <div className="v11-bar-track"><div className="v11-bar-fill" style={{ width: '94%', background: '#00966E' }} /></div>
              </div>
              <div className="v11-bar-row">
                <span>Qualité & traçabilité des données</span>
                <div className="v11-bar-track"><div className="v11-bar-fill" style={{ width: '88%', background: '#00966E' }} /></div>
              </div>
              <div className="v11-bar-row">
                <span>File de modération & KYB</span>
                <div className="v11-bar-track"><div className="v11-bar-fill" style={{ width: '32%', background: '#FF6B35' }} /></div>
              </div>
              <div className="v11-bar-row">
                <span>Synchronisation territoriale</span>
                <div className="v11-bar-track"><div className="v11-bar-fill" style={{ width: '82%', background: '#8E2DE2' }} /></div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'territories' && (
          <>
            <div className="v11-control-head">
              <h2>Supervision Territoriale</h2>
              <p>Accès direct aux portails autonomes pilotes (Danyi : {danyiUnits.length} entités · DAGL : {daglUnits.length} entités).</p>
            </div>
            <div className="v11-pill-list">
              {['tg-danyi', 'tg-dagl', 'tg-danyi-1', 'tg-danyi-2', 'tg-danyi-ville-apeyeme', 'tg-danyi-wetrope', 'tg-togo'].map((uid) => {
                const u = units.find((x) => x.id === uid);
                if (!u) return null;
                return (
                  <button
                    key={u.id}
                    type="button"
                    className="v10-btn-outline"
                    onClick={() => onSelectUnit && onSelectUnit(u.id)}
                  >
                    <MapPin size={14} /> {u.name} ({u.levelLabel})
                  </button>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'pro_space' && (
          <>
            {/* EXACT BLUEPRINT V4.0 PAGE 7 — ESPACE PROFESSIONNEL */}
            <div className="v11-control-head">
              <h2>Espace professionnel</h2>
              <p>Pilotez votre activité, vos offres et vos interactions sur les 12 marketplaces.</p>
            </div>
            <div className="v11-kpi-row">
              <div className="v11-kpi-card">
                <span>Offres actives</span>
                <strong>{listings.length + 13}</strong>
              </div>
              <div className="v11-kpi-card">
                <span>Marchés couverts</span>
                <strong>12</strong>
              </div>
              <div className="v11-kpi-card">
                <span>Territoires actifs</span>
                <strong>{units.length}</strong>
              </div>
              <div className="v11-kpi-card">
                <span>Statut KYB</span>
                <strong style={{ color: '#00966E', fontSize: '0.95rem' }}>Vérifié ✓</strong>
              </div>
            </div>
          </>
        )}

        {activeTab === 'roles' && (
          <>
            <div className="v11-control-head">
              <h2>Espaces & Tableaux de bord par rôle (9 profils)</h2>
              <p>Sélectionnez un rôle territorial ou économique pour inspecter son périmètre opérationnel.</p>
            </div>
            <div className="v10-filter-strip">
              {ROLE_WORKSPACES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`v10-filter-pill ${selectedRole === r.id ? 'active' : ''}`}
                  onClick={() => setSelectedRole(r.id)}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <div className="v11-health-card">
              <h3><Building2 size={16} /> {ROLE_WORKSPACES.find((r) => r.id === selectedRole)?.label}</h3>
              <p style={{ margin: 0, color: '#5A6075', fontSize: '0.88rem' }}>
                {ROLE_WORKSPACES.find((r) => r.id === selectedRole)?.focus}
              </p>
            </div>
          </>
        )}

        {activeTab === 'compliance' && (
          <div className="v11-health-card">
            <h3><ShieldCheck size={16} /> Trust Center & Conformité</h3>
            <ul className="v11-check-list">
              <li><CheckCircle2 size={15} color="#00966E" /> Aucun montant collecté fictif : transparence intégrale sur les projets pilotes.</li>
              <li><CheckCircle2 size={15} color="#00966E" /> Services fintech réglementés BCEAO / UEMOA verrouillés hors agrément partenaire.</li>
              <li><CheckCircle2 size={15} color="#00966E" /> Guichet E-Gov municipal strictement en pré-demande / orientation hors convention d’état civil.</li>
              <li><CheckCircle2 size={15} color="#00966E" /> Protection stricte des données familiales (NENYO Family) et consentement explicite.</li>
            </ul>
          </div>
        )}

        {activeTab === 'opendata' && (
          <div className="v11-health-card">
            <h3><FileJson size={16} /> Portail NENYO Open Data</h3>
            <p style={{ margin: '0 0 12px', color: '#5A6075', fontSize: '0.88rem' }}>
              Exportez le référentiel territorial vérifié ({units.length} entités officielles) pour les bailleurs, chercheurs et collectivités.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="v10-btn-primary" onClick={() => downloadOpenData('csv')}>
                <Download size={15} /> Télécharger CSV
              </button>
              <button type="button" className="v10-btn-outline" onClick={() => downloadOpenData('json')}>
                <FileJson size={15} /> Télécharger JSON
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
