import { SponsoredAdSlot } from './SponsoredAdSlot';
import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { PromoSpotlightStrip } from './PromoSpotlightStrip';
import { TerritorialLevelLayout } from './TerritorialLevelLayout';
import { DanyiHeritageGallery } from './DanyiHeritageGallery';
import { PublicationComments } from './PublicationComments';
import {
  Activity,
  BarChart3,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Database,
  Edit3,
  Eye,
  FileCheck2,
  FileText,
  Globe2,
  HeartHandshake,
  History,
  Image as ImageIcon,
  Layers,
  Lock,
  MapPin,
  Megaphone,
  Monitor,
  Plug,
  Plus,
  Radio,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Tablet,
  Trash2,
  Users,
  Workflow,
  X,
  Zap,
} from 'lucide-react';
import { AdministrativeUnit } from '../../types/nenyo';
import {
  buildDefaultShowcase,
  SHOWCASE_GALLERY_IMAGES,
  ShowcaseActorItem,
  ShowcaseEventItem,
  ShowcaseKpi,
  ShowcaseNewsItem,
  ShowcaseServiceItem,
  TerritorialShowcaseData,
  formatDepuisTerritory,
} from '../../data/territorialShowcaseEngine';
import { fetchFromSupabaseTable, persistToSupabaseTable } from '../../services/supabaseClient';
import { clearLocalCache, readLocalCache, writeLocalCache } from '../../services/dataRepository';
const NenyoMediaHub = lazy(() => import('./NenyoMediaHub').then((m) => ({ default: m.NenyoMediaHub })));

export type ContentIntegrityState = 'modele' | 'brouillon' | 'verifie' | 'demo';

export interface AdministrativeActRecord {
  id: string;
  reference: string;
  title: string;
  date: string;
  stage: 'Rédaction' | 'Contrôle' | 'Validé par autorité' | 'Publié & Archivé';
  contentState: ContentIntegrityState;
}

export interface PortalVersionSnapshot {
  versionId: string;
  savedAt: string;
  note: string;
  data: TerritorialShowcaseData;
}

interface ExtendedShowcaseConfig {
  productionMode: boolean;
  enabledSections: Record<string, boolean>;
  acts: AdministrativeActRecord[];
  automationRules: Array<{ id: string; label: string; enabled: boolean }>;
  delegatedRoles: Array<{ role: string; scope: string; permission: string }>;
}

interface TerritorialShowcaseCMSProps {
  unit: AdministrativeUnit;
  childrenCount: number;
  directChildren?: AdministrativeUnit[];
  onSelectUnit?: (unitId: string) => void;
  onOpenEconomy?: () => void;
  canEdit?: boolean;
}

type PublicPortalSection =
  | 'all'
  | 'decouvrir'
  | 'vivre'
  | 'economie'
  | 'investir'
  | 'projets'
  | 'gouvernance'
  | 'statistiques'
  | 'diaspora'
  | 'medias'
  | 'tourisme'
  | 'services';

type StudioToolTab =
  | 'page_builder'
  | 'content_studio'
  | 'data_studio'
  | 'workflow_studio'
  | 'module_manager'
  | 'templates'
  | 'automation'
  | 'access'
  | 'design_studio'
  | 'marketplace_studio'
  | 'integrations'
  | 'versions';

const STORAGE_PREFIX = 'nenyo_v16_cms_';
const CONFIG_PREFIX = 'nenyo_v16_cfg_';
const VERSIONS_PREFIX = 'nenyo_v16_ver_';

const ELEVEN_SECTIONS: Array<{ id: Exclude<PublicPortalSection, 'all'>; label: string }> = [
  { id: 'decouvrir', label: '1. Découvrir' },
  { id: 'vivre', label: '2. Vivre' },
  { id: 'economie', label: '3. Économie' },
  { id: 'investir', label: '4. Investir' },
  { id: 'projets', label: '5. Projets' },
  { id: 'gouvernance', label: '6. Gouvernance' },
  { id: 'statistiques', label: '7. Statistiques' },
  { id: 'diaspora', label: '8. Diaspora' },
  { id: 'medias', label: '9. Médias' },
  { id: 'tourisme', label: '10. Tourisme' },
  { id: 'services', label: '11. Services' },
];

function buildDefaultConfig(unit: AdministrativeUnit): ExtendedShowcaseConfig {
  const enabledSections: Record<string, boolean> = {};
  ELEVEN_SECTIONS.forEach((s) => {
    enabledSections[s.id] = true;
  });
  return {
    productionMode: true,
    enabledSections,
    acts: [
      {
        id: `act-${unit.id}-1`,
        reference: `MOD-${unit.countryIso2 || 'TG'}-001`,
        title: `Modèle de délibération / compte rendu de consultation publique — ${unit.name}`,
        date: 'Modèle NENYO',
        stage: 'Rédaction',
        contentState: 'modele',
      },
      {
        id: `act-${unit.id}-2`,
        reference: `MOD-${unit.countryIso2 || 'TG'}-002`,
        title: `Modèle de feuille de route des projets prioritaires — ${unit.name}`,
        date: 'Modèle NENYO',
        stage: 'Contrôle',
        contentState: 'modele',
      },
    ],
    automationRules: [
      { id: 'auto-1', label: 'Notifier les responsables lors d’un nouveau besoin citoyen soumis', enabled: true },
      { id: 'auto-2', label: 'Alerter la diaspora inscrite dès qu’un projet passe en étape 5 (Publication)', enabled: true },
      { id: 'auto-3', label: 'Archiver automatiquement les actes validés avec horodatage', enabled: true },
      { id: 'auto-4', label: 'Masquer tout contenu marqué « Démonstration » en mode Production publique', enabled: true },
    ],
    delegatedRoles: [
      { role: 'Administrateur Territorial', scope: unit.name, permission: 'Édition complète, modules & publication' },
      { role: 'Autorité / Validateur', scope: unit.name, permission: 'Validation des actes & projets (étape 4)' },
      { role: 'Éditeur Média & Données', scope: unit.name, permission: 'Articles, WebTV/Radio & indicateurs sourcés' },
      { role: 'Correspondant Diaspora', scope: unit.name, permission: 'Animation communauté & parrainages' },
    ],
  };
}

function loadShowcaseForUnit(unit: AdministrativeUnit, childrenCount: number): TerritorialShowcaseData {
  try {
    const parsed = readLocalCache<TerritorialShowcaseData>(`${STORAGE_PREFIX}${unit.id}`);
    if (parsed && parsed.unitId === unit.id) return parsed;
  } catch {
    // fallback
  }
  return buildDefaultShowcase(unit, childrenCount);
}

function loadConfigForUnit(unit: AdministrativeUnit): ExtendedShowcaseConfig {
  try {
    const parsed = readLocalCache<ExtendedShowcaseConfig>(`${CONFIG_PREFIX}${unit.id}`);
    if (parsed) return parsed;
  } catch {
    // fallback
  }
  return buildDefaultConfig(unit);
}

function loadVersionsForUnit(unitId: string): PortalVersionSnapshot[] {
  try {
    const parsed = readLocalCache<PortalVersionSnapshot[]>(`${VERSIONS_PREFIX}${unitId}`);
    if (parsed) return parsed;
  } catch {
    // fallback
  }
  return [];
}

export const TerritorialShowcaseCMS: React.FC<TerritorialShowcaseCMSProps> = ({
  unit,
  childrenCount,
  directChildren = [],
  onSelectUnit,
  onOpenEconomy,
  canEdit = false,
}) => {
  const [showcase, setShowcase] = useState<TerritorialShowcaseData>(() =>
    loadShowcaseForUnit(unit, childrenCount)
  );
  const [config, setConfig] = useState<ExtendedShowcaseConfig>(() => loadConfigForUnit(unit));
  const [versions, setVersions] = useState<PortalVersionSnapshot[]>(() => loadVersionsForUnit(unit.id));

  const [activeSection, setActiveSection] = useState<PublicPortalSection>('all');
  const [activePreview, setActivePreview] = useState<{
    kicker: string;
    title: string;
    meta: string;
    body: string;
    image: string;
    copyText?: string;
    ctaLabel?: string;
    onCta?: () => void;
  } | null>(null);
  const [copiedPreview, setCopiedPreview] = useState(false);

  const pickServiceImage = (title: string, idx: number): string => {
    const t = title.toLowerCase();
    if (t.includes('projet') || t.includes('chantier') || t.includes('intercommun')) return '/images/chantier-danyi-wetrope.jpg';
    if (t.includes('invest') || t.includes('diaspora') || t.includes('foncier')) return '/images/promo-equipment.jpg';
    if (t.includes('météo') || t.includes('meteo') || t.includes('route') || t.includes('alerte')) return '/images/danyi-hero-plateau.jpg';
    if (t.includes('agri') || t.includes('café') || t.includes('cacao')) return '/images/promo-agri.jpg';
    if (t.includes('touris') || t.includes('patrimoine')) return '/images/promo-tourism.jpg';
    const fallbacks = ['/images/danyi-marche.jpg', '/images/danyi-village.jpg', '/images/promo-agri.jpg'];
    return fallbacks[idx % fallbacks.length];
  };

  const sharePreview = async (title: string, text: string) => {
    const payload = `${title} — ${text}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try { await navigator.share({ title, text, url: window.location.href }); return; } catch { /* ignore */ }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try { await navigator.clipboard.writeText(`${payload} (${window.location.href})`); setCopiedPreview(true); setTimeout(() => setCopiedPreview(false), 2000); } catch { /* ignore */ }
    }
  };
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<StudioToolTab>('page_builder');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [primaryTheme, setPrimaryTheme] = useState('#5B2D8E');
  const [accentTheme, setAccentTheme] = useState('#FF6B35');
  const [enabledMarkets, setEnabledMarkets] = useState<string[]>(['NENYO Trade', 'NENYO Agro', 'NENYO Industry', 'NENYO Services', 'NENYO Logistics', 'NENYO Property', 'NENYO Talent', 'NENYO Tourism', 'NENYO Business', 'NENYO Academy', 'NENYO Rent', 'NENYO Events']);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Draft forms
  const [newKpi, setNewKpi] = useState({ label: '', value: '', note: '' });
  const [newNews, setNewNews] = useState({ category: 'Enquête / Dossier', title: '', date: 'Décembre 2026', summary: '' });
  const [newService, setNewService] = useState({ title: '', schedule: 'Lun–Ven · 08h–16h', channel: 'Guichet & En ligne', description: '' });
  const [newActor, setNewActor] = useState({ type: 'Coopérative', name: '', specialty: '', verified: true });
  const [newEvent, setNewEvent] = useState<{ date: string; title: string; location: string; kind: 'Événement' | 'Projet prioritaire' }>({
    date: 'T1 2027',
    title: '',
    location: unit.name,
    kind: 'Projet prioritaire',
  });
  const [newAct, setNewAct] = useState({ reference: '', title: '', stage: 'Rédaction' as AdministrativeActRecord['stage'] });

  useEffect(() => {
    void fetchFromSupabaseTable<Record<string, unknown>>('territorial_workspaces', `?unit_id=eq.${encodeURIComponent(unit.id)}&limit=1`).then((rows) => {
      if (rows && rows[0] && rows[0].showcase_payload) {
        const sp = rows[0].showcase_payload as TerritorialShowcaseData;
        if (sp && sp.unitId === unit.id) setShowcase(sp);
      }
    });
    setShowcase(loadShowcaseForUnit(unit, childrenCount));
    setConfig(loadConfigForUnit(unit));
    setVersions(loadVersionsForUnit(unit.id));
    setActiveSection('all');
    setStudioOpen(false);
    setPreviewDevice('desktop');
    setConfirmClearAll(false);
    setSaveNotice(null);
    setNewEvent((prev) => ({ ...prev, location: unit.name }));
  }, [unit, childrenCount]);

  const portalShareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/site/${unit.slug}`
      : `/site/${unit.slug}`;

  const notify = (msg: string) => {
    setSaveNotice(msg);
    setTimeout(() => setSaveNotice(null), 3000);
  };

  const persistShowcase = (nextData: TerritorialShowcaseData, toastText?: string, snapshotNote?: string) => {
    const stamped: TerritorialShowcaseData = {
      ...nextData,
      customized: true,
      updatedAt: new Date().toISOString(),
    };
    setShowcase(stamped);
    try {
      writeLocalCache(`${STORAGE_PREFIX}${unit.id}`, stamped);
      if (snapshotNote) {
        const snap: PortalVersionSnapshot = {
          versionId: `v-${Date.now()}`,
          savedAt: new Date().toLocaleString('fr-FR'),
          note: snapshotNote,
          data: stamped,
        };
        const nextVersions = [snap, ...versions].slice(0, 12);
        setVersions(nextVersions);
        writeLocalCache(`${VERSIONS_PREFIX}${unit.id}`, nextVersions);
      }
    } catch {
      // ignore
    }
    void persistToSupabaseTable('territorial_workspaces', {
      unit_id: unit.id,
      slug: unit.slug,
      level_code: unit.levelCode,
      showcase_payload: stamped,
      updated_at: stamped.updatedAt,
    });
    if (toastText) notify(toastText);
  };

  const persistConfig = (nextCfg: ExtendedShowcaseConfig, toastText?: string) => {
    setConfig(nextCfg);
    try {
      writeLocalCache(`${CONFIG_PREFIX}${unit.id}`, nextCfg);
    } catch {
      // ignore
    }
    if (toastText) notify(toastText);
  };

  const handleCopyUrl = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(portalShareUrl).catch(() => {});
    }
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleRestorePremium = () => {
    try {
      clearLocalCache(`${STORAGE_PREFIX}${unit.id}`);
    } catch {
      // ignore
    }
    const fresh = buildDefaultShowcase(unit, childrenCount);
    setShowcase(fresh);
    setConfirmClearAll(false);
    notify('Modèle préconfiguré restauré depuis l’héritage central NENYO.');
  };

  const handleClearAllContent = () => {
    const emptyShowcase: TerritorialShowcaseData = {
      unitId: unit.id,
      levelLabel: unit.levelLabel,
      heroTitle: unit.name,
      slogan: '',
      coverImage: showcase.coverImage,
      authorityTitle: '',
      authorityMessage: '',
      editorialOverview: '',
      kpis: [],
      news: [],
      services: [],
      actors: [],
      agendaAndProjects: [],
      customized: true,
      updatedAt: new Date().toISOString(),
    };
    persistShowcase(emptyShowcase, 'Tout le contenu du portail a été vidé.', 'Réinitialisation page blanche');
    setConfirmClearAll(false);
  };

  const handleDownloadOpenData = () => {
    const payload = {
      platform: 'NENYO African Territorial Operating System',
      territory: { id: unit.id, name: unit.name, level: unit.levelLabel, slug: `/site/${unit.slug}` },
      inheritance: 'Central NENYO → Territoire Parent → Surcharge Locale',
      contentIntegrity: 'Modèle / Vérifié / Démo (masqué en production)',
      childrenCount,
      kpis: showcase.kpis,
      news: showcase.news,
      services: showcase.services,
      actors: showcase.actors,
      agendaAndProjects: showcase.agendaAndProjects,
      administrativeActs: config.acts,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nenyo-opendata-${unit.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- CRUD Handlers ---
  const handleAddKpi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKpi.label.trim() || !newKpi.value.trim()) return;
    const item: ShowcaseKpi = {
      id: `kpi-${Date.now()}`,
      label: newKpi.label.trim(),
      value: newKpi.value.trim(),
      note: newKpi.note.trim() || 'Donnée vérifiée / source locale',
    };
    persistShowcase({ ...showcase, kpis: [...showcase.kpis, item] }, 'Indicateur ajouté.', `Ajout KPI : ${item.label}`);
    setNewKpi({ label: '', value: '', note: '' });
  };

  const handleAddNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNews.title.trim()) return;
    const item: ShowcaseNewsItem = {
      id: `news-${Date.now()}`,
      category: newNews.category.trim() || 'Dossier',
      title: newNews.title.trim(),
      date: newNews.date.trim() || 'Aujourd’hui',
      summary: newNews.summary.trim() || 'Publication éditoriale du portail territorial.',
    };
    persistShowcase({ ...showcase, news: [item, ...showcase.news] }, 'Article publié.', `Publication : ${item.title}`);
    setNewNews({ category: 'Enquête / Dossier', title: '', date: 'Décembre 2026', summary: '' });
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newService.title.trim()) return;
    const item: ShowcaseServiceItem = {
      id: `srv-${Date.now()}`,
      title: newService.title.trim(),
      schedule: newService.schedule.trim() || 'Sur rendez-vous',
      channel: newService.channel.trim() || 'Guichet & En ligne',
      description: newService.description.trim() || 'Démarche ou service numérique territorial.',
    };
    persistShowcase({ ...showcase, services: [...showcase.services, item] }, 'Service ajouté.', `Ajout service : ${item.title}`);
    setNewService({ title: '', schedule: 'Lun–Ven · 08h–16h', channel: 'Guichet & En ligne', description: '' });
  };

  const handleAddActor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActor.name.trim()) return;
    const item: ShowcaseActorItem = {
      id: `act-${Date.now()}`,
      type: newActor.type.trim() || 'Acteur local',
      name: newActor.name.trim(),
      specialty: newActor.specialty.trim() || 'Activité locale vérifiée',
      verified: newActor.verified,
    };
    persistShowcase({ ...showcase, actors: [...showcase.actors, item] }, 'Acteur ajouté.', `Ajout acteur : ${item.name}`);
    setNewActor({ type: 'Coopérative', name: '', specialty: '', verified: true });
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title.trim()) return;
    const item: ShowcaseEventItem = {
      id: `evt-${Date.now()}`,
      date: newEvent.date.trim() || 'À venir',
      title: newEvent.title.trim(),
      location: newEvent.location.trim() || unit.name,
      kind: newEvent.kind,
    };
    persistShowcase(
      { ...showcase, agendaAndProjects: [...showcase.agendaAndProjects, item] },
      'Ajouté à l’agenda & projets.',
      `Ajout agenda : ${item.title}`
    );
    setNewEvent({ date: 'T1 2027', title: '', location: unit.name, kind: 'Projet prioritaire' });
  };

  const handleAddAct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAct.title.trim()) return;
    const rec: AdministrativeActRecord = {
      id: `act-${Date.now()}`,
      reference: newAct.reference.trim() || `ACT-${Date.now().toString().slice(-4)}`,
      title: newAct.title.trim(),
      date: new Date().toLocaleDateString('fr-FR'),
      stage: newAct.stage,
      contentState: 'verifie',
    };
    persistConfig({ ...config, acts: [rec, ...config.acts] }, 'Acte enregistré dans le circuit de gouvernance.');
    setNewAct({ reference: '', title: '', stage: 'Rédaction' });
  };

  const handleAdvanceActStage = (id: string) => {
    const order: AdministrativeActRecord['stage'][] = [
      'Rédaction',
      'Contrôle',
      'Validé par autorité',
      'Publié & Archivé',
    ];
    const nextActs = config.acts.map((a) => {
      if (a.id !== id) return a;
      const idx = order.indexOf(a.stage);
      const nextStage = order[Math.min(idx + 1, order.length - 1)];
      return { ...a, stage: nextStage };
    });
    persistConfig({ ...config, acts: nextActs }, 'Étape du circuit d’acte avancée.');
  };

  const visibleSections = useMemo(
    () => ELEVEN_SECTIONS.filter((s) => config.enabledSections[s.id] !== false),
    [config.enabledSections]
  );

  const isVisible = (secId: Exclude<PublicPortalSection, 'all'>) =>
    config.enabledSections[secId] !== false && (activeSection === 'all' || activeSection === secId);

  const previewMaxWidth =
    previewDevice === 'mobile' ? 390 : previewDevice === 'tablet' ? 768 : undefined;

  return (
    <section className="v12-showcase-root" aria-label={`Portail territorial ${unit.name}`}>
      {/* HERO COMPACT AU-DESSUS DE LA LIGNE DE FLOTTAISON */}
      <div className="v12-hero-card">
        <img
          src={showcase.coverImage || '/images/danyi-hero-plateau.jpg'}
          alt={showcase.heroTitle}
          className="v12-hero-bg"
        />
        <div className="v12-hero-scrim" />

        <div className="v12-hero-content">
          <div className="v12-hero-top-row">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span className="v12-level-pill">
                <Compass size={13} /> {showcase.levelLabel}
              </span>
              {canEdit && (
                <span className="v16-state-pill">
                  {config.productionMode ? 'Mode publié' : 'Prévisualisation'}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <button type="button" className="v12-hero-ghost-btn" onClick={handleCopyUrl}>
                {copiedUrl ? <Check size={14} /> : <Copy size={14} />}
                {copiedUrl ? 'Copié' : `/site/${unit.slug}`}
              </button>
              {canEdit && (
                <button
                  type="button"
                  className="v12-hero-admin-btn"
                  style={{ background: accentTheme }}
                  onClick={() => setStudioOpen((v) => !v)}
                >
                  {studioOpen ? <Eye size={14} /> : <Edit3 size={14} />}
                  {studioOpen ? 'Voir le portail public' : 'Gérer la vitrine'}
                </button>
              )}
            </div>
          </div>

          <div className="v12-hero-main">
            <h1 className="v12-hero-title">{showcase.heroTitle || unit.name}</h1>
            {showcase.slogan && <p className="v12-hero-slogan">{showcase.slogan}</p>}
            <div className="v12-hero-meta">
              {unit.chefLieu && (
                <span>
                  <MapPin size={13} /> Chef-lieu : <strong>{unit.chefLieu}</strong>
                </span>
              )}
              <span>
                <Layers size={13} /> {childrenCount} sous-territoire{childrenCount > 1 ? 's' : ''} relié{childrenCount > 1 ? 's' : ''}
              </span>
              {canEdit && (
                <span>
                  <ShieldCheck size={13} /> {showcase.customized ? 'Vitrine personnalisée' : 'Gabarit prêt à éditer'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <TerritorialLevelLayout unit={unit} childrenCount={childrenCount} canEdit={canEdit} />

      <PromoSpotlightStrip
        territoryName={unit.name}
        sectionTitle={`Vivre ${unit.name} : marché, opportunités & découvertes`}
      />

      {(unit.id.includes('danyi') || unit.id.includes('plateaux')) && (
        <DanyiHeritageGallery territoryName={unit.name} />
      )}

      {saveNotice && (
        <div className="v12-toast">
          <CheckCircle2 size={16} />
          <span>{saveNotice}</span>
        </div>
      )}

      {/* ===================================================================== */}
      {/* NENYO ECOSYSTEM STUDIO (11 OUTILS NO-CODE + PREVIEW + VERSIONS)       */}
      {/* ===================================================================== */}
      {studioOpen && (
        <div className="v12-admin-shell">
          <div className="v12-admin-header">
            <div>
              <div className="v12-admin-kicker">NENYO ECOSYSTEM STUDIO · HÉRITAGE : CENTRAL → PARENT → LOCAL</div>
              <h2 className="v12-admin-title">Administration complète — {unit.name}</h2>
              <p className="v12-admin-sub">
                Personnalisez les 11 rubriques, textes, indicateurs, actes administratifs, modules, automatisations et rôles sans modifier le code.
              </p>
            </div>

            <div className="v12-admin-global-actions">
              <div className="v16-device-switcher" role="group" aria-label="Prévisualisation écran">
                <button
                  type="button"
                  className={previewDevice === 'desktop' ? 'active' : ''}
                  onClick={() => setPreviewDevice('desktop')}
                  title="Vue Ordinateur"
                >
                  <Monitor size={14} />
                </button>
                <button
                  type="button"
                  className={previewDevice === 'tablet' ? 'active' : ''}
                  onClick={() => setPreviewDevice('tablet')}
                  title="Vue Tablette"
                >
                  <Tablet size={14} />
                </button>
                <button
                  type="button"
                  className={previewDevice === 'mobile' ? 'active' : ''}
                  onClick={() => setPreviewDevice('mobile')}
                  title="Vue Téléphone"
                >
                  <Smartphone size={14} />
                </button>
              </div>
              <button type="button" className="v12-btn-secondary" onClick={handleRestorePremium}>
                <RotateCcw size={14} /> Restaurer modèle
              </button>
              {!confirmClearAll ? (
                <button type="button" className="v12-btn-danger-outline" onClick={() => setConfirmClearAll(true)}>
                  <Trash2 size={14} /> Tout vider
                </button>
              ) : (
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="v12-btn-danger" onClick={handleClearAllContent}>
                    Confirmer
                  </button>
                  <button type="button" className="v12-btn-secondary" onClick={() => setConfirmClearAll(false)}>
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="v12-admin-tabs">
            {(
              [
                { id: 'page_builder', label: 'Page & Portal Builder', Icon: Layers },
                { id: 'content_studio', label: 'Content Studio', Icon: Megaphone },
                { id: 'data_studio', label: 'Data Studio', Icon: Database },
                { id: 'workflow_studio', label: 'Workflow Actes', Icon: Workflow },
                { id: 'module_manager', label: 'Module Manager', Icon: Settings },
                { id: 'templates', label: 'Template Library', Icon: Sparkles },
                { id: 'automation', label: 'Automation', Icon: Zap },
                { id: 'access', label: 'Access Control', Icon: Lock },
                { id: 'design_studio', label: 'Design Studio', Icon: Sparkles },
                { id: 'marketplace_studio', label: 'Marketplace Studio', Icon: Store },
                { id: 'integrations', label: 'Integration Hub', Icon: Plug },
                { id: 'versions', label: `Versions (${versions.length})`, Icon: History },
              ] as Array<{ id: StudioToolTab; label: string; Icon: React.ComponentType<{ size?: number | string }> }>
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={`v12-admin-tab ${studioTab === id ? 'active' : ''}`}
                onClick={() => setStudioTab(id)}
              >
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>

          <div className="v12-admin-body">
            {/* 1. PAGE & PORTAL BUILDER */}
            {studioTab === 'page_builder' && (
              <div className="v12-admin-grid">
                <label className="v12-field">
                  <span>Titre principal du portail</span>
                  <input
                    type="text"
                    value={showcase.heroTitle}
                    onChange={(e) => persistShowcase({ ...showcase, heroTitle: e.target.value })}
                  />
                </label>
                <label className="v12-field">
                  <span>Slogan / Positionnement</span>
                  <input
                    type="text"
                    value={showcase.slogan}
                    onChange={(e) => persistShowcase({ ...showcase, slogan: e.target.value })}
                  />
                </label>
                <label className="v12-field v12-field-full">
                  <span>Photo de couverture (Médiathèque ou URL)</span>
                  <div className="v12-gallery-strip">
                    {SHOWCASE_GALLERY_IMAGES.map((img) => (
                      <button
                        key={img.url}
                        type="button"
                        className={`v12-gallery-thumb ${showcase.coverImage === img.url ? 'selected' : ''}`}
                        onClick={() =>
                          persistShowcase({ ...showcase, coverImage: img.url }, 'Visuel mis à jour.', 'Changement photo de couverture')
                        }
                      >
                        <img src={img.url} alt={img.label} />
                        <span>{img.label}</span>
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <ImageIcon size={16} style={{ alignSelf: 'center', color: '#5B2D8E' }} />
                    <input
                      type="text"
                      value={showcase.coverImage}
                      onChange={(e) => persistShowcase({ ...showcase, coverImage: e.target.value })}
                    />
                  </div>
                </label>
                <label className="v12-field">
                  <span>Autorité / Institution représentée</span>
                  <input
                    type="text"
                    value={showcase.authorityTitle}
                    onChange={(e) => persistShowcase({ ...showcase, authorityTitle: e.target.value })}
                  />
                </label>
                <label className="v12-field v12-field-full">
                  <span>Éditorial / Mot de l’autorité</span>
                  <textarea
                    rows={2}
                    value={showcase.authorityMessage}
                    onChange={(e) => persistShowcase({ ...showcase, authorityMessage: e.target.value })}
                  />
                </label>
                <label className="v12-field v12-field-full">
                  <span>Présentation stratégique (Rubrique Découvrir)</span>
                  <textarea
                    rows={3}
                    value={showcase.editorialOverview}
                    onChange={(e) => persistShowcase({ ...showcase, editorialOverview: e.target.value })}
                  />
                </label>
                <div className="v12-field-full" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="v12-btn-primary"
                    onClick={() => persistShowcase(showcase, 'Version enregistrée & publiée.', 'Sauvegarde manuelle Page Builder')}
                  >
                    <Save size={14} /> Publier & créer un point de version
                  </button>
                </div>
              </div>
            )}

            {/* 2. CONTENT STUDIO (Médias, Services, Acteurs, Agenda) */}
            {studioTab === 'content_studio' && (
              <div className="v12-crud-stack">
                <form className="v12-add-form-vertical" onSubmit={handleAddNews}>
                  <strong>Publier un dossier / reportage / communiqué</strong>
                  <div className="v12-add-form-row">
                    <input
                      type="text"
                      placeholder="Catégorie (WebTV, WebRadio, Enquête, Communiqué)"
                      value={newNews.category}
                      onChange={(e) => setNewNews({ ...newNews, category: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Date"
                      value={newNews.date}
                      onChange={(e) => setNewNews({ ...newNews, date: e.target.value })}
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Titre de la publication *"
                    value={newNews.title}
                    onChange={(e) => setNewNews({ ...newNews, title: e.target.value })}
                    required
                  />
                  <textarea
                    rows={2}
                    placeholder="Résumé..."
                    value={newNews.summary}
                    onChange={(e) => setNewNews({ ...newNews, summary: e.target.value })}
                  />
                  <button type="submit" className="v12-btn-primary">
                    <Plus size={14} /> Publier dans Médias & Actualités
                  </button>
                </form>

                {showcase.news.map((n) => (
                  <div key={n.id} className="v12-edit-row">
                    <input
                      type="text"
                      value={n.category}
                      onChange={(e) =>
                        persistShowcase({
                          ...showcase,
                          news: showcase.news.map((x) => (x.id === n.id ? { ...x, category: e.target.value } : x)),
                        })
                      }
                    />
                    <input
                      type="text"
                      value={n.title}
                      onChange={(e) =>
                        persistShowcase({
                          ...showcase,
                          news: showcase.news.map((x) => (x.id === n.id ? { ...x, title: e.target.value } : x)),
                        })
                      }
                    />
                    <input
                      type="text"
                      value={n.summary}
                      onChange={(e) =>
                        persistShowcase({
                          ...showcase,
                          news: showcase.news.map((x) => (x.id === n.id ? { ...x, summary: e.target.value } : x)),
                        })
                      }
                    />
                    <button
                      type="button"
                      className="v12-icon-del"
                      onClick={() =>
                        persistShowcase({ ...showcase, news: showcase.news.filter((x) => x.id !== n.id) }, 'Publication supprimée.')
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}

                <form className="v12-add-form-vertical" onSubmit={handleAddService}>
                  <strong>Ajouter un service numérique ou guichet</strong>
                  <div className="v12-add-form-row">
                    <input
                      type="text"
                      placeholder="Nom du service *"
                      value={newService.title}
                      onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                      required
                    />
                    <input
                      type="text"
                      placeholder="Horaires"
                      value={newService.schedule}
                      onChange={(e) => setNewService({ ...newService, schedule: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="v12-btn-primary">
                    <Plus size={14} /> Ajouter un service
                  </button>
                </form>

                <form className="v12-add-form-vertical" onSubmit={handleAddActor}>
                  <strong>Ajouter un acteur économique, école, coopérative ou association</strong>
                  <div className="v12-add-form-row">
                    <input
                      type="text"
                      placeholder="Type (Coopérative, École, Santé, Entreprise)"
                      value={newActor.type}
                      onChange={(e) => setNewActor({ ...newActor, type: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Nom *"
                      value={newActor.name}
                      onChange={(e) => setNewActor({ ...newActor, name: e.target.value })}
                      required
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Activité / Spécialité"
                    value={newActor.specialty}
                    onChange={(e) => setNewActor({ ...newActor, specialty: e.target.value })}
                  />
                  <button type="submit" className="v12-btn-primary">
                    <Plus size={14} /> Ajouter à l’annuaire
                  </button>
                </form>

                <form className="v12-add-form-vertical" onSubmit={handleAddEvent}>
                  <strong>Ajouter un projet ou événement à l’agenda</strong>
                  <div className="v12-add-form-row">
                    <input
                      type="text"
                      placeholder="Date / Période"
                      value={newEvent.date}
                      onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Titre *"
                      value={newEvent.title}
                      onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                      required
                    />
                  </div>
                  <button type="submit" className="v12-btn-primary">
                    <Plus size={14} /> Ajouter à l’agenda
                  </button>
                </form>
              </div>
            )}

            {/* 3. DATA STUDIO */}
            {studioTab === 'data_studio' && (
              <div className="v12-crud-stack">
                <form className="v12-add-form" onSubmit={handleAddKpi}>
                  <input
                    type="text"
                    placeholder="Indicateur (ex : Forages actifs)"
                    value={newKpi.label}
                    onChange={(e) => setNewKpi({ ...newKpi, label: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Valeur vérifiée"
                    value={newKpi.value}
                    onChange={(e) => setNewKpi({ ...newKpi, value: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Source & Date (obligatoire)"
                    value={newKpi.note}
                    onChange={(e) => setNewKpi({ ...newKpi, note: e.target.value })}
                  />
                  <button type="submit" className="v12-btn-primary">
                    <Plus size={14} /> Ajouter KPI
                  </button>
                </form>

                {showcase.kpis.map((kpi) => (
                  <div key={kpi.id} className="v12-edit-row">
                    <input
                      type="text"
                      value={kpi.label}
                      onChange={(e) =>
                        persistShowcase({
                          ...showcase,
                          kpis: showcase.kpis.map((k) => (k.id === kpi.id ? { ...k, label: e.target.value } : k)),
                        })
                      }
                    />
                    <input
                      type="text"
                      value={kpi.value}
                      onChange={(e) =>
                        persistShowcase({
                          ...showcase,
                          kpis: showcase.kpis.map((k) => (k.id === kpi.id ? { ...k, value: e.target.value } : k)),
                        })
                      }
                    />
                    <input
                      type="text"
                      value={kpi.note}
                      onChange={(e) =>
                        persistShowcase({
                          ...showcase,
                          kpis: showcase.kpis.map((k) => (k.id === kpi.id ? { ...k, note: e.target.value } : k)),
                        })
                      }
                    />
                    <button
                      type="button"
                      className="v12-icon-del"
                      onClick={() =>
                        persistShowcase({ ...showcase, kpis: showcase.kpis.filter((k) => k.id !== kpi.id) }, 'Indicateur supprimé.')
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 4. WORKFLOW STUDIO (CIRCUIT DES ACTES ADMINISTRATIFS) */}
            {studioTab === 'workflow_studio' && (
              <div className="v12-crud-stack">
                <div className="v15-compliance-strip">
                  <ShieldCheck size={16} />
                  <span>
                    <strong>Circuit officiel :</strong> Rédaction → Contrôle → Validation par l’autorité compétente → Authentification selon le droit applicable → Publication & Archivage. La plateforme ne confère jamais elle-même d’autorité légale à un document.
                  </span>
                </div>
                <form className="v12-add-form" onSubmit={handleAddAct}>
                  <input
                    type="text"
                    placeholder="Référence (ex : ARR-2026-04)"
                    value={newAct.reference}
                    onChange={(e) => setNewAct({ ...newAct, reference: e.target.value })}
                  />
                  <input
                    type="text"
                    placeholder="Objet de l’acte ou arrêté publiable *"
                    value={newAct.title}
                    onChange={(e) => setNewAct({ ...newAct, title: e.target.value })}
                    required
                  />
                  <button type="submit" className="v12-btn-primary">
                    <Plus size={14} /> Créer en Rédaction
                  </button>
                </form>

                {config.acts.map((act) => (
                  <div key={act.id} className="v16-act-row">
                    <div>
                      <strong>{act.reference}</strong> · {act.title}
                      <div style={{ fontSize: '0.74rem', color: '#6B6580', marginTop: 2 }}>
                        Étape actuelle : <strong>{act.stage}</strong> · État : {act.contentState === 'modele' ? 'Modèle NENYO' : 'Vérifié'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {act.stage !== 'Publié & Archivé' && (
                        <button type="button" className="v12-btn-primary" onClick={() => handleAdvanceActStage(act.id)}>
                          Étape suivante →
                        </button>
                      )}
                      <button
                        type="button"
                        className="v12-icon-del"
                        onClick={() =>
                          persistConfig({ ...config, acts: config.acts.filter((x) => x.id !== act.id) }, 'Acte retiré.')
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 5. MODULE MANAGER (ACTIVER/DÉSACTIVER LES 11 RUBRIQUES + MODE PRODUCTION) */}
            {studioTab === 'module_manager' && (
              <div className="v12-crud-stack">
                <label className="v16-toggle-card">
                  <div>
                    <strong>Mode Production publique (Règle des 3 états)</strong>
                    <span>Masque automatiquement tout contenu marqué « Démonstration » sur le portail public.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.productionMode}
                    onChange={(e) =>
                      persistConfig({ ...config, productionMode: e.target.checked }, 'Mode de publication mis à jour.')
                    }
                  />
                </label>

                <div className="v16-modules-grid">
                  {ELEVEN_SECTIONS.map((sec) => (
                    <label key={sec.id} className="v16-toggle-card">
                      <span>{sec.label}</span>
                      <input
                        type="checkbox"
                        checked={config.enabledSections[sec.id] !== false}
                        onChange={(e) =>
                          persistConfig({
                            ...config,
                            enabledSections: { ...config.enabledSections, [sec.id]: e.target.checked },
                          })
                        }
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* 6. TEMPLATE LIBRARY */}
            {studioTab === 'templates' && (
              <div className="v16-modules-grid">
                {[
                  { name: 'Modèle Préconfiguré Officiel', desc: 'Restaure les 11 rubriques adaptées au niveau administratif exact de ce territoire.', action: handleRestorePremium },
                  { name: 'Modèle Page Blanche (Sur-mesure)', desc: 'Vide tous les blocs pour construire un portail entièrement personnalisé.', action: handleClearAllContent },
                ].map((tpl) => (
                  <div key={tpl.name} className="v12-content-card">
                    <h3>{tpl.name}</h3>
                    <p>{tpl.desc}</p>
                    <button type="button" className="v12-btn-primary" onClick={tpl.action}>
                      Appliquer ce modèle
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 7. AUTOMATION STUDIO */}
            {studioTab === 'automation' && (
              <div className="v12-crud-stack">
                {config.automationRules.map((rule) => (
                  <label key={rule.id} className="v16-toggle-card">
                    <span>{rule.label}</span>
                    <input
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={(e) =>
                        persistConfig({
                          ...config,
                          automationRules: config.automationRules.map((r) =>
                            r.id === rule.id ? { ...r, enabled: e.target.checked } : r
                          ),
                        })
                      }
                    />
                  </label>
                ))}
              </div>
            )}

            {/* 8. ACCESS CONTROL CENTER */}
            {studioTab === 'access' && (
              <div className="v12-crud-stack">
                {config.delegatedRoles.map((r) => (
                  <div key={r.role} className="v16-act-row">
                    <div>
                      <strong>{r.role}</strong> · Périmètre : {r.scope}
                      <div style={{ fontSize: '0.76rem', color: '#6B6580' }}>{r.permission}</div>
                    </div>
                    <span className="v12-tag-green">Actif</span>
                  </div>
                ))}
              </div>
            )}

            {/* 8b. DESIGN STUDIO (THÈMES & TOKENS AUTORISÉS PAR TERRITOIRE) */}
            {studioTab === 'design_studio' && (
              <div className="v12-admin-grid">
                <label className="v12-field">
                  <span>Couleur primaire du portail (Design Token)</span>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input type="color" value={primaryTheme} onChange={(e) => setPrimaryTheme(e.target.value)} style={{ width: 52, height: 38, padding: 2 }} />
                    <input type="text" value={primaryTheme} onChange={(e) => setPrimaryTheme(e.target.value)} />
                  </div>
                </label>
                <label className="v12-field">
                  <span>Couleur d’action (CTA / Badges)</span>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input type="color" value={accentTheme} onChange={(e) => setAccentTheme(e.target.value)} style={{ width: 52, height: 38, padding: 2 }} />
                    <input type="text" value={accentTheme} onChange={(e) => setAccentTheme(e.target.value)} />
                  </div>
                </label>
                <div className="v12-field-full">
                  <button
                    type="button"
                    className="v12-btn-primary"
                    onClick={() => notify(`Design Studio enregistré (${primaryTheme} / ${accentTheme}) pour ${unit.name}.`)}
                  >
                    <Save size={14} /> Appliquer la charte à ce portail
                  </button>
                </div>
              </div>
            )}

            {/* 8c. MARKETPLACE STUDIO (VERTICALES ACTIVES SUR CE TERRITOIRE) */}
            {studioTab === 'marketplace_studio' && (
              <div className="v16-modules-grid">
                {['NENYO Trade', 'NENYO Agro', 'NENYO Industry', 'NENYO Services', 'NENYO Logistics', 'NENYO Property', 'NENYO Talent', 'NENYO Tourism', 'NENYO Business', 'NENYO Academy', 'NENYO Rent', 'NENYO Events'].map((mkt) => (
                  <label key={mkt} className="v16-toggle-card">
                    <span>{mkt}</span>
                    <input
                      type="checkbox"
                      checked={enabledMarkets.includes(mkt)}
                      onChange={(e) => {
                        setEnabledMarkets((prev) =>
                          e.target.checked ? [...prev, mkt] : prev.filter((x) => x !== mkt)
                        );
                      }}
                    />
                  </label>
                ))}
              </div>
            )}

            {/* 9. INTEGRATION HUB */}
            {studioTab === 'integrations' && (
              <div className="v16-modules-grid">
                <div className="v12-content-card">
                  <h3>Supabase Cloud · NENYO AFRICA</h3>
                  <p>Synchronisation des portails territoriaux, projets et demandes RFQ.</p>
                  <span className="v15-pending-tag">Configuré via variables .env Supabase</span>
                </div>
                <div className="v12-content-card">
                  <h3>API Open Data Territoriale</h3>
                  <p>Export structuré JSON avec provenance et métadonnées d’héritage.</p>
                  <button type="button" className="v12-btn-primary" onClick={handleDownloadOpenData}>
                    Télécharger JSON
                  </button>
                </div>
                <div className="v12-content-card">
                  <h3>Passerelle Marketplaces (12 verticales)</h3>
                  <p>Relie les acteurs et producteurs de {unit.name} aux 12 plateformes commerciales.</p>
                  {onOpenEconomy && (
                    <button type="button" className="v12-btn-primary" onClick={onOpenEconomy}>
                      Ouvrir Marketplace Studio →
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 10. VERSIONS & ROLLBACK */}
            {studioTab === 'versions' && (
              <div className="v12-crud-stack">
                {versions.length === 0 ? (
                  <p className="v12-empty-hint">
                    Aucune version archivée pour l’instant. Cliquez sur « Publier & créer un point de version » dans Page Builder.
                  </p>
                ) : (
                  versions.map((v) => (
                    <div key={v.versionId} className="v16-act-row">
                      <div>
                        <strong>{v.note}</strong>
                        <div style={{ fontSize: '0.74rem', color: '#6B6580' }}>{v.savedAt}</div>
                      </div>
                      <button
                        type="button"
                        className="v12-btn-primary"
                        onClick={() => persistShowcase(v.data, `Version du ${v.savedAt} restaurée.`)}
                      >
                        <RotateCcw size={13} /> Restaurer
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* PORTAIL PUBLIC COMPLET (11 RUBRIQUES + PRÉVISUALISATION MULTI-ÉCRANS) */}
      {/* ===================================================================== */}
      <div
        className="v12-public-stack"
        style={
          studioOpen && previewMaxWidth
            ? { maxWidth: previewMaxWidth, margin: '0 auto', border: '2px dashed #8E2DE2', borderRadius: 18, padding: 12 }
            : undefined
        }
      >
        {/* BARRE DE NAVIGATION DES 11 RUBRIQUES */}
        <div className="v12-public-tabs" role="tablist">
          <button
            type="button"
            className={`v12-public-tab ${activeSection === 'all' ? 'active' : ''}`}
            onClick={() => setActiveSection('all')}
          >
            <Compass size={13} /> Portail complet ({visibleSections.length} rubriques)
          </button>
          {visibleSections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className={`v12-public-tab ${activeSection === sec.id ? 'active' : ''}`}
              onClick={() => setActiveSection(sec.id)}
            >
              {sec.label}
            </button>
          ))}
        </div>

        {/* 1. DÉCOUVRIR LE TERRITOIRE */}
        {isVisible('decouvrir') && (
          <div className="v16-section-block">
            <div className="v16-sec-head">
              <h2>1. Découvrir {unit.name}</h2>
              <span className="v16-integrity-tag">{showcase.customized ? 'Contenu personnalisé' : 'Contenu modèle'}</span>
            </div>
            <div className="v12-editorial-grid">
              {showcase.authorityMessage && (
                <div className="v12-authority-card">
                  <div className="v12-card-kicker">
                    <Building2 size={14} /> {showcase.authorityTitle || 'Gouvernance territoriale'}
                  </div>
                  <p className="v12-authority-quote">« {showcase.authorityMessage} »</p>
                </div>
              )}
              {showcase.editorialOverview && (
                <div className="v12-overview-card">
                  <div className="v12-card-kicker">
                    <FileText size={14} /> Identité, géographie & dynamique
                  </div>
                  <p className="v12-overview-text">{showcase.editorialOverview}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 7. STATISTIQUES & OBSERVATOIRE (Remonté tôt pour la crédibilité) */}
        {isVisible('statistiques') && (
          <div id="statistiques-observatoire" className="v16-section-block">
            <div className="v16-sec-head">
              <h2><BarChart3 size={17} /> Statistiques & Observatoire territorial</h2>
              <button type="button" className="v14-link-sm" onClick={handleDownloadOpenData}>
                Exporter Open Data (JSON) →
              </button>
            </div>
            {showcase.kpis.length > 0 && (
              <div className="v12-kpi-grid">
                {showcase.kpis.map((kpi) => (
                  <button
                    key={kpi.id}
                    type="button"
                    className="v12-kpi-card"
                    style={{ textAlign: 'left', cursor: 'pointer', width: '100%' }}
                    onClick={() => {
                      window.history.pushState({}, '', '/observatory');
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }}
                  >
                    <div className="v12-kpi-label">{kpi.label}</div>
                    <div className="v12-kpi-value">{kpi.value}</div>
                    <div className="v12-kpi-note">{kpi.note} · Voir l’observatoire →</div>
                  </button>
                ))}
              </div>
            )}
            {directChildren.length > 0 && (
              <div className="v16-agg-box">
                <div className="v15-sub-kicker">{directChildren.length === 1 ? 'AGRÉGATION DU SOUS-TERRITOIRE RATTACHÉ' : `AGRÉGATION DES ${directChildren.length} SOUS-TERRITOIRES RATTACHÉS`}{directChildren.length > 1 && <span className="ns-inline-swipe-badge">← Glisser →</span>}</div>
                <div className="v12-subdivisions-grid">
                  {directChildren.slice(0, 12).map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      className="v12-subdivision-btn"
                      onClick={() => onSelectUnit && onSelectUnit(child.id)}
                    >
                      <div>
                        <span className="v12-subdivision-level">{child.levelLabel}</span>
                        <strong>{child.name}</strong>
                        <span className="v12-subdivision-slug">/site/{child.slug}</span>
                      </div>
                      <span className="v12-subdivision-cta">Ouvrir le portail →</span>
                    </button>
                  ))}
                </div>
                <SponsoredAdSlot placement="sponsored_card" territoryScope={unit.name} />
              </div>
            )}
          </div>
        )}

        {/* 5. PROJETS DE DÉVELOPPEMENT & SUIVI FINANCIER PUBLIC */}
        {isVisible('projets') && (
          <div className="v16-section-block">
            <div className="v16-sec-head">
              <h2><HeartHandshake size={17} /> Projets de développement & Financement</h2>
              <span className="v16-integrity-tag">Zéro fonds simulé</span>
            </div>
            <div className="v16-proj-counters">
              <div><strong>{showcase.agendaAndProjects.length}</strong><span>Publiés</span></div>
              <div><strong>0</strong><span>Achevés (vérifiés)</span></div>
              <div><strong>{showcase.agendaAndProjects.filter((e) => e.kind === 'Projet prioritaire').length}</strong><span>À financer</span></div>
              <div><strong>0 FCFA</strong><span>Collecté confirmé</span></div>
            </div>
            <div className="v12-cards-grid">
              {showcase.agendaAndProjects.map((ev) => (
                <article key={ev.id} className="v12-content-card">
                  <div className="v12-content-top">
                    <span className={ev.kind === 'Projet prioritaire' ? 'v12-tag-coral' : 'v12-tag-purple'}>
                      {ev.kind}
                    </span>
                    <span className="v12-content-date">{ev.date}</span>
                  </div>
                  <h3>{ev.title}</h3>
                  <p style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <MapPin size={13} /> {ev.location}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* 3 & 4. ÉCONOMIE LOCALE & INVESTIR + PASSERELLES MARKETPLACES */}
        {(isVisible('economie') || isVisible('investir')) && (
          <div className="v16-section-block">
            <div className="v16-sec-head">
              <h2><Store size={17} /> Économie locale, Acteurs & Investissement</h2>
              {onOpenEconomy && (
                <button type="button" className="v14-link-sm" onClick={onOpenEconomy}>
                  Ouvrir les 12 Marketplaces →
                </button>
              )}
            </div>
            <div className="v12-cards-grid">
              {showcase.actors.map((actor) => (
                <article key={actor.id} className="v12-content-card">
                  <div className="v12-content-top">
                    <span className="v12-tag-coral">{actor.type}</span>
                    {actor.verified && (
                      <span className="v12-verified-badge">
                        <CheckCircle2 size={13} /> Vérifié
                      </span>
                    )}
                  </div>
                  <img
                    src={pickServiceImage(`${actor.type} ${actor.name} ${actor.specialty}`, 0)}
                    alt={actor.name}
                    className="v273-card-media"
                    loading="lazy"
                  />
                  <h3>{actor.name}</h3>
                  <p>{actor.specialty}</p>
                  <div className="v273-card-actions">
                    <button
                      type="button"
                      className="v273-action-btn primary"
                      onClick={() => setActivePreview({
                        kicker: actor.type,
                        title: actor.name,
                        meta: `${unit.name} · ${actor.verified ? 'Acteur vérifié' : 'Fiche territoriale'}`,
                        body: `${actor.specialty}. Consultez les opportunités commerciales et les projets reliés à ${unit.name} via le hub économique NENYO.`,
                        image: pickServiceImage(`${actor.type} ${actor.name} ${actor.specialty}`, 0),
                        ctaLabel: onOpenEconomy ? 'Ouvrir les marchés' : undefined,
                        onCta: onOpenEconomy,
                      })}
                    >
                      <Eye size={12} /> Voir la fiche
                    </button>
                    <button
                      type="button"
                      className="v273-action-btn"
                      onClick={() => sharePreview(actor.name, actor.specialty)}
                    >
                      <Copy size={12} /> Partager
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <div className="v14-graph-card" style={{ marginTop: 10 }}>
              <div className="v14-obs-kicker">INVESTIR & COMMERCER {formatDepuisTerritory(unit.name).toUpperCase()}</div>
              <div className="v14-graph-links" style={{ marginTop: 8 }}>
                {[
                  { label: 'NENYO Trade', sub: 'B2C · C2C · B2B · B2G' },
                  { label: 'NENYO Agro', sub: 'Récoltes & Coopératives' },
                  { label: 'NENYO Industry', sub: 'Machines & Énergie' },
                  { label: 'NENYO Business', sub: 'Appels d’offres & Invest.' },
                ].map((g) => (
                  <button
                    key={g.label}
                    type="button"
                    className="v14-graph-btn"
                    onClick={() => onOpenEconomy && onOpenEconomy()}
                  >
                    <strong>{g.label}</strong>
                    <span>{g.sub} →</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2 & 11. VIVRE DANS LE TERRITOIRE & SERVICES NUMÉRIQUES */}
        {(isVisible('vivre') || isVisible('services')) && (
          <div className="v16-section-block">
            <div className="v16-sec-head">
              <h2><Activity size={17} /> Vivre dans le territoire & Services numériques</h2>
            </div>
            <div className="v12-cards-grid">
              {showcase.services.map((srv, idx) => {
                const srvImg = pickServiceImage(`${srv.title} ${srv.description}`, idx);
                return (
                  <article key={srv.id} className="v12-content-card">
                    <img src={srvImg} alt={srv.title} className="v273-card-media" loading="lazy" />
                    <div className="v12-content-top">
                      <span className="v12-tag-green">{srv.channel}</span>
                      <span className="v12-content-date">{srv.schedule}</span>
                    </div>
                    <h3>{srv.title}</h3>
                    <p>{srv.description}</p>
                    <div className="v273-card-actions">
                      <button
                        type="button"
                        className="v273-action-btn primary"
                        onClick={() => setActivePreview({
                          kicker: srv.channel,
                          title: srv.title,
                          meta: `${srv.schedule} · ${unit.name}`,
                          body: `${srv.description} Ce service territorial est accessible en continu sur le portail ${unit.name}.`,
                          image: srvImg,
                          ctaLabel: onOpenEconomy && /invest|diaspora|march/i.test(srv.title) ? 'Explorer NENYO Invest' : undefined,
                          onCta: onOpenEconomy,
                        })}
                      >
                        <Eye size={12} /> Consulter
                      </button>
                      <button
                        type="button"
                        className="v273-action-btn"
                        onClick={() => sharePreview(srv.title, srv.description)}
                      >
                        <Copy size={12} /> Partager
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* 6. GOUVERNANCE & ACTES ADMINISTRATIFS */}
        {isVisible('gouvernance') && (
          <div className="v16-section-block">
            <div className="v16-sec-head">
              <h2><FileCheck2 size={17} /> Gouvernance & Actes publiables</h2>
              <span className="v16-integrity-tag">Circuit validé par l’autorité compétente</span>
            </div>
            <div className="v12-crud-stack">
              {config.acts
                .filter((a) => !(config.productionMode && a.contentState === 'demo'))
                .map((act) => (
                  <div key={act.id} className="v16-act-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                      <div>
                        <strong>{act.reference}</strong> · {act.title}
                        <div style={{ fontSize: '0.74rem', color: '#6B6580', marginTop: 3 }}>
                          Date : {act.date} · Circuit : <strong>{act.stage}</strong>
                        </div>
                      </div>
                      <span className="v12-tag-purple">
                        {act.contentState === 'modele' ? 'Modèle' : act.contentState === 'brouillon' ? 'Brouillon' : act.contentState === 'demo' ? 'Démo' : 'Vérifié'}
                      </span>
                    </div>
                    <div className="v273-card-actions" style={{ marginTop: 2, paddingTop: 8 }}>
                      <button
                        type="button"
                        className="v273-action-btn primary"
                        onClick={() => setActivePreview({
                          kicker: `Acte · ${act.reference}`,
                          title: act.title,
                          meta: `Date : ${act.date} · Étape : ${act.stage}`,
                          body: `Document territorial rattaché à ${unit.name}. Utilisez cette trame officielle pour préparer la délibération, la consultation publique ou la feuille de route prioritaire avant publication signée.`,
                          image: '/images/epp-danyi-wetrope.jpg',
                          copyText: `${act.reference} — ${act.title} (${unit.name})`,
                        })}
                      >
                        <FileText size={12} /> Consulter l’aperçu
                      </button>
                      <button
                        type="button"
                        className="v273-action-btn"
                        onClick={() => sharePreview(act.reference, act.title)}
                      >
                        <Copy size={12} /> Copier / Partager
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* 9. MÉDIAS & ACTUALITÉS (WebTV, WebRadio, Reportages) */}
        {isVisible('medias') && (
          <div className="v16-section-block">
            <div className="v16-sec-head">
              <h2><Radio size={17} /> Médias, WebTV / WebRadio & Actualités</h2>
            </div>
            <Suspense fallback={<div className="v6-card">Chargement du Media Hub…</div>}><NenyoMediaHub territoryId={unit.id} territoryName={unit.name} /></Suspense>
            <div className="v12-cards-grid">
              {showcase.news.map((item, idx) => {
                const newsImg = pickServiceImage(`${item.category} ${item.title}`, idx);
                return (
                  <article key={item.id} className="v12-content-card">
                    <img src={newsImg} alt={item.title} className="v273-card-media" loading="lazy" />
                    <div className="v12-content-top">
                      <span className="v12-tag-purple">{item.category}</span>
                      <span className="v12-content-date">{item.date}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                    <div className="v273-card-actions">
                      <button
                        type="button"
                        className="v273-action-btn primary"
                        onClick={() => setActivePreview({
                          kicker: item.category,
                          title: item.title,
                          meta: `${item.date} · ${unit.name}`,
                          body: item.summary,
                          image: newsImg,
                        })}
                      >
                        <Eye size={12} /> Lire l’actualité
                      </button>
                      <button
                        type="button"
                        className="v273-action-btn"
                        onClick={() => sharePreview(item.title, item.summary)}
                      >
                        <Copy size={12} /> Partager
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* 8 & 10. DIASPORA, COMMUNAUTÉ & TOURISME */}
        {(isVisible('diaspora') || isVisible('tourisme')) && (
          <div className="v16-section-block">
            <div className="v16-sec-head">
              <h2><Globe2 size={17} /> Diaspora, Communauté & Tourisme patrimonial</h2>
            </div>
            <div className="v12-editorial-grid">
              <div className="v12-content-card">
                <img src="/images/danyi-village.jpg" alt={`Réseau Diaspora — ${unit.name}`} className="v273-card-media" loading="lazy" />
                <div className="v12-content-top">
                  <span className="v12-tag-purple"><Users size={12} /> Diaspora & Associations</span>
                </div>
                <h3>Réseau Diaspora & Parrainage — {unit.name}</h3>
                <p>
                  Connectez les ressortissants, associations et partenaires pour suivre les besoins prioritaires, parrainer le portail local et cofinancer les projets du territoire en toute transparence.
                </p>
                <div className="v273-card-actions">
                  <button
                    type="button"
                    className="v273-action-btn primary"
                    onClick={() => setActivePreview({
                      kicker: 'Diaspora & Associations',
                      title: `Réseau Diaspora & Parrainage — ${unit.name}`,
                      meta: `Programme ouvert · ${unit.name}`,
                      body: `Rejoignez les ressortissants, associations et partenaires engagés pour ${unit.name} : suivi des besoins prioritaires, parrainage du portail et cofinancement transparent des projets communautaires.`,
                      image: '/images/danyi-village.jpg',
                      ctaLabel: onOpenEconomy ? 'Voir les projets & marchés' : undefined,
                      onCta: onOpenEconomy,
                    })}
                  >
                    <Eye size={12} /> Découvrir
                  </button>
                  <button
                    type="button"
                    className="v273-action-btn"
                    onClick={() => sharePreview(`Réseau Diaspora — ${unit.name}`, 'Parrainage et cofinancement transparent des projets locaux.')}
                  >
                    <Copy size={12} /> Partager
                  </button>
                </div>
                <PublicationComments itemId={`diaspora-${unit.id}`} title={`Réseau Diaspora — ${unit.name}`} />
              </div>
              <div className="v12-content-card">
                <img src="/images/promo-tourism.jpg" alt={`Tourisme & Patrimoine — ${unit.name}`} className="v273-card-media" loading="lazy" />
                <div className="v12-content-top">
                  <span className="v12-tag-green"><Calendar size={12} /> Tourisme & Patrimoine</span>
                </div>
                <h3>Circuits, sites naturels & accueil local</h3>
                <p>
                  Valorisation du patrimoine culturel, des sites naturels, des hébergements vérifiés et des guides locaux certifiés, reliés directement à NENYO Tourism.
                </p>
                <div className="v273-card-actions">
                  <button
                    type="button"
                    className="v273-action-btn primary"
                    onClick={() => setActivePreview({
                      kicker: 'Tourisme & Patrimoine',
                      title: `Circuits, sites naturels & accueil local — ${unit.name}`,
                      meta: `NENYO Tourism · ${unit.name}`,
                      body: `Découvrez les sites naturels, hébergements vérifiés, expériences culturelles et guides locaux certifiés autour de ${unit.name}.`,
                      image: '/images/promo-tourism.jpg',
                      ctaLabel: onOpenEconomy ? 'Ouvrir NENYO Tourism' : undefined,
                      onCta: onOpenEconomy,
                    })}
                  >
                    <Eye size={12} /> Explorer les circuits
                  </button>
                  <button
                    type="button"
                    className="v273-action-btn"
                    onClick={() => sharePreview(`Tourisme & Patrimoine — ${unit.name}`, 'Circuits écotouristiques, patrimoine et accueil local.')}
                  >
                    <Copy size={12} /> Partager
                  </button>
                </div>
                <PublicationComments itemId={`tourisme-${unit.id}`} title={`Tourisme — ${unit.name}`} />
              </div>
            </div>
          </div>
        )}
      </div>
      {activePreview && (
        <div
          className="v273-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activePreview.title}
          onClick={() => setActivePreview(null)}
        >
          <div className="v273-modal" onClick={(e) => e.stopPropagation()}>
            <img src={activePreview.image} alt={activePreview.title} className="v273-modal-hero" />
            <div className="v273-modal-body">
              <div className="v273-modal-head">
                <div>
                  <span className="v12-tag-purple">{activePreview.kicker}</span>
                  <h3 style={{ marginTop: 6 }}>{activePreview.title}</h3>
                </div>
                <button
                  type="button"
                  className="v273-modal-close"
                  aria-label="Fermer"
                  onClick={() => setActivePreview(null)}
                >
                  <X size={16} />
                </button>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#6B6580', marginBottom: 10 }}>{activePreview.meta}</p>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.55, color: '#2b2440', marginBottom: 16 }}>{activePreview.body}</p>
              <div className="v273-card-actions" style={{ borderTop: '1px solid #ede9fe', paddingTop: 12 }}>
                {activePreview.ctaLabel && activePreview.onCta && (
                  <button
                    type="button"
                    className="v273-action-btn primary"
                    onClick={() => {
                      const fn = activePreview.onCta;
                      setActivePreview(null);
                      fn && fn();
                    }}
                  >
                    <Store size={13} /> {activePreview.ctaLabel}
                  </button>
                )}
                <button
                  type="button"
                  className="v273-action-btn"
                  onClick={() => sharePreview(activePreview.title, activePreview.copyText || activePreview.body)}
                >
                  {copiedPreview ? <Check size={13} /> : <Copy size={13} />}
                  {copiedPreview ? 'Lien copié' : 'Partager'}
                </button>
                <button
                  type="button"
                  className="v273-action-btn"
                  onClick={() => window.print()}
                >
                  <FileCheck2 size={13} /> Imprimer / PDF
                </button>
              </div>
              <PublicationComments
                itemId={`${unit.id}-${activePreview.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}`}
                title={activePreview.title}
                defaultOpen
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
