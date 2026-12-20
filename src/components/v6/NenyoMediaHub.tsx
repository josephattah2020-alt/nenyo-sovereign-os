import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Headphones,
  Mic,
  Play,
  Radio,
  Send,
  Square,
  Tv,
} from 'lucide-react';
import { fetchFromSupabaseTable, persistToSupabaseTable } from '../../services/supabaseClient';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { PublicationComments } from './PublicationComments';

export interface MediaReportItem {
  id: string;
  territoryId: string;
  territoryName: string;
  mediaType: 'radioreporter' | 'podcast' | 'webradio' | 'webtv' | 'archive';
  title: string;
  reporterName: string;
  languageTag: string;
  summary: string;
  contentState: 'modele' | 'brouillon' | 'demo' | 'verifie';
  createdAt: string;
}

const DEFAULT_MEDIA_ITEMS: MediaReportItem[] = [
  {
    id: 'med-radio-1',
    territoryId: 'tg-danyi',
    territoryName: 'Préfecture de Danyi',
    mediaType: 'webradio',
    title: 'WebRadio NENYO — Direct Plateau de Danyi & Chroniques Rurales',
    reporterName: 'Rédaction Communautaire Danyi',
    languageTag: 'FR / Ewe',
    summary: 'Flux éditorial communautaire : météo agricole, prix des marchés hebdomadaires, annonces villageoises et rendez-vous diaspora.',
    contentState: 'modele',
    createdAt: '2026-12-18',
  },
  {
    id: 'med-tv-1',
    territoryId: 'tg-danyi-wetrope',
    territoryName: 'Danyi-Wétropé (Canton d’Atigba)',
    mediaType: 'webtv',
    title: 'WebTV Reportage : Enjeux scolaires & réhabilitation de l’EPP Danyi-Wétropé',
    reporterName: 'Équipe RadioReporter Danyi 1',
    languageTag: 'FR',
    summary: 'Dossier terrain documentant l’état des salles de classe, le nombre d’élèves bénéficiaires et les besoins chiffrés soumis à la diaspora.',
    contentState: 'verifie',
    createdAt: '2026-12-16',
  },
  {
    id: 'med-pod-1',
    territoryId: 'tg-plateaux',
    territoryName: 'Région des Plateaux',
    mediaType: 'podcast',
    title: 'Podcast Filières : Structurer le Café Robusta d’altitude pour la ZLECAf',
    reporterName: 'Studio NENYO Économie',
    languageTag: 'FR / EN',
    summary: 'Épisode de 18 min avec les coopératives de Danyi et du Kloto sur le séchage sur claies, le grade export et la traçabilité parcellaire.',
    contentState: 'modele',
    createdAt: '2026-12-14',
  },
];

const MEDIA_STORAGE_KEY = 'nenyo_v17_media_reports';

interface NenyoMediaHubProps {
  territoryId: string;
  territoryName: string;
}

export const NenyoMediaHub: React.FC<NenyoMediaHubProps> = ({
  territoryId,
  territoryName,
}) => {
  const [tab, setTab] = useState<'all' | 'webradio' | 'webtv' | 'podcast' | 'radioreporter'>('all');
  const [isRadioPlaying, setIsRadioPlaying] = useState(false);
  const [reports, setReports] = useState<MediaReportItem[]>(() => {
    try {
      const parsed = readLocalCache<MediaReportItem[]>(MEDIA_STORAGE_KEY);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      // ignore
    }
    return DEFAULT_MEDIA_ITEMS;
  });
  const [form, setForm] = useState({
    title: '',
    reporterName: '',
    languageTag: 'FR',
    summary: '',
  });
  const [toast, setToast] = useState<string | null>(null);
  const [cloudSynced, setCloudSynced] = useState(false);

  // Real Supabase cloud hydration on mount
  useEffect(() => {
    let active = true;
    void fetchFromSupabaseTable<Record<string, unknown>>('community_media_reports', '?order=created_at.desc&limit=25').then(
      (rows) => {
        if (!active || !rows || rows.length === 0) return;
        const mapped: MediaReportItem[] = rows.map((r, i) => ({
          id: String(r.id ?? `cloud-med-${i}`),
          territoryId: String(r.territory_id || territoryId),
          territoryName: String(r.territory_name || territoryName),
          mediaType: (r.media_type as MediaReportItem['mediaType']) || 'radioreporter',
          title: String(r.title || ''),
          reporterName: String(r.reporter_name || 'Correspondant local'),
          languageTag: String(r.language_tag || 'FR'),
          summary: String(r.summary || ''),
          contentState: (r.content_state as MediaReportItem['contentState']) || 'brouillon',
          createdAt: String(r.created_at || new Date().toISOString()).slice(0, 10),
        }));
        setReports(mapped);
        setCloudSynced(true);
      }
    );
    return () => {
      active = false;
    };
  }, [territoryId, territoryName]);

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.reporterName.trim()) return;
    const item: MediaReportItem = {
      id: `rr-${Date.now()}`,
      territoryId,
      territoryName,
      mediaType: 'radioreporter',
      title: form.title.trim(),
      reporterName: form.reporterName.trim(),
      languageTag: form.languageTag,
      summary: form.summary.trim() || 'Reportage citoyen soumis pour validation éditoriale.',
      contentState: 'brouillon',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const next = [item, ...reports];
    setReports(next);
    try {
      writeLocalCache(MEDIA_STORAGE_KEY, next);
    } catch {
      // ignore
    }
    const res = await persistToSupabaseTable('community_media_reports', {
      territory_id: item.territoryId,
      territory_name: item.territoryName,
      media_type: item.mediaType,
      title: item.title,
      reporter_name: item.reporterName,
      language_tag: item.languageTag,
      summary: item.summary,
      content_state: 'brouillon',
    });
    setForm({ title: '', reporterName: '', languageTag: 'FR', summary: '' });
    setToast(
      res.ok
        ? 'Reportage RadioReporter envoyé dans Supabase (statut : Brouillon à valider).'
        : 'Reportage enregistré localement (synchronisé dès reconnexion Supabase).'
    );
    setTimeout(() => setToast(null), 3500);
  };

  const userPoints = reports.filter((r) => r.mediaType === 'radioreporter').length * 25 + 50;
  const badgeTier = userPoints >= 125 ? 'Ambassadeur Territoire' : userPoints >= 75 ? 'Correspondant Actif' : 'Contributeur Vérifié';

  const visibleItems = tab === 'all' ? reports : reports.filter((r) => r.mediaType === tab);

  return (
    <div className="v17-media-root">
      {/* HEADER WEBRADIO + GAMIFICATION */}
      <div className="v17-media-banner">
        <div>
          <span className="v17-media-kicker">
            <Radio size={13} /> MÉDIAS COMMUNAUTAIRES NENYO {cloudSynced ? '· CLOUD SYNC' : ''}
          </span>
          <h3>WebRadio, WebTV, Podcasts & RadioReporter — {territoryName}</h3>
          <p>Valorisation de la vie locale, archives culturelles, langues et reportages terrain de la diaspora.</p>
        </div>
        <div className="v17-gamif-pill">
          <Award size={16} />
          <div>
            <strong>{userPoints} pts · {badgeTier}</strong>
            <span>Reconnaissance citoyenne</span>
          </div>
        </div>
      </div>

      {/* LECTEUR WEBRADIO */}
      <div className="v17-radio-deck">
        <div className="v17-radio-info">
          <span className={`v17-onair-dot ${isRadioPlaying ? 'live' : ''}`} />
          <div>
            <strong>NENYO WebRadio · Plateau de Danyi</strong>
            <span>{isRadioPlaying ? 'Écoute active — Flux communautaire simulé (prêt pour URL Icecast/HLS)' : 'En pause — Connectez un flux Icecast/HLS officiel dans Integration Hub'}</span>
          </div>
        </div>
        <button
          type="button"
          className={`v17-radio-btn ${isRadioPlaying ? 'stop' : ''}`}
          onClick={() => setIsRadioPlaying((v) => !v)}
        >
          {isRadioPlaying ? <Square size={14} /> : <Play size={14} />}
          {isRadioPlaying ? 'Arrêter' : 'Écouter'}
        </button>
      </div>

      {/* ONGLETS */}
      <div className="v14-cat-pills">
        {[
          { id: 'all', label: `Tout (${reports.length})` },
          { id: 'webradio', label: 'WebRadio' },
          { id: 'webtv', label: 'WebTV' },
          { id: 'podcast', label: 'Podcasts' },
          { id: 'radioreporter', label: 'RadioReporter (Soumettre)' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            className={`v14-cat-pill ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id as typeof tab)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {toast && (
        <div className="v14-toast">
          <CheckCircle2 size={15} />
          <span>{toast}</span>
        </div>
      )}

      {/* FORMULAIRE RADIOREPORTER */}
      {tab === 'radioreporter' && (
        <form className="v12-add-form-vertical" onSubmit={submitReport}>
          <strong><Mic size={14} /> Soumettre un reportage terrain (RadioReporter)</strong>
          <div className="v12-add-form-row">
            <input
              type="text"
              required
              placeholder="Titre du reportage ou alerte locale *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <input
              type="text"
              required
              placeholder="Votre nom / Collectif *"
              value={form.reporterName}
              onChange={(e) => setForm({ ...form, reporterName: e.target.value })}
            />
            <select
              value={form.languageTag}
              onChange={(e) => setForm({ ...form, languageTag: e.target.value })}
              style={{ maxWidth: 110 }}
            >
              <option value="FR">FR</option>
              <option value="EN">EN</option>
              <option value="PT">PT</option>
              <option value="ES">ES</option>
              <option value="AR">AR</option>
            </select>
          </div>
          <textarea
            rows={2}
            placeholder="Résumé factuel, lieu exact, témoignages..."
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
          />
          <button type="submit" className="v12-btn-primary">
            <Send size={14} /> Envoyer en Brouillon (+25 pts)
          </button>
        </form>
      )}

      {/* LISTE DES MÉDIAS */}
      <div className="v12-cards-grid">
        {visibleItems.map((m) => {
          const mediaImg =
            m.mediaType === 'webtv'
              ? '/images/epp-danyi-wetrope.jpg'
              : m.mediaType === 'podcast'
              ? '/images/promo-agri.jpg'
              : '/images/danyi-hero-plateau.jpg';
          return (
            <article key={m.id} className="v12-content-card">
              <img src={mediaImg} alt={m.title} className="v273-card-media" loading="lazy" />
              <div className="v12-content-top">
                <span className="v12-tag-purple" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  {m.mediaType === 'webtv' ? <Tv size={12} /> : m.mediaType === 'podcast' ? <Headphones size={12} /> : <Radio size={12} />}
                  {m.mediaType.toUpperCase()} · {m.languageTag}
                </span>
                <span className="v17-state-badge" data-state={m.contentState}>
                  {m.contentState === 'verifie' ? 'Vérifié' : m.contentState === 'brouillon' ? 'Brouillon' : m.contentState === 'demo' ? 'Démo' : 'Modèle'}
                </span>
              </div>
              <h3>{m.title}</h3>
              <p>{m.summary}</p>
              <div style={{ fontSize: '0.74rem', color: '#77718E', marginTop: 'auto' }}>
                {m.reporterName} · {m.createdAt}
              </div>
              <div className="v273-card-actions">
                <button
                  type="button"
                  className="v273-action-btn primary"
                  onClick={() => {
                    if (m.mediaType === 'webradio') {
                      setIsRadioPlaying(true);
                      setToast(`Écoute lancée : ${m.title}`);
                    } else {
                      setToast(`Flux « ${m.title} » prêt (connectez l’URL vidéo/audio officielle dans Integration Hub).`);
                    }
                    setTimeout(() => setToast(null), 3500);
                  }}
                >
                  {m.mediaType === 'webtv' ? <Tv size={12} /> : m.mediaType === 'podcast' ? <Headphones size={12} /> : <Radio size={12} />}
                  {m.mediaType === 'webtv' ? 'Regarder' : 'Écouter'}
                </button>
                <button
                  type="button"
                  className="v273-action-btn"
                  onClick={() => {
                    const txt = `${m.title} — ${m.summary}`;
                    if (typeof navigator !== 'undefined' && navigator.share) {
                      navigator.share({ title: m.title, text: txt, url: window.location.href }).catch(() => {});
                    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
                      navigator.clipboard.writeText(`${txt} (${window.location.href})`).catch(() => {});
                      setToast('Lien de la publication copié !');
                      setTimeout(() => setToast(null), 2500);
                    }
                  }}
                >
                  Partager
                </button>
              </div>
              <PublicationComments itemId={`media-${m.id}`} title={m.title} />
            </article>
          );
        })}
      </div>
    </div>
  );
};
