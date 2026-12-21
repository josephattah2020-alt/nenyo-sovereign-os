import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Building2,
  Compass,
  FolderKanban,
  Globe2,
  Layers,
  MapPin,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { AppLang, getLangCopy } from '../../services/i18n';
import { AdministrativeUnit, AppSection, EconomyListing, ProjectRecord } from '../../types/nenyo';
import { PremiumModulesRail } from './PremiumModulesRail';

interface Props {
  lang: AppLang;
  units: AdministrativeUnit[];
  activeUnit: AdministrativeUnit;
  liteMode: boolean;
  searchQuery: string;
  projects: ProjectRecord[];
  listings: EconomyListing[];
  onSearchChange: (q: string) => void;
  onNavigate: (section: AppSection, subTab?: string) => void;
  onSelectUnit: (unitId: string) => void;
  onOpenTerritoryPicker: () => void;
}

type HubScope = 'danyi' | 'dagl' | 'togo' | 'africa';
type DanyiLevelFilter = 'all' | 'prefecture' | 'commune' | 'city' | 'canton' | 'village';

export const HomePortalView: React.FC<Props> = ({
  lang,
  units,
  activeUnit,
  searchQuery,
  projects,
  listings,
  onSearchChange,
  onNavigate,
  onSelectUnit,
  onOpenTerritoryPicker,
}) => {
  const copy = getLangCopy(lang);
  const [hubScope, setHubScope] = useState<HubScope>('danyi');
  const [danyiFilter, setDanyiFilter] = useState<DanyiLevelFilter>('all');
  const [showAllVillages, setShowAllVillages] = useState(false);

  const openAutonomousPortal = (unitId: string) => {
    onSelectUnit(unitId);
    onNavigate('territories');
  };

  // Recherche instantanée sur tous les portails autonomes
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return units
      .filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.levelLabel.toLowerCase().includes(q) ||
          u.slug.toLowerCase().includes(q) ||
          (u.chefLieu && u.chefLieu.toLowerCase().includes(q))
      )
      .slice(0, 12);
  }, [units, searchQuery]);

  // Groupes hiérarchiques réels
  const danyiUnits = useMemo(() => {
    const all = units.filter((u) => u.id === 'tg-danyi' || u.id.startsWith('tg-danyi-'));
    return {
      prefecture: all.filter((u) => u.levelCode === 'prefecture'),
      communes: all.filter((u) => u.levelCode === 'commune'),
      cities: all.filter((u) => u.levelCode === 'city'),
      cantons: all.filter((u) => u.levelCode === 'canton'),
      villages: all.filter((u) => u.levelCode === 'village'),
    };
  }, [units]);

  const daglUnits = useMemo(
    () =>
      units.filter(
        (u) =>
          u.id === 'tg-dagl' ||
          u.id === 'tg-lome' ||
          u.id.startsWith('tg-golfe') ||
          u.id.startsWith('tg-agoe')
      ),
    [units]
  );

  const togoUnits = useMemo(
    () =>
      units.filter(
        (u) =>
          u.id === 'tg' ||
          (u.countryIso2 === 'TG' && (u.levelCode === 'region' || u.levelCode === 'district' || u.id === 'tg-danyi'))
      ),
    [units]
  );

  const africaUnits = useMemo(
    () =>
      units.filter(
        (u) =>
          u.levelCode === 'continent' ||
          u.levelCode === 'subregion' ||
          u.levelCode === 'country'
      ),
    [units]
  );

  const renderPortalTile = (u: AdministrativeUnit) => (
    <button
      key={u.id}
      type="button"
      className="v13-portal-tile"
      onClick={() => openAutonomousPortal(u.id)}
    >
      <div className="v13-portal-tile-top">
        <span className="v13-portal-level">{u.levelLabel}</span>
        <ArrowRight size={14} className="v13-portal-arrow" />
      </div>
      <div className="v13-portal-name">{u.name}</div>
      <div className="v13-portal-url">/site/{u.slug}</div>
    </button>
  );

  const visibleVillages = showAllVillages ? danyiUnits.villages : danyiUnits.villages.slice(0, 12);

  return (
    <div className="v13-hub-root">
      {/* 1. BANDEAU DE COMMANDE INTERNATIONAL COMPACT (BLUEPRINT V4.0) */}
      <section className="v13-command-hero">
        <div className="v13-command-top">
          <span className="v13-os-badge">
            <Sparkles size={13} /> NENYO SOVEREIGN OS · ÉCOSYSTÈME FÉDÉRÉ
          </span>
          <button
            type="button"
            className="v13-tree-btn"
            onClick={onOpenTerritoryPicker}
          >
            <Layers size={14} /> Arbre complet ({units.length} vitrines)
          </button>
        </div>

        <h1 className="v13-command-title">{copy.heroTitle}</h1>
        <p className="v13-command-sub">
          Accédez directement à chaque vitrine autonome — du continent africain jusqu’aux préfectures, communes, cantons, villes et villages — chacune avec son propre espace d’administration.
        </p>

        {/* BARRE DE RECHERCHE UNIFIÉE */}
        <div className="v13-search-wrap">
          <Search size={17} className="v13-search-icon" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Aller à une vitrine (Danyi, Atigba, Wétropé, Apéyémé, DAGL, Togo, Afrique...)"
            className="v13-search-input"
          />
          {searchQuery && (
            <button
              type="button"
              className="v13-search-clear"
              onClick={() => onSearchChange('')}
            >
              ×
            </button>
          )}
        </div>

        {/* RÉSULTATS DE RECHERCHE INSTANTANÉS */}
        {searchResults.length > 0 && (
          <div className="v13-search-results">
            {searchResults.map((u) => (
              <button
                key={u.id}
                type="button"
                className="v13-search-hit"
                onClick={() => openAutonomousPortal(u.id)}
              >
                <div>
                  <strong>{u.name}</strong>
                  <span>{u.levelLabel} · /site/{u.slug}</span>
                </div>
                <span className="v13-hit-open">Ouvrir →</span>
              </button>
            ))}
          </div>
        )}

        {/* RACCOURCIS D'ACCÈS DIRECT PAR ÉCHELLE */}
        <div className="v13-quick-bar">
          <button type="button" className="v13-quick-pill primary" onClick={() => openAutonomousPortal('tg-danyi')}>
            <MapPin size={13} /> Préfecture de Danyi
          </button>
          <button type="button" className="v13-quick-pill" onClick={() => openAutonomousPortal('tg-dagl')}>
            <Building2 size={13} /> DAGL Grand Lomé
          </button>
          <button type="button" className="v13-quick-pill" onClick={() => openAutonomousPortal('tg')}>
            <Globe2 size={13} /> NENYO Togo
          </button>
          <button type="button" className="v13-quick-pill" onClick={() => openAutonomousPortal('africa')}>
            <Compass size={13} /> NENYO Continental
          </button>
        </div>
      </section>

      {/* 2. LANCEUR HIÉRARCHIQUE DES VITRINES AUTONOMES */}
      <section className="v13-directory-panel">
        <div className="v13-panel-head">
          <div>
            <span className="v13-kicker">RÉSEAU DE VITRINES AUTONOMES · LIENS DIRECTS</span>
            <h2 className="v13-panel-title">Ouvrir une vitrine territoriale</h2>
          </div>
          <span className="v13-active-pill">
            Portail actif : <strong>{activeUnit.name}</strong>
          </span>
        </div>

        {/* ONGLETS DE PORTÉE INTERNATIONALE -> LOCALE */}
        <div className="v13-scope-tabs" role="tablist">
          <button
            type="button"
            className={`v13-scope-tab ${hubScope === 'danyi' ? 'active' : ''}`}
            onClick={() => setHubScope('danyi')}
          >
            Préfecture de Danyi (Pilote)
          </button>
          <button
            type="button"
            className={`v13-scope-tab ${hubScope === 'dagl' ? 'active' : ''}`}
            onClick={() => setHubScope('dagl')}
          >
            DAGL · 13 Communes
          </button>
          <button
            type="button"
            className={`v13-scope-tab ${hubScope === 'togo' ? 'active' : ''}`}
            onClick={() => setHubScope('togo')}
          >
            Togo & 5 Régions
          </button>
          <button
            type="button"
            className={`v13-scope-tab ${hubScope === 'africa' ? 'active' : ''}`}
            onClick={() => setHubScope('africa')}
          >
            Afrique & Pays
          </button>
        </div>

        {/* CONTENU DANYI : HIÉRARCHIE CLAIRE PRÉFECTURE / COMMUNES / VILLES / CANTONS / VILLAGES */}
        {hubScope === 'danyi' && (
          <div className="v13-hierarchy-stack">
            <div className="v13-subfilter-row">
              {(
                [
                  { id: 'all', label: 'Tous les niveaux' },
                  { id: 'prefecture', label: `Préfecture (${danyiUnits.prefecture.length})` },
                  { id: 'commune', label: `Communes (${danyiUnits.communes.length})` },
                  { id: 'city', label: `Villes (${danyiUnits.cities.length})` },
                  { id: 'canton', label: `Cantons (${danyiUnits.cantons.length})` },
                  { id: 'village', label: `Villages (${danyiUnits.villages.length})` },
                ] as Array<{ id: DanyiLevelFilter; label: string }>
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`v13-subfilter-chip ${danyiFilter === f.id ? 'active' : ''}`}
                  onClick={() => setDanyiFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {(danyiFilter === 'all' || danyiFilter === 'prefecture' || danyiFilter === 'commune' || danyiFilter === 'city') && (
              <div className="v13-level-group">
                <div className="v13-level-heading">Préfecture, Communes & Villes <span className="ns-inline-swipe-badge">← Glisser →</span></div>
                <div className="v13-portal-grid">
                  {(danyiFilter === 'all' || danyiFilter === 'prefecture') && danyiUnits.prefecture.map(renderPortalTile)}
                  {(danyiFilter === 'all' || danyiFilter === 'commune') && danyiUnits.communes.map(renderPortalTile)}
                  {(danyiFilter === 'all' || danyiFilter === 'city') && danyiUnits.cities.map(renderPortalTile)}
                </div>
              </div>
            )}

            {(danyiFilter === 'all' || danyiFilter === 'canton') && danyiUnits.cantons.length > 0 && (
              <div className="v13-level-group">
                <div className="v13-level-heading">Cantons de Danyi ({danyiUnits.cantons.length}) <span className="ns-inline-swipe-badge">← Glisser →</span></div>
                <div className="v13-portal-grid">
                  {danyiUnits.cantons.map(renderPortalTile)}
                </div>
              </div>
            )}

            {(danyiFilter === 'all' || danyiFilter === 'village') && danyiUnits.villages.length > 0 && (
              <div className="v13-level-group">
                <div className="v13-level-heading-row">
                  <span className="v13-level-heading">Villages de Danyi ({danyiUnits.villages.length}) <span className="ns-inline-swipe-badge">← Glisser →</span></span>
                  {danyiUnits.villages.length > 12 && (
                    <button
                      type="button"
                      className="v13-text-toggle"
                      onClick={() => setShowAllVillages((v) => !v)}
                    >
                      {showAllVillages
                        ? 'Réduire la liste'
                        : `Afficher les ${danyiUnits.villages.length} villages →`}
                    </button>
                  )}
                </div>
                <div className="v13-portal-grid">
                  {visibleVillages.map(renderPortalTile)}
                </div>
              </div>
            )}
          </div>
        )}

        {hubScope === 'dagl' && (
          <div className="v13-portal-grid">
            {daglUnits.map(renderPortalTile)}
          </div>
        )}

        {hubScope === 'togo' && (
          <div className="v13-portal-grid">
            {togoUnits.map(renderPortalTile)}
          </div>
        )}

        {hubScope === 'africa' && (
          <div className="v13-portal-grid">
            {africaUnits.map(renderPortalTile)}
          </div>
        )}
      </section>

      <PremiumModulesRail onNavigate={onNavigate} territoryScope={activeUnit?.name || 'continent'} />

      {/* ARCHITECTURE GLOBALE : LES 8 PILIERS DE NENYO */}
      <section className="v15-pillars-panel">
        <div className="v15-pillars-head">
          <span className="v13-kicker">AFRICAN TERRITORIAL OPERATING SYSTEM · 8 PILIERS <span className="ns-inline-swipe-badge">← Glisser →</span></span>
          <span className="v15-pillars-note">Autonomie locale · Économie multi-modèles · Politiques publiques</span>
        </div>
        <div className="v15-pillars-bar">
          {[
            { num: '01', name: 'CORE', sub: 'Identité & Abonnements', sec: 'account' as AppSection },
            { num: '02', name: 'TERRITORIES', sub: 'Portails & CMS', sec: 'territories' as AppSection },
            { num: '03', name: 'MARKET', sub: 'B2C · C2C · B2B · B2G', sec: 'economy' as AppSection },
            { num: '04', name: 'DEVELOPMENT', sub: 'Projets & Global Funding', sec: 'projects' as AppSection },
            { num: '05', name: 'INTELLIGENCE', sub: 'Observatoire & IA', sec: 'governance' as AppSection },
            { num: '06', name: 'COMMUNITY', sub: 'Diaspora & Associations', sec: 'account' as AppSection },
            { num: '07', name: 'CONNECT', sub: 'API & Réplication Pays', sec: 'governance' as AppSection },
            { num: '08', name: 'GOVERNANCE', sub: 'Contrôle & Conformité', sec: 'account' as AppSection },
          ].map((p) => (
            <button
              key={p.num}
              type="button"
              className="v15-pillar-tile"
              onClick={() => onNavigate(p.sec)}
            >
              <span className="v15-pillar-num">{p.num}</span>
              <strong>NENYO {p.name}</strong>
              <span className="v15-pillar-sub">{p.sub}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. LANCEUR DES 4 PÔLES TRANSVERSAUX DE L'ÉCOSYSTÈME (COMPACT 2x2) */}
      <section className="v13-modules-grid">
        <button type="button" className="v13-module-card" onClick={() => onNavigate('economy')}>
          <span className="v13-module-icon purple"><ShoppingBag size={18} /></span>
          <div>
            <strong>12 Marketplaces</strong>
            <span>{listings.length} offres · Agri, B2B/RFQ, services, emploi & foncier</span>
          </div>
          <ArrowRight size={15} className="v13-module-arrow" />
        </button>

        <button type="button" className="v13-module-card" onClick={() => onNavigate('projects')}>
          <span className="v13-module-icon coral"><FolderKanban size={18} /></span>
          <div>
            <strong>Projets & Impact</strong>
            <span>{projects.length} chantiers pilotes tracés avec preuves terrain</span>
          </div>
          <ArrowRight size={15} className="v13-module-arrow" />
        </button>

        <button type="button" className="v13-module-card" onClick={() => onNavigate('governance')}>
          <span className="v13-module-icon green"><BarChart3 size={18} /></span>
          <div>
            <strong>Observatoire & Données</strong>
            <span>Indicateurs consolidés, transparence & exports ouverts</span>
          </div>
          <ArrowRight size={15} className="v13-module-arrow" />
        </button>

        <button type="button" className="v13-module-card" onClick={() => onNavigate('account')}>
          <span className="v13-module-icon dark"><ShieldCheck size={18} /></span>
          <div>
            <strong>NENYO Control & Compte</strong>
            <span>Gouvernance, rôles administratifs & espace professionnel</span>
          </div>
          <ArrowRight size={15} className="v13-module-arrow" />
        </button>
      </section>
    </div>
  );
};
