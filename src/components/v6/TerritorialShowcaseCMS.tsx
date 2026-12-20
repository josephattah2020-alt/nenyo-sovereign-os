import React, { useEffect, useState } from 'react';
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Edit3,
  Eye,
  FileText,
  Image as ImageIcon,
  Layers,
  MapPin,
  Megaphone,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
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
} from '../../data/territorialShowcaseEngine';
import { persistToSupabaseTable } from '../../services/supabaseClient';

interface TerritorialShowcaseCMSProps {
  unit: AdministrativeUnit;
  childrenCount: number;
  directChildren?: AdministrativeUnit[];
  onSelectUnit?: (unitId: string) => void;
  onOpenEconomy?: () => void;
}

type PublicSectionTab = 'all' | 'news' | 'observatory' | 'services' | 'actors' | 'agenda' | 'subdivisions';
type AdminSectionTab = 'identity' | 'kpis' | 'news' | 'services' | 'actors' | 'agenda';

const STORAGE_PREFIX = 'nenyo_v12_cms_';

function loadShowcaseForUnit(unit: AdministrativeUnit, childrenCount: number): TerritorialShowcaseData {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${unit.id}`);
    if (raw) {
      const parsed = JSON.parse(raw) as TerritorialShowcaseData;
      if (parsed && parsed.unitId === unit.id) {
        return parsed;
      }
    }
  } catch {
    // fallback to preconfigured default
  }
  return buildDefaultShowcase(unit, childrenCount);
}

export const TerritorialShowcaseCMS: React.FC<TerritorialShowcaseCMSProps> = ({
  unit,
  childrenCount,
  directChildren = [],
  onSelectUnit,
  onOpenEconomy,
}) => {
  const [showcase, setShowcase] = useState<TerritorialShowcaseData>(() =>
    loadShowcaseForUnit(unit, childrenCount)
  );
  const [publicTab, setPublicTab] = useState<PublicSectionTab>('all');
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState<AdminSectionTab>('identity');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Form drafts for adding new items in Admin CMS
  const [newKpi, setNewKpi] = useState({ label: '', value: '', note: '' });
  const [newNews, setNewNews] = useState({ category: 'Communiqué', title: '', date: 'Aujourd’hui', summary: '' });
  const [newService, setNewService] = useState({ title: '', schedule: 'Lun–Ven · 08h–16h', channel: 'Guichet & En ligne', description: '' });
  const [newActor, setNewActor] = useState({ type: 'Acteur local', name: '', specialty: '', verified: true });
  const [newEvent, setNewEvent] = useState<{ date: string; title: string; location: string; kind: 'Événement' | 'Projet prioritaire' }>({
    date: 'Ce mois-ci',
    title: '',
    location: unit.name,
    kind: 'Événement',
  });

  useEffect(() => {
    setShowcase(loadShowcaseForUnit(unit, childrenCount));
    setPublicTab('all');
    setAdminOpen(false);
    setConfirmClearAll(false);
    setSaveNotice(null);
    setNewEvent((prev) => ({ ...prev, location: unit.name }));
  }, [unit, childrenCount]);

  const portalShareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/site/${unit.slug}`
      : `/site/${unit.slug}`;

  const persistShowcase = (nextData: TerritorialShowcaseData, toastText?: string) => {
    const stamped: TerritorialShowcaseData = {
      ...nextData,
      customized: true,
      updatedAt: new Date().toISOString(),
    };
    setShowcase(stamped);
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${unit.id}`, JSON.stringify(stamped));
    } catch {
      // ignore quota error
    }
    void persistToSupabaseTable('territorial_workspaces', {
      unit_id: unit.id,
      slug: unit.slug,
      level_code: unit.levelCode,
      showcase_payload: stamped,
      updated_at: stamped.updatedAt,
    });
    if (toastText) {
      setSaveNotice(toastText);
      setTimeout(() => setSaveNotice(null), 2800);
    }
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
      localStorage.removeItem(`${STORAGE_PREFIX}${unit.id}`);
    } catch {
      // ignore
    }
    const fresh = buildDefaultShowcase(unit, childrenCount);
    setShowcase(fresh);
    setConfirmClearAll(false);
    setSaveNotice('Modèle premium restauré avec succès.');
    setTimeout(() => setSaveNotice(null), 2800);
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
    persistShowcase(emptyShowcase, 'Tout le contenu de la vitrine a été vidé. Vous pouvez repartir de zéro.');
    setConfirmClearAll(false);
  };

  // --- CRUD Helpers ---
  const handleAddKpi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKpi.label.trim() || !newKpi.value.trim()) return;
    const item: ShowcaseKpi = {
      id: `kpi-${Date.now()}`,
      label: newKpi.label.trim(),
      value: newKpi.value.trim(),
      note: newKpi.note.trim() || 'Indicateur territorial',
    };
    persistShowcase({ ...showcase, kpis: [...showcase.kpis, item] }, 'Indicateur ajouté.');
    setNewKpi({ label: '', value: '', note: '' });
  };

  const handleUpdateKpi = (id: string, patch: Partial<ShowcaseKpi>) => {
    persistShowcase({
      ...showcase,
      kpis: showcase.kpis.map((k) => (k.id === id ? { ...k, ...patch } : k)),
    });
  };

  const handleDeleteKpi = (id: string) => {
    persistShowcase(
      { ...showcase, kpis: showcase.kpis.filter((k) => k.id !== id) },
      'Indicateur supprimé.'
    );
  };

  const handleAddNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNews.title.trim()) return;
    const item: ShowcaseNewsItem = {
      id: `news-${Date.now()}`,
      category: newNews.category.trim() || 'Actualité',
      title: newNews.title.trim(),
      date: newNews.date.trim() || 'Aujourd’hui',
      summary: newNews.summary.trim() || 'Publication officielle de la vitrine territoriale.',
    };
    persistShowcase({ ...showcase, news: [item, ...showcase.news] }, 'Actualité publiée.');
    setNewNews({ category: 'Communiqué', title: '', date: 'Aujourd’hui', summary: '' });
  };

  const handleUpdateNews = (id: string, patch: Partial<ShowcaseNewsItem>) => {
    persistShowcase({
      ...showcase,
      news: showcase.news.map((n) => (n.id === id ? { ...n, ...patch } : n)),
    });
  };

  const handleDeleteNews = (id: string) => {
    persistShowcase(
      { ...showcase, news: showcase.news.filter((n) => n.id !== id) },
      'Actualité supprimée.'
    );
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newService.title.trim()) return;
    const item: ShowcaseServiceItem = {
      id: `srv-${Date.now()}`,
      title: newService.title.trim(),
      schedule: newService.schedule.trim() || 'Sur rendez-vous',
      channel: newService.channel.trim() || 'Guichet local',
      description: newService.description.trim() || 'Service public ou d’orientation du territoire.',
    };
    persistShowcase({ ...showcase, services: [...showcase.services, item] }, 'Service ajouté.');
    setNewService({ title: '', schedule: 'Lun–Ven · 08h–16h', channel: 'Guichet & En ligne', description: '' });
  };

  const handleUpdateService = (id: string, patch: Partial<ShowcaseServiceItem>) => {
    persistShowcase({
      ...showcase,
      services: showcase.services.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  const handleDeleteService = (id: string) => {
    persistShowcase(
      { ...showcase, services: showcase.services.filter((s) => s.id !== id) },
      'Service supprimé.'
    );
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
    persistShowcase({ ...showcase, actors: [...showcase.actors, item] }, 'Acteur ajouté.');
    setNewActor({ type: 'Acteur local', name: '', specialty: '', verified: true });
  };

  const handleUpdateActor = (id: string, patch: Partial<ShowcaseActorItem>) => {
    persistShowcase({
      ...showcase,
      actors: showcase.actors.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    });
  };

  const handleDeleteActor = (id: string) => {
    persistShowcase(
      { ...showcase, actors: showcase.actors.filter((a) => a.id !== id) },
      'Acteur supprimé.'
    );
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
      'Élément ajouté à l’agenda.'
    );
    setNewEvent({ date: 'Ce mois-ci', title: '', location: unit.name, kind: 'Événement' });
  };

  const handleUpdateEvent = (id: string, patch: Partial<ShowcaseEventItem>) => {
    persistShowcase({
      ...showcase,
      agendaAndProjects: showcase.agendaAndProjects.map((ev) => (ev.id === id ? { ...ev, ...patch } : ev)),
    });
  };

  const handleDeleteEvent = (id: string) => {
    persistShowcase(
      { ...showcase, agendaAndProjects: showcase.agendaAndProjects.filter((ev) => ev.id !== id) },
      'Élément supprimé de l’agenda.'
    );
  };


  const handleDownloadOpenData = () => {
    const payload = {
      platform: 'NENYO Sovereign Territorial OS',
      territory: { id: unit.id, name: unit.name, level: unit.levelLabel, slug: `/site/${unit.slug}` },
      disclaimer: 'Les indicateurs non issus d’un recensement officiel sont des estimations de travail administrables.',
      kpis: showcase.kpis,
      news: showcase.news,
      services: showcase.services,
      actors: showcase.actors,
      agendaAndProjects: showcase.agendaAndProjects,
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

  return (
    <section className="v12-showcase-root" aria-label={`Vitrine officielle ${unit.name}`}>
      {/* HERO PREMIUM DE LA VITRINE TERRITORIALE */}
      <div className="v12-hero-card">
        <img
          src={showcase.coverImage || '/images/danyi-hero-plateau.jpg'}
          alt={showcase.heroTitle}
          className="v12-hero-bg"
        />
        <div className="v12-hero-scrim" />

        <div className="v12-hero-content">
          <div className="v12-hero-top-row">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <span className="v12-level-pill">
                <Compass size={13} /> {showcase.levelLabel}
              </span>

              {showcase.customized && (
                <span className="v12-custom-pill">
                  <Sparkles size={12} /> Personnalisée
                </span>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" className="v12-hero-ghost-btn" onClick={handleCopyUrl}>
                {copiedUrl ? <Check size={14} /> : <Copy size={14} />}
                {copiedUrl ? 'Lien copié' : `/site/${unit.slug}`}
              </button>
              <button
                type="button"
                className="v12-hero-admin-btn"
                onClick={() => setAdminOpen((v) => !v)}
              >
                {adminOpen ? <Eye size={14} /> : <Edit3 size={14} />}
                {adminOpen ? 'Voir la vitrine publique' : 'Administrer cette vitrine'}
              </button>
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
                <Layers size={13} /> {childrenCount} subdivision{childrenCount > 1 ? 's' : ''} rattachée{childrenCount > 1 ? 's' : ''}
              </span>
              <span>
                <ShieldCheck size={13} /> Contenu 100 % administrable
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* NOTIFICATION DE SAUVEGARDE */}
      {saveNotice && (
        <div className="v12-toast">
          <CheckCircle2 size={16} />
          <span>{saveNotice}</span>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE ADMINISTRATION COMPLET (CMS SOUVERAIN)                           */}
      {/* ===================================================================== */}
      {adminOpen && (
        <div className="v12-admin-shell">
          <div className="v12-admin-header">
            <div>
              <div className="v12-admin-kicker">NENYO CONTROL · STUDIO VITRINE ({showcase.levelLabel.toUpperCase()})</div>
              <h2 className="v12-admin-title">Administration complète — {unit.name}</h2>
              <p className="v12-admin-sub">
                Modifiez, ajoutez ou supprimez librement chaque bloc (textes, visuels, indicateurs, actualités, services, acteurs et agenda). Tout est enregistré instantanément.
              </p>
            </div>

            <div className="v12-admin-global-actions">
              <button
                type="button"
                className="v12-btn-secondary"
                onClick={handleRestorePremium}
              >
                <RotateCcw size={14} /> Restaurer modèle premium
              </button>
              {!confirmClearAll ? (
                <button
                  type="button"
                  className="v12-btn-danger-outline"
                  onClick={() => setConfirmClearAll(true)}
                >
                  <Trash2 size={14} /> Tout vider
                </button>
              ) : (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button type="button" className="v12-btn-danger" onClick={handleClearAllContent}>
                    Confirmer la suppression totale
                  </button>
                  <button type="button" className="v12-btn-secondary" onClick={() => setConfirmClearAll(false)}>
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ONGLETS DU STUDIO ADMIN */}
          <div className="v12-admin-tabs">
            {(
              [
                { id: 'identity', label: 'Identité & Hero', count: null },
                { id: 'kpis', label: 'Indicateurs KPI', count: showcase.kpis.length },
                { id: 'news', label: 'À la une', count: showcase.news.length },
                { id: 'services', label: 'Services', count: showcase.services.length },
                { id: 'actors', label: 'Acteurs & Lieux', count: showcase.actors.length },
                { id: 'agenda', label: 'Agenda & Projets', count: showcase.agendaAndProjects.length },
              ] as Array<{ id: AdminSectionTab; label: string; count: number | null }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`v12-admin-tab ${adminTab === tab.id ? 'active' : ''}`}
                onClick={() => setAdminTab(tab.id)}
              >
                {tab.label}
                {tab.count !== null && <span className="v12-tab-count">{tab.count}</span>}
              </button>
            ))}
          </div>

          <div className="v12-admin-body">
            {/* 1. IDENTITÉ & HERO */}
            {adminTab === 'identity' && (
              <div className="v12-admin-grid">
                <label className="v12-field">
                  <span>Titre principal de la vitrine</span>
                  <input
                    type="text"
                    value={showcase.heroTitle}
                    onChange={(e) => persistShowcase({ ...showcase, heroTitle: e.target.value })}
                  />
                </label>

                <label className="v12-field">
                  <span>Slogan / Accroche</span>
                  <input
                    type="text"
                    value={showcase.slogan}
                    onChange={(e) => persistShowcase({ ...showcase, slogan: e.target.value })}
                  />
                </label>

                <label className="v12-field v12-field-full">
                  <span>Photo de couverture (choisir dans la médiathèque ou saisir une URL)</span>
                  <div className="v12-gallery-strip">
                    {SHOWCASE_GALLERY_IMAGES.map((img) => (
                      <button
                        key={img.url}
                        type="button"
                        className={`v12-gallery-thumb ${showcase.coverImage === img.url ? 'selected' : ''}`}
                        onClick={() => persistShowcase({ ...showcase, coverImage: img.url }, 'Visuel de couverture mis à jour.')}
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
                      placeholder="https://... ou /images/..."
                      value={showcase.coverImage}
                      onChange={(e) => persistShowcase({ ...showcase, coverImage: e.target.value })}
                    />
                  </div>
                </label>

                <label className="v12-field">
                  <span>Titre de l’autorité / représentant</span>
                  <input
                    type="text"
                    value={showcase.authorityTitle}
                    onChange={(e) => persistShowcase({ ...showcase, authorityTitle: e.target.value })}
                  />
                </label>

                <label className="v12-field v12-field-full">
                  <span>Mot de l’autorité (éditorial d’accueil)</span>
                  <textarea
                    rows={3}
                    value={showcase.authorityMessage}
                    onChange={(e) => persistShowcase({ ...showcase, authorityMessage: e.target.value })}
                  />
                </label>

                <label className="v12-field v12-field-full">
                  <span>Présentation générale du territoire</span>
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
                    onClick={() => persistShowcase(showcase, 'Identité et textes enregistrés.')}
                  >
                    <Save size={14} /> Enregistrer les modifications
                  </button>
                </div>
              </div>
            )}

            {/* 2. INDICATEURS KPI */}
            {adminTab === 'kpis' && (
              <div className="v12-crud-stack">
                <form className="v12-add-form" onSubmit={handleAddKpi}>
                  <input
                    type="text"
                    placeholder="Libellé (ex : Écoles équipées)"
                    value={newKpi.label}
                    onChange={(e) => setNewKpi({ ...newKpi, label: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Valeur (ex : 14)"
                    value={newKpi.value}
                    onChange={(e) => setNewKpi({ ...newKpi, value: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Note courte (ex : Année scolaire en cours)"
                    value={newKpi.note}
                    onChange={(e) => setNewKpi({ ...newKpi, note: e.target.value })}
                  />
                  <button type="submit" className="v12-btn-primary">
                    <Plus size={14} /> Ajouter KPI
                  </button>
                </form>

                {showcase.kpis.length === 0 ? (
                  <p className="v12-empty-hint">Aucun indicateur configuré. Ajoutez-en un ci-dessus.</p>
                ) : (
                  showcase.kpis.map((kpi) => (
                    <div key={kpi.id} className="v12-edit-row">
                      <input
                        type="text"
                        value={kpi.label}
                        onChange={(e) => handleUpdateKpi(kpi.id, { label: e.target.value })}
                      />
                      <input
                        type="text"
                        value={kpi.value}
                        onChange={(e) => handleUpdateKpi(kpi.id, { value: e.target.value })}
                      />
                      <input
                        type="text"
                        value={kpi.note}
                        onChange={(e) => handleUpdateKpi(kpi.id, { note: e.target.value })}
                      />
                      <button
                        type="button"
                        className="v12-icon-del"
                        aria-label="Supprimer cet indicateur"
                        onClick={() => handleDeleteKpi(kpi.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* 3. ACTUALITÉS */}
            {adminTab === 'news' && (
              <div className="v12-crud-stack">
                <form className="v12-add-form-vertical" onSubmit={handleAddNews}>
                  <div className="v12-add-form-row">
                    <input
                      type="text"
                      placeholder="Catégorie (ex : Travaux, Vie locale)"
                      value={newNews.category}
                      onChange={(e) => setNewNews({ ...newNews, category: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Date (ex : Décembre 2026)"
                      value={newNews.date}
                      onChange={(e) => setNewNews({ ...newNews, date: e.target.value })}
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Titre de l’actualité"
                    value={newNews.title}
                    onChange={(e) => setNewNews({ ...newNews, title: e.target.value })}
                    required
                  />
                  <textarea
                    rows={2}
                    placeholder="Résumé détaillé..."
                    value={newNews.summary}
                    onChange={(e) => setNewNews({ ...newNews, summary: e.target.value })}
                  />
                  <button type="submit" className="v12-btn-primary">
                    <Plus size={14} /> Publier une actualité
                  </button>
                </form>

                {showcase.news.map((item) => (
                  <div key={item.id} className="v12-edit-card">
                    <div className="v12-add-form-row">
                      <input
                        type="text"
                        value={item.category}
                        onChange={(e) => handleUpdateNews(item.id, { category: e.target.value })}
                      />
                      <input
                        type="text"
                        value={item.date}
                        onChange={(e) => handleUpdateNews(item.id, { date: e.target.value })}
                      />
                      <button
                        type="button"
                        className="v12-icon-del"
                        aria-label="Supprimer cette actualité"
                        onClick={() => handleDeleteNews(item.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => handleUpdateNews(item.id, { title: e.target.value })}
                    />
                    <textarea
                      rows={2}
                      value={item.summary}
                      onChange={(e) => handleUpdateNews(item.id, { summary: e.target.value })}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* 4. SERVICES */}
            {adminTab === 'services' && (
              <div className="v12-crud-stack">
                <form className="v12-add-form-vertical" onSubmit={handleAddService}>
                  <input
                    type="text"
                    placeholder="Nom du service ou guichet"
                    value={newService.title}
                    onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                    required
                  />
                  <div className="v12-add-form-row">
                    <input
                      type="text"
                      placeholder="Horaires / Permanence"
                      value={newService.schedule}
                      onChange={(e) => setNewService({ ...newService, schedule: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Canal (Guichet, Mobile, En ligne)"
                      value={newService.channel}
                      onChange={(e) => setNewService({ ...newService, channel: e.target.value })}
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Description du service..."
                    value={newService.description}
                    onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                  />
                  <button type="submit" className="v12-btn-primary">
                    <Plus size={14} /> Ajouter un service
                  </button>
                </form>

                {showcase.services.map((srv) => (
                  <div key={srv.id} className="v12-edit-card">
                    <div className="v12-add-form-row">
                      <input
                        type="text"
                        value={srv.title}
                        onChange={(e) => handleUpdateService(srv.id, { title: e.target.value })}
                      />
                      <button
                        type="button"
                        className="v12-icon-del"
                        aria-label="Supprimer ce service"
                        onClick={() => handleDeleteService(srv.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <div className="v12-add-form-row">
                      <input
                        type="text"
                        value={srv.schedule}
                        onChange={(e) => handleUpdateService(srv.id, { schedule: e.target.value })}
                      />
                      <input
                        type="text"
                        value={srv.channel}
                        onChange={(e) => handleUpdateService(srv.id, { channel: e.target.value })}
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={srv.description}
                      onChange={(e) => handleUpdateService(srv.id, { description: e.target.value })}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* 5. ACTEURS & LIEUX */}
            {adminTab === 'actors' && (
              <div className="v12-crud-stack">
                <form className="v12-add-form-vertical" onSubmit={handleAddActor}>
                  <div className="v12-add-form-row">
                    <input
                      type="text"
                      placeholder="Type (Coopérative, Commerce, Artisan, Centre)"
                      value={newActor.type}
                      onChange={(e) => setNewActor({ ...newActor, type: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Nom de l’acteur ou du lieu"
                      value={newActor.name}
                      onChange={(e) => setNewActor({ ...newActor, name: e.target.value })}
                      required
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Spécialité / Activité principale"
                    value={newActor.specialty}
                    onChange={(e) => setNewActor({ ...newActor, specialty: e.target.value })}
                  />
                  <button type="submit" className="v12-btn-primary">
                    <Plus size={14} /> Ajouter un acteur / lieu
                  </button>
                </form>

                {showcase.actors.map((actor) => (
                  <div key={actor.id} className="v12-edit-row">
                    <input
                      type="text"
                      value={actor.type}
                      onChange={(e) => handleUpdateActor(actor.id, { type: e.target.value })}
                    />
                    <input
                      type="text"
                      value={actor.name}
                      onChange={(e) => handleUpdateActor(actor.id, { name: e.target.value })}
                    />
                    <input
                      type="text"
                      value={actor.specialty}
                      onChange={(e) => handleUpdateActor(actor.id, { specialty: e.target.value })}
                    />
                    <button
                      type="button"
                      className="v12-icon-del"
                      aria-label="Supprimer cet acteur"
                      onClick={() => handleDeleteActor(actor.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 6. AGENDA & PROJETS */}
            {adminTab === 'agenda' && (
              <div className="v12-crud-stack">
                <form className="v12-add-form-vertical" onSubmit={handleAddEvent}>
                  <div className="v12-add-form-row">
                    <input
                      type="text"
                      placeholder="Date / Période"
                      value={newEvent.date}
                      onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                    />
                    <select
                      value={newEvent.kind}
                      onChange={(e) =>
                        setNewEvent({
                          ...newEvent,
                          kind: e.target.value as 'Événement' | 'Projet prioritaire',
                        })
                      }
                    >
                      <option value="Événement">Événement</option>
                      <option value="Projet prioritaire">Projet prioritaire</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Titre de l’événement ou du projet"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Lieu"
                    value={newEvent.location}
                    onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                  />
                  <button type="submit" className="v12-btn-primary">
                    <Plus size={14} /> Ajouter à l’agenda
                  </button>
                </form>

                {showcase.agendaAndProjects.map((ev) => (
                  <div key={ev.id} className="v12-edit-row">
                    <input
                      type="text"
                      value={ev.date}
                      onChange={(e) => handleUpdateEvent(ev.id, { date: e.target.value })}
                    />
                    <input
                      type="text"
                      value={ev.title}
                      onChange={(e) => handleUpdateEvent(ev.id, { title: e.target.value })}
                    />
                    <input
                      type="text"
                      value={ev.location}
                      onChange={(e) => handleUpdateEvent(ev.id, { location: e.target.value })}
                    />
                    <button
                      type="button"
                      className="v12-icon-del"
                      aria-label="Supprimer cet élément"
                      onClick={() => handleDeleteEvent(ev.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VUE PUBLIQUE PREMIUM DE LA VITRINE TERRITORIALE                       */}
      {/* ===================================================================== */}
      {!adminOpen && (
        <div className="v12-public-stack">
          {/* 1. GRILLE DE 4 KPIs */}
          {showcase.kpis.length > 0 && (
            <div className="v12-kpi-grid">
              {showcase.kpis.map((kpi) => (
                <div key={kpi.id} className="v12-kpi-card">
                  <div className="v12-kpi-label">{kpi.label}</div>
                  <div className="v12-kpi-value">{kpi.value}</div>
                  <div className="v12-kpi-note">{kpi.note}</div>
                </div>
              ))}
            </div>
          )}

          {/* 2. MOT DE L'AUTORITÉ + PRÉSENTATION ÉDITORIALE */}
          {(showcase.authorityMessage || showcase.editorialOverview) && (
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
                    <FileText size={14} /> Portrait & dynamique du territoire
                  </div>
                  <p className="v12-overview-text">{showcase.editorialOverview}</p>
                </div>
              )}
            </div>
          )}

          {/* 3. ONGLETS DE CONTENU VIVANT */}
          <div className="v12-public-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={publicTab === 'all'}
              className={`v12-public-tab ${publicTab === 'all' ? 'active' : ''}`}
              onClick={() => setPublicTab('all')}
            >
              <Compass size={14} /> Portail complet
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={publicTab === 'news'}
              className={`v12-public-tab ${publicTab === 'news' ? 'active' : ''}`}
              onClick={() => setPublicTab('news')}
            >
              <Megaphone size={14} /> Magazine & Dossiers ({showcase.news.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={publicTab === 'observatory'}
              className={`v12-public-tab ${publicTab === 'observatory' ? 'active' : ''}`}
              onClick={() => setPublicTab('observatory')}
            >
              <Sparkles size={14} /> Observatoire & Graphe Éco
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={publicTab === 'services'}
              className={`v12-public-tab ${publicTab === 'services' ? 'active' : ''}`}
              onClick={() => setPublicTab('services')}
            >
              <ShieldCheck size={14} /> Services ({showcase.services.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={publicTab === 'actors'}
              className={`v12-public-tab ${publicTab === 'actors' ? 'active' : ''}`}
              onClick={() => setPublicTab('actors')}
            >
              <Users size={14} /> Acteurs & Lieux ({showcase.actors.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={publicTab === 'agenda'}
              className={`v12-public-tab ${publicTab === 'agenda' ? 'active' : ''}`}
              onClick={() => setPublicTab('agenda')}
            >
              <Calendar size={14} /> Agenda & Projets ({showcase.agendaAndProjects.length})
            </button>
            {directChildren.length > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={publicTab === 'subdivisions'}
                className={`v12-public-tab ${publicTab === 'subdivisions' ? 'active' : ''}`}
                onClick={() => setPublicTab('subdivisions')}
              >
                <Layers size={14} /> Vitrines rattachées ({directChildren.length})
              </button>
            )}
          </div>

          {/* CONTENU DE L'ONGLET ACTIF */}
          {(publicTab === 'all' || publicTab === 'news') && (
            <div className="v12-cards-grid">
              {showcase.news.length === 0 ? (
                <div className="v12-empty-card">
                  Aucune actualité publiée pour l’instant. Cliquez sur <strong>Administrer cette vitrine</strong> pour publier la première annonce.
                </div>
              ) : (
                showcase.news.map((item) => (
                  <article key={item.id} className="v12-content-card">
                    <div className="v12-content-top">
                      <span className="v12-tag-purple">{item.category}</span>
                      <span className="v12-content-date">{item.date}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                  </article>
                ))
              )}
            </div>
          )}

          {(publicTab === 'all' || publicTab === 'observatory') && (
            <div className="v14-obs-stack">
              <div className="v14-obs-banner">
                <div>
                  <span className="v14-obs-kicker">OBSERVATOIRE TERRITORIAL & DATA ROOM · {showcase.levelLabel.toUpperCase()}</span>
                  <h3>Données sourcées, filières & opportunités — {unit.name}</h3>
                  <p>
                    Chaque indicateur affiché sur ce portail distingue les données officielles des estimations terrain administrables. Exportez les données ouvertes ou connectez-vous aux marketplaces verticales liées à ce territoire.
                  </p>
                </div>
                <button type="button" className="v12-btn-primary" onClick={handleDownloadOpenData}>
                  Exporter Open Data (JSON)
                </button>
              </div>

              <div className="v14-graph-card">
                <div className="v14-obs-kicker">GRAPHE TERRITORIAL & ÉCONOMIQUE NENYO</div>
                <h4>Passerelles directes depuis {unit.name} vers les Marketplaces</h4>
                <div className="v14-graph-links">
                  {[
                    { label: 'NENYO Trade', sub: 'Sourcing & Grossistes' },
                    { label: 'NENYO Agro', sub: 'Récoltes & Coopératives' },
                    { label: 'NENYO Industry', sub: 'Machines & Énergie' },
                    { label: 'NENYO Services', sub: 'Ingénierie & BTP' },
                    { label: 'NENYO Logistics', sub: 'Fret & Corridors' },
                    { label: 'NENYO Business', sub: 'Investissement & AO' },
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

          {(publicTab === 'all' || publicTab === 'services') && (
            <div className="v12-cards-grid">
              {showcase.services.length === 0 ? (
                <div className="v12-empty-card">
                  Aucun service affiché. Ajoutez vos guichets et permanences dans <strong>Administrer cette vitrine</strong>.
                </div>
              ) : (
                showcase.services.map((srv) => (
                  <article key={srv.id} className="v12-content-card">
                    <div className="v12-content-top">
                      <span className="v12-tag-green">{srv.channel}</span>
                      <span className="v12-content-date">{srv.schedule}</span>
                    </div>
                    <h3>{srv.title}</h3>
                    <p>{srv.description}</p>
                  </article>
                ))
              )}
            </div>
          )}

          {(publicTab === 'all' || publicTab === 'actors') && (
            <div className="v12-cards-grid">
              {showcase.actors.length === 0 ? (
                <div className="v12-empty-card">
                  Aucun acteur recensé dans cette vitrine. Ajoutez des commerces, coopératives ou structures via <strong>Administrer cette vitrine</strong>.
                </div>
              ) : (
                showcase.actors.map((actor) => (
                  <article key={actor.id} className="v12-content-card">
                    <div className="v12-content-top">
                      <span className="v12-tag-coral">{actor.type}</span>
                      {actor.verified && (
                        <span className="v12-verified-badge">
                          <CheckCircle2 size={13} /> Vérifié
                        </span>
                      )}
                    </div>
                    <h3>{actor.name}</h3>
                    <p>{actor.specialty}</p>
                  </article>
                ))
              )}
            </div>
          )}

          {(publicTab === 'all' || publicTab === 'agenda') && (
            <div className="v12-cards-grid">
              {showcase.agendaAndProjects.length === 0 ? (
                <div className="v12-empty-card">
                  Aucun événement ou projet inscrit à l’agenda. Utilisez <strong>Administrer cette vitrine</strong> pour planifier vos prochaines dates.
                </div>
              ) : (
                showcase.agendaAndProjects.map((ev) => (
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
                ))
              )}
            </div>
          )}

          {(publicTab === 'all' || publicTab === 'subdivisions') && directChildren.length > 0 && (
            <div className="v12-subdivisions-grid">
              {directChildren.map((child) => (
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
                  <span className="v12-subdivision-cta">Ouvrir la vitrine →</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
