import React, { useMemo, useState } from 'react';
import {
  AdministrativeUnit,
  ProjectRecord,
  TerritorialAlertRecord,
  TerritorialMediaRecord,
} from '../../types/nenyo';
import { OFFICIAL_13_ROLES, OFFICIAL_22_MODULES } from '../../data/danyiAndDaglDirectory';

interface TerritorialBackOfficePanelProps {
  unit: AdministrativeUnit;
  parentUnit: AdministrativeUnit | null;
  childUnits: AdministrativeUnit[];
  scopedProjects: ProjectRecord[];
  scopedAlerts: TerritorialAlertRecord[];
  scopedMedia: TerritorialMediaRecord[];
  onPublishRadioReport?: (title: string, summary: string, format: 'article' | 'webradio' | 'webtv') => void;
  onSelectUnit?: (unitId: string) => void;
}

interface EgovRequest {
  id: string;
  type: 'Acte de naissance' | 'Acte de mariage' | 'Certificat de résidence' | 'Rendez-vous Mairie' | 'Signalement citoyen';
  citizenName: string;
  detail: string;
  status: 'En attente' | 'En cours' | 'Validé' | 'Escaladé';
  createdAt: string;
}

interface HeritageEntry {
  id: string;
  category: 'Chefferie' | 'Fête traditionnelle' | 'Site naturel / sacré' | 'Histoire orale' | 'Langue locale';
  title: string;
  description: string;
  recordedBy: string;
}

interface ValidationDecision {
  itemId: string;
  decision: 'Approuvé' | 'Révision demandée' | 'Escaladé au niveau supérieur';
  timestamp: string;
  level: string;
}

type BackOfficeSubTab = 'modules' | 'workflow' | 'egov' | 'level_apps' | 'roles';

export const TerritorialBackOfficePanel: React.FC<TerritorialBackOfficePanelProps> = ({
  unit,
  parentUnit,
  childUnits,
  scopedProjects,
  scopedAlerts,
  scopedMedia,
  onPublishRadioReport,
  onSelectUnit,
}) => {
  const [subTab, setSubTab] = useState<BackOfficeSubTab>('level_apps');

  // 22 configurable modules state per subsite
  const [enabledModules, setEnabledModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    OFFICIAL_22_MODULES.forEach((m) => {
      initial[m.id] = m.defaultEnabled;
    });
    return initial;
  });

  // Multi-level validation decisions
  const [decisions, setDecisions] = useState<Record<string, ValidationDecision>>({});

  // E-Gov local requests state
  const [egovRequests, setEgovRequests] = useState<EgovRequest[]>([
    {
      id: `egov-${unit.id}-1`,
      type: 'Acte de naissance',
      citizenName: 'Demande guichet citoyen #01',
      detail: `Copie intégrale / extrait d’acte rattaché à ${unit.name}`,
      status: 'En cours',
      createdAt: '2026-04-02',
    },
    {
      id: `egov-${unit.id}-2`,
      type: 'Signalement citoyen',
      citizenName: 'Veille infrastructure locale',
      detail: `Vérification piste rurale / point d’eau sur le périmètre ${unit.name}`,
      status: 'En attente',
      createdAt: '2026-04-03',
    },
  ]);
  const [newEgovType, setNewEgovType] = useState<EgovRequest['type']>('Acte de naissance');
  const [newEgovCitizen, setNewEgovCitizen] = useState('');
  const [newEgovDetail, setNewEgovDetail] = useState('');
  const [egovFeedback, setEgovFeedback] = useState<string | null>(null);

  // Canton heritage registry state
  const [heritageEntries, setHeritageEntries] = useState<HeritageEntry[]>([
    {
      id: `her-${unit.id}-1`,
      category: 'Fête traditionnelle',
      title: 'Dzogadze Zan — Fête historique & culturelle de Danyi',
      description: 'Célébration annuelle de l’unité, de l’héritage culturel et de la mobilisation de la diaspora du plateau de Danyi.',
      recordedBy: 'Registre Cantonal NENYO',
    },
    {
      id: `her-${unit.id}-2`,
      category: 'Site naturel / sacré',
      title: 'Patrimoine forestier, cascades & hauteurs du plateau (400–800 m)',
      description: `Inventaire géolocalisé des sites naturels, forêts communautaires et lieux de mémoire de ${unit.name}.`,
      recordedBy: 'Commission Patrimoine',
    },
  ]);
  const [newHeritageCat, setNewHeritageCat] = useState<HeritageEntry['category']>('Histoire orale');
  const [newHeritageTitle, setNewHeritageTitle] = useState('');
  const [newHeritageDesc, setNewHeritageDesc] = useState('');

  // Village RadioReporter quick dispatch state
  const [radioTitle, setRadioTitle] = useState('');
  const [radioBody, setRadioBody] = useState('');
  const [radioFormat, setRadioFormat] = useState<'article' | 'webradio' | 'webtv'>('webradio');
  const [radioSentMsg, setRadioSentMsg] = useState<string | null>(null);

  // DAGL Metropolitan Apps state
  const [daglActiveApp, setDaglActiveApp] = useState<'metropole360' | 'urbanisme360' | 'clean_lome' | 'mobility_lome' | 'infra_mgr' | 'project_mon' | 'eco_obs' | 'citizen_desk' | 'risk_climate'>('metropole360');
  const [daglEscalationNote, setDaglEscalationNote] = useState('');
  const [daglEscalations, setDaglEscalations] = useState<Array<{ id: string; app: string; note: string; status: string }>>([
    {
      id: 'dagl-esc-1',
      app: 'Clean Lomé',
      note: 'Coordination collecte intercommunale Golfe 5 ↔ Agoè-Nyivé 1',
      status: 'Pris en charge DAGL',
    },
  ]);

  const isDaglScope = useMemo(
    () =>
      unit.id === 'tg-dagl' ||
      unit.id === 'tg-golfe' ||
      unit.id === 'tg-agoe-nyive' ||
      unit.id === 'tg-ville-lome' ||
      unit.id.startsWith('tg-golfe-') ||
      unit.id.startsWith('tg-agoe-nyive-'),
    [unit.id]
  );

  const activeModuleCount = useMemo(
    () => Object.values(enabledModules).filter(Boolean).length,
    [enabledModules]
  );

  const authorityTitle = useMemo(() => {
    switch (unit.levelCode) {
      case 'district':
        return 'Gouvernorat & Cabinet Métropolitain (DAGL)';
      case 'prefecture':
        return 'Back-Office Préfectoral (Prefecture Admin)';
      case 'commune':
        return 'Back-Office Communal & Mairie (Commune Admin)';
      case 'canton':
        return 'Back-Office Cantonal & Chefferie (Canton Admin)';
      case 'city':
        return 'Gestion Urbaine & Pôle Marchand (Ville)';
      case 'village':
        return 'Poste Ambassadeur & CVD (Village Ambassador)';
      default:
        return `Administration Fédérée (${unit.levelLabel})`;
    }
  }, [unit.levelCode, unit.levelLabel]);

  const handleDecision = (itemId: string, decision: ValidationDecision['decision']) => {
    setDecisions((prev) => ({
      ...prev,
      [itemId]: {
        itemId,
        decision,
        timestamp: new Date().toLocaleString('fr-FR'),
        level: unit.name,
      },
    }));
  };

  const handleSubmitEgov = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEgovCitizen.trim() || !newEgovDetail.trim()) return;
    const item: EgovRequest = {
      id: `egov-${Date.now()}`,
      type: newEgovType,
      citizenName: newEgovCitizen.trim(),
      detail: newEgovDetail.trim(),
      status: 'En attente',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setEgovRequests((prev) => [item, ...prev]);
    setNewEgovCitizen('');
    setNewEgovDetail('');
    setEgovFeedback(`Dossier « ${item.type} » enregistré au guichet de ${unit.name}.`);
  };

  const handleUpdateEgovStatus = (id: string, status: EgovRequest['status']) => {
    setEgovRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const handleAddHeritage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHeritageTitle.trim() || !newHeritageDesc.trim()) return;
    setHeritageEntries((prev) => [
      {
        id: `her-${Date.now()}`,
        category: newHeritageCat,
        title: newHeritageTitle.trim(),
        description: newHeritageDesc.trim(),
        recordedBy: `Autorité / Ambassadeur · ${unit.name}`,
      },
      ...prev,
    ]);
    setNewHeritageTitle('');
    setNewHeritageDesc('');
  };

  const handleSendRadioReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!radioTitle.trim() || !radioBody.trim()) return;
    if (onPublishRadioReport) {
      onPublishRadioReport(radioTitle.trim(), radioBody.trim(), radioFormat);
    }
    setRadioSentMsg(`Dépêche RadioReporter « ${radioTitle.trim()} » publiée sur le flux de ${unit.name}.`);
    setRadioTitle('');
    setRadioBody('');
  };

  const handleDaglEscalation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!daglEscalationNote.trim()) return;
    const labels: Record<typeof daglActiveApp, string> = {
      metropole360: 'Métropole 360',
      urbanisme360: 'Urbanisme 360',
      clean_lome: 'Clean Lomé',
      mobility_lome: 'Mobility Lomé',
      infra_mgr: 'Infrastructure Manager',
      project_mon: 'Project Monitor',
      eco_obs: 'Economic Observatory',
      citizen_desk: 'Citizen Desk',
      risk_climate: 'Risk & Climate Monitor',
    };
    setDaglEscalations((prev) => [
      {
        id: `dagl-esc-${Date.now()}`,
        app: labels[daglActiveApp],
        note: daglEscalationNote.trim(),
        status: 'Escaladé vers DAGL',
      },
      ...prev,
    ]);
    setDaglEscalationNote('');
  };

  return (
    <div className="v9-backoffice-shell">
      <div className="v9-backoffice-header">
        <div>
          <span className="v9-pill-badge">PLATEFORME AUTONOME FÉDÉRÉE · {unit.levelLabel.toUpperCase()}</span>
          <h3>{authorityTitle} — {unit.name}</h3>
          <p className="v6-muted">
            Périmètre délégué : {childUnits.length} entité(s) rattachée(s) · {scopedProjects.length} projet(s) · {scopedAlerts.length} alerte(s) · {activeModuleCount}/22 modules actifs.
            {parentUnit ? ` Autorité de tutelle / escalade : ${parentUnit.name}.` : ''}
          </p>
        </div>
        <div className="v9-backoffice-kpis">
          <div className="v9-mini-kpi">
            <strong>{activeModuleCount}/22</strong>
            <span>Modules actifs</span>
          </div>
          <div className="v9-mini-kpi">
            <strong>13</strong>
            <span>Rôles RBAC</span>
          </div>
          <div className="v9-mini-kpi">
            <strong>PWA + USSD</strong>
            <span>Accès Offline</span>
          </div>
        </div>
      </div>

      <div className="v9-subtabs" role="tablist" aria-label="Sections du back-office territorial">
        <button
          type="button"
          className={`v9-subtab ${subTab === 'level_apps' ? 'active' : ''}`}
          onClick={() => setSubTab('level_apps')}
        >
          {isDaglScope
            ? '🏙️ Apps Métropolitaines DAGL'
            : unit.levelCode === 'canton'
            ? '🏛️ Patrimoine Cantonal'
            : unit.levelCode === 'village'
            ? '🎙️ Poste Ambassadeur & RadioReporter'
            : '⚡ Pilotage Territorial'}
        </button>
        <button
          type="button"
          className={`v9-subtab ${subTab === 'workflow' ? 'active' : ''}`}
          onClick={() => setSubTab('workflow')}
        >
          ✅ Validation Multi-Niveaux ({scopedProjects.length + scopedAlerts.length})
        </button>
        <button
          type="button"
          className={`v9-subtab ${subTab === 'egov' ? 'active' : ''}`}
          onClick={() => setSubTab('egov')}
        >
          🏛️ E-Gouvernement & Guichet ({egovRequests.length})
        </button>
        <button
          type="button"
          className={`v9-subtab ${subTab === 'modules' ? 'active' : ''}`}
          onClick={() => setSubTab('modules')}
        >
          🧩 22 Modules Configurables
        </button>
        <button
          type="button"
          className={`v9-subtab ${subTab === 'roles' ? 'active' : ''}`}
          onClick={() => setSubTab('roles')}
        >
          🛡️ 13 Rôles & Conformité
        </button>
      </div>

      {/* TAB 1: LEVEL-SPECIFIC APPS */}
      {subTab === 'level_apps' && (
        <div className="v9-panel-grid">
          {isDaglScope ? (
            <div className="v6-card v9-span-full">
              <div className="v9-card-head">
                <h4>Suite Métropolitaine du District Autonome du Grand Lomé (DAGL · 13 Communes)</h4>
                <span className="v9-status-chip ok">Personnalité morale & autonomie financière</span>
              </div>
              <div className="v9-app-pills">
                <button
                  type="button"
                  className={`v9-app-pill ${daglActiveApp === 'metropole360' ? 'active' : ''}`}
                  onClick={() => setDaglActiveApp('metropole360')}
                >
                  🌐 Métropole 360
                </button>
                <button
                  type="button"
                  className={`v9-app-pill ${daglActiveApp === 'clean_lome' ? 'active' : ''}`}
                  onClick={() => setDaglActiveApp('clean_lome')}
                >
                  ♻️ Clean Lomé (Déchets)
                </button>
                <button
                  type="button"
                  className={`v9-app-pill ${daglActiveApp === 'mobility_lome' ? 'active' : ''}`}
                  onClick={() => setDaglActiveApp('mobility_lome')}
                >
                  🚌 Mobility Lomé (Transport)
                </button>
                <button
                  type="button"
                  className={`v9-app-pill ${daglActiveApp === 'urbanisme360' ? 'active' : ''}`}
                  onClick={() => setDaglActiveApp('urbanisme360')}
                >
                  🏗️ Urbanisme 360
                </button>
                <button
                  type="button"
                  className={`v9-app-pill ${daglActiveApp === 'infra_mgr' ? 'active' : ''}`}
                  onClick={() => setDaglActiveApp('infra_mgr')}
                >
                  🛠️ Infrastructure Manager
                </button>
                <button
                  type="button"
                  className={`v9-app-pill ${daglActiveApp === 'project_mon' ? 'active' : ''}`}
                  onClick={() => setDaglActiveApp('project_mon')}
                >
                  📊 Project Monitor
                </button>
                <button
                  type="button"
                  className={`v9-app-pill ${daglActiveApp === 'eco_obs' ? 'active' : ''}`}
                  onClick={() => setDaglActiveApp('eco_obs')}
                >
                  💼 Economic Observatory
                </button>
                <button
                  type="button"
                  className={`v9-app-pill ${daglActiveApp === 'citizen_desk' ? 'active' : ''}`}
                  onClick={() => setDaglActiveApp('citizen_desk')}
                >
                  💬 Citizen Desk
                </button>
                <button
                  type="button"
                  className={`v9-app-pill ${daglActiveApp === 'risk_climate' ? 'active' : ''}`}
                  onClick={() => setDaglActiveApp('risk_climate')}
                >
                  🌧️ Risk & Climate Monitor
                </button>
              </div>
              <p className="v6-muted">
                {daglActiveApp === 'metropole360' &&
                  'Supervision consolidée des 13 communes (Golfe 1–7 et Agoè-Nyivé 1–6), coordination des états civils et tableaux de bord intercommunaux.'}
                {daglActiveApp === 'clean_lome' &&
                  'Signalement géolocalisé des dépôts sauvages, suivi des tournées de collecte et coordination de la salubrité métropolitaine.'}
                {daglActiveApp === 'mobility_lome' &&
                  'Fluidité des axes RN1 / RN2 / Contournement, corridors bus urbains, liaison Port de Lomé ↔ PIA Adétikopé et sécurité routière.'}
                {daglActiveApp === 'urbanisme360' &&
                  'Voirie structurante, assainissement pluvial, éclairage public et suivi des chantiers d’intérêt métropolitain.'}
                {daglActiveApp === 'infra_mgr' &&
                  'Inventaire géolocalisé, état et maintenance des équipements intercommunaux des 13 communes du Grand Lomé.'}
                {daglActiveApp === 'project_mon' &&
                  'Suivi consolidé des programmes intercommunaux, jalons financiers et preuves de réalisation.'}
                {daglActiveApp === 'eco_obs' &&
                  'Analyse de l’activité économique, zones commerciales, marchés, logistique Port/PIA et opportunités d’investissement.'}
                {daglActiveApp === 'citizen_desk' &&
                  'Guichet de participation, consultations métropolitaines, orientation citoyenne et suivi des réponses.'}
                {daglActiveApp === 'risk_climate' &&
                  'Cartographie des zones inondables, érosion côtière, incidents environnementaux et alertes climatiques.'}
              </p>
              <form className="v9-inline-form" onSubmit={handleDaglEscalation}>
                <input
                  type="text"
                  value={daglEscalationNote}
                  onChange={(e) => setDaglEscalationNote(e.target.value)}
                  placeholder="Créer une escalade intercommunale vers le DAGL (ex. curage caniveau, éclairage axe)..."
                />
                <button type="submit" className="v6-btn primary">
                  Escalader au DAGL
                </button>
              </form>
              <div className="v9-list-stack">
                {daglEscalations.map((esc) => (
                  <div key={esc.id} className="v9-list-row">
                    <div>
                      <strong>[{esc.app}]</strong> {esc.note}
                    </div>
                    <span className="v9-status-chip info">{esc.status}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : unit.levelCode === 'canton' ? (
            <div className="v6-card v9-span-full">
              <div className="v9-card-head">
                <h4>Registre Vivant du Patrimoine Cantonal — {unit.name}</h4>
                <span className="v9-status-chip ok">{childUnits.length} village(s) supervisé(s)</span>
              </div>
              <p className="v6-muted">
                Archive souveraine des chefferies traditionnelles, fêtes (Dzogadze Zan), sites sacrés, lignées généalogiques et langues locales (Ewé, Igo/Ahlon, Kabyè).
              </p>
              <form className="v9-grid-form" onSubmit={handleAddHeritage}>
                <select
                  value={newHeritageCat}
                  onChange={(e) => setNewHeritageCat(e.target.value as HeritageEntry['category'])}
                >
                  <option value="Chefferie">Chefferie</option>
                  <option value="Fête traditionnelle">Fête traditionnelle</option>
                  <option value="Site naturel / sacré">Site naturel / sacré</option>
                  <option value="Histoire orale">Histoire orale</option>
                  <option value="Langue locale">Langue locale</option>
                </select>
                <input
                  type="text"
                  value={newHeritageTitle}
                  onChange={(e) => setNewHeritageTitle(e.target.value)}
                  placeholder="Titre de l'entrée patrimoniale..."
                />
                <input
                  type="text"
                  value={newHeritageDesc}
                  onChange={(e) => setNewHeritageDesc(e.target.value)}
                  placeholder="Description vérifiée (source orale, lieu, date)..."
                />
                <button type="submit" className="v6-btn primary">
                  Enregistrer au registre
                </button>
              </form>
              <div className="v9-list-stack">
                {heritageEntries.map((h) => (
                  <div key={h.id} className="v9-list-row">
                    <div>
                      <span className="v9-status-chip info">{h.category}</span> <strong>{h.title}</strong>
                      <p className="v6-muted">{h.description} — <em>{h.recordedBy}</em></p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="v6-card">
                <div className="v9-card-head">
                  <h4>🎙️ RadioReporter & Dépêche Terrain ({unit.name})</h4>
                  <span className="v9-status-chip ok">{scopedMedia.length} média(s)</span>
                </div>
                <p className="v6-muted">
                  Publiez instantanément une dépêche locale (actualité villageoise, chantier, fête, alerte météo ou audio WebRadio) vers le sous-site et la diaspora.
                </p>
                <form className="v9-stack-form" onSubmit={handleSendRadioReport}>
                  <select
                    value={radioFormat}
                    onChange={(e) => setRadioFormat(e.target.value as 'article' | 'webradio' | 'webtv')}
                  >
                    <option value="webradio">Flux WebRadio / Audio terrain</option>
                    <option value="article">Article / Brève officielle</option>
                    <option value="webtv">Reportage WebTV / Vidéo</option>
                  </select>
                  <input
                    type="text"
                    value={radioTitle}
                    onChange={(e) => setRadioTitle(e.target.value)}
                    placeholder="Titre de la dépêche terrain..."
                  />
                  <textarea
                    rows={3}
                    value={radioBody}
                    onChange={(e) => setRadioBody(e.target.value)}
                    placeholder="Contenu vérifié depuis le terrain..."
                  />
                  <button type="submit" className="v6-btn primary">
                    Diffuser sur {unit.name}
                  </button>
                </form>
                {radioSentMsg && <p className="v9-feedback-ok">{radioSentMsg}</p>}
              </div>

              <div className="v6-card">
                <div className="v9-card-head">
                  <h4>🧭 Entités Rattachées & Navigation Rapide</h4>
                  <span className="v9-status-chip info">{childUnits.length} sous-site(s)</span>
                </div>
                {childUnits.length === 0 ? (
                  <p className="v6-muted">
                    Niveau terrain terminal ({unit.levelLabel}). Vous pouvez remonter vers{' '}
                    {parentUnit ? (
                      <button
                        type="button"
                        className="v9-link-btn"
                        onClick={() => onSelectUnit && onSelectUnit(parentUnit.id)}
                      >
                        {parentUnit.name}
                      </button>
                    ) : (
                      'le portail parent'
                    )}{' '}
                    ou gérer vos quartiers, projets et cagnottes locales.
                  </p>
                ) : (
                  <div className="v9-chip-grid">
                    {childUnits.slice(0, 24).map((child) => (
                      <button
                        key={child.id}
                        type="button"
                        className="v9-unit-chip"
                        onClick={() => onSelectUnit && onSelectUnit(child.id)}
                      >
                        <strong>{child.name}</strong>
                        <span>{child.levelLabel}</span>
                      </button>
                    ))}
                    {childUnits.length > 24 && (
                      <span className="v6-muted">+ {childUnits.length - 24} autre(s) entité(s) dans l’explorateur.</span>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: MULTI-LEVEL VALIDATION WORKFLOW */}
      {subTab === 'workflow' && (
        <div className="v6-card">
          <div className="v9-card-head">
            <h4>Circuit d’Approbation Multi-Niveaux (Village → Canton → Commune → Préfecture)</h4>
            <span className="v9-status-chip ok">Audit SHA-256 actif</span>
          </div>
          <p className="v6-muted">
            Chaque campagne de crowdfunding, preuve de dépense ou alerte terrain suit un circuit hiérarchique traçable sans dépendre d’une intervention manuelle centrale.
          </p>
          {scopedProjects.length === 0 && scopedAlerts.length === 0 ? (
            <p className="v6-muted">Aucun dossier en attente sur le périmètre immédiat de {unit.name}.</p>
          ) : (
            <div className="v9-list-stack">
              {scopedProjects.map((proj) => {
                const dec = decisions[proj.id];
                return (
                  <div key={proj.id} className="v9-list-row">
                    <div>
                      <strong>[Projet] {proj.title}</strong>
                      <p className="v6-muted">
                        Statut : {proj.stage} · Objectif : {proj.targetAmount.toLocaleString('fr-FR')} FCFA · Preuves : {proj.proofs.length}
                      </p>
                      {dec && (
                        <span className="v9-status-chip ok">
                          {dec.decision} par {dec.level} ({dec.timestamp})
                        </span>
                      )}
                    </div>
                    <div className="v9-action-group">
                      <button
                        type="button"
                        className="v6-btn primary"
                        onClick={() => handleDecision(proj.id, 'Approuvé')}
                      >
                        Approuver
                      </button>
                      <button
                        type="button"
                        className="v6-btn secondary"
                        onClick={() => handleDecision(proj.id, 'Révision demandée')}
                      >
                        Révision
                      </button>
                      {parentUnit && (
                        <button
                          type="button"
                          className="v6-btn secondary"
                          onClick={() => handleDecision(proj.id, 'Escaladé au niveau supérieur')}
                        >
                          Escalader → {parentUnit.name}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {scopedAlerts.map((al) => {
                const dec = decisions[al.id];
                return (
                  <div key={al.id} className="v9-list-row">
                    <div>
                      <strong>[Alerte] {al.title}</strong>
                      <p className="v6-muted">{al.message}</p>
                      {dec && (
                        <span className="v9-status-chip info">
                          {dec.decision} ({dec.timestamp})
                        </span>
                      )}
                    </div>
                    <div className="v9-action-group">
                      <button
                        type="button"
                        className="v6-btn primary"
                        onClick={() => handleDecision(al.id, 'Approuvé')}
                      >
                        Valider diffusion
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: E-GOVERNMENT & LOCAL COUNTER */}
      {subTab === 'egov' && (
        <div className="v9-panel-grid">
          <div className="v6-card">
            <h4>🏛️ Nouveau Dossier E-Gouvernement ({unit.name})</h4>
            <p className="v6-muted">
              Guichet de pré-demande, prise de rendez-vous, budget participatif et signalements citoyens géolocalisés. Mention légale : NENYO ne se substitue pas à un officier d’état civil et ne délivre d’actes officiels que dans le cadre d’une convention administrative habilitée.
            </p>
            <form className="v9-stack-form" onSubmit={handleSubmitEgov}>
              <select
                value={newEgovType}
                onChange={(e) => setNewEgovType(e.target.value as EgovRequest['type'])}
              >
                <option value="Acte de naissance">Acte de naissance</option>
                <option value="Acte de mariage">Acte de mariage</option>
                <option value="Certificat de résidence">Certificat de résidence</option>
                <option value="Rendez-vous Mairie">Rendez-vous Mairie / Préfecture</option>
                <option value="Signalement citoyen">Signalement citoyen géolocalisé</option>
              </select>
              <input
                type="text"
                value={newEgovCitizen}
                onChange={(e) => setNewEgovCitizen(e.target.value)}
                placeholder="Nom du demandeur ou référent local..."
              />
              <textarea
                rows={2}
                value={newEgovDetail}
                onChange={(e) => setNewEgovDetail(e.target.value)}
                placeholder="Précisions (quartier/village, motif, référence)..."
              />
              <button type="submit" className="v6-btn primary">
                Soumettre au guichet
              </button>
            </form>
            {egovFeedback && <p className="v9-feedback-ok">{egovFeedback}</p>}
          </div>

          <div className="v6-card">
            <h4>📋 File de Traitement du Guichet ({egovRequests.length})</h4>
            <div className="v9-list-stack">
              {egovRequests.map((req) => (
                <div key={req.id} className="v9-list-row">
                  <div>
                    <strong>{req.type}</strong> — {req.citizenName}
                    <p className="v6-muted">{req.detail} ({req.createdAt})</p>
                  </div>
                  <div className="v9-action-group">
                    <span className={`v9-status-chip ${req.status === 'Validé' ? 'ok' : 'info'}`}>{req.status}</span>
                    {req.status !== 'Validé' && (
                      <button
                        type="button"
                        className="v6-btn secondary"
                        onClick={() => handleUpdateEgovStatus(req.id, 'Validé')}
                      >
                        Marquer validé
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 22 CONFIGURABLE MODULES */}
      {subTab === 'modules' && (
        <div className="v6-card">
          <div className="v9-card-head">
            <h4>Catalogue des 22 Modules Configurables du Sous-Site</h4>
            <span className="v9-status-chip ok">{activeModuleCount} / 22 activés</span>
          </div>
          <p className="v6-muted">
            Chaque territoire active uniquement les modules adaptés à son mandat sans recompiler la plateforme. Les fonctions fintech dépositaires restent strictement verrouillées tant qu’un partenaire agréé BCEAO/UEMOA n’est pas contractualisé.
          </p>
          <div className="v9-modules-grid">
            {OFFICIAL_22_MODULES.map((mod) => {
              const isOn = !!enabledModules[mod.id];
              return (
                <div key={mod.id} className={`v9-module-card ${mod.regulatedFintech ? 'locked' : ''}`}>
                  <div className="v9-module-top">
                    <span className="v9-module-num">#{String(mod.number).padStart(2, '0')}</span>
                    <button
                      type="button"
                      disabled={mod.regulatedFintech}
                      className={`v9-toggle-btn ${isOn ? 'on' : 'off'}`}
                      onClick={() =>
                        setEnabledModules((prev) => ({
                          ...prev,
                          [mod.id]: !prev[mod.id],
                        }))
                      }
                    >
                      {mod.regulatedFintech ? '🔒 Agrément BCEAO requis' : isOn ? 'Activé' : 'Désactivé'}
                    </button>
                  </div>
                  <h5>{mod.name}</h5>
                  <p className="v6-muted">{mod.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: 13 ROLES & COMPLIANCE */}
      {subTab === 'roles' && (
        <div className="v6-card">
          <div className="v9-card-head">
            <h4>Matrice des 13 Rôles RBAC/ABAC & Conformité Souveraine</h4>
            <span className="v9-status-chip ok">13 rôles officiels</span>
          </div>
          <div className="v9-roles-grid">
            {OFFICIAL_13_ROLES.map((role) => (
              <div key={role.id} className="v9-role-card">
                <div className="v9-module-top">
                  <span className="v9-module-num">R{String(role.number).padStart(2, '0')}</span>
                  <span className="v9-status-chip info">{role.group}</span>
                </div>
                <h5>{role.title}</h5>
                <p className="v6-muted">Périmètre : {role.scope}</p>
                <ul className="v9-role-list">
                  {role.keyPowers.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
