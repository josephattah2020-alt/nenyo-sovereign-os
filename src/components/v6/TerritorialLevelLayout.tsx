import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Database,
  Globe2,
  Layers,
  MapPin,
  Save,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import { AdministrativeUnit } from '../../types/nenyo';
import { loadCollection, saveRecord } from '../../services/dataRepository';
import { resolveLayoutForUnit } from '../../architecture/referentielV2';
import type { PortalTier as LayoutTier } from '../../architecture/referentielV2';
import { getVerifiedPackForUnit } from '../../data/verifiedTerritorialMediaPack';
import { ContentTrustBadge } from './ContentTrustBadge';
import { SponsoredAdSlot } from './SponsoredAdSlot';
import { TerritorialScaleHeaderBanner } from './TerritorialScaleProfiles';
import { fetchFromSupabaseTable } from '../../services/supabaseClient';
import { readLocalCache } from '../../services/dataRepository';

interface PortalBlockPreset {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  ctaLabel: string;
  targetPath: string;
  image: string;
  fallbackImage: string;
  credit: string;
  eyebrow: string;
  enabled: boolean;
}

interface TerritorialLevelLayoutProps {
  unit: AdministrativeUnit;
  childrenCount: number;
  canEdit?: boolean;
}

function buildPresets(unit: AdministrativeUnit, tier: LayoutTier): PortalBlockPreset[] {
  const pack = getVerifiedPackForUnit(unit);
  const [s0, s1, s2] = pack.slides;

  if (tier === 'macro') {
    return [
      {
        id: 'macro-lead',
        eyebrow: pack.badge,
        title: s0.title,
        subtitle: s0.subtitle,
        body: s0.subtitle,
        ctaLabel: 'Explorer Products',
        targetPath: '/markets/products',
        image: s0.url,
        fallbackImage: s0.fallbackUrl,
        credit: s0.credit,
        enabled: true,
      },
      {
        id: 'macro-second',
        eyebrow: 'Patrimoine & rayonnement',
        title: s1.title,
        subtitle: s1.subtitle,
        body: s1.subtitle,
        ctaLabel: 'Voir Tourism',
        targetPath: '/markets/tourism',
        image: s1.url,
        fallbackImage: s1.fallbackUrl,
        credit: s1.credit,
        enabled: true,
      },
      {
        id: 'macro-third',
        eyebrow: 'Filières agricoles',
        title: s2.title,
        subtitle: s2.subtitle,
        body: s2.subtitle,
        ctaLabel: 'Ouvrir Agri',
        targetPath: '/markets/agri',
        image: s2.url,
        fallbackImage: s2.fallbackUrl,
        credit: s2.credit,
        enabled: true,
      },
    ];
  }

  return [
    {
      id: `${tier}-lead`,
      eyebrow: pack.badge,
      title: s0.title,
      subtitle: s0.subtitle,
      body: s0.subtitle,
      ctaLabel: tier === 'hub' ? 'Découvrir le marché' : 'Voir les produits locaux',
      targetPath: '/markets/products',
      image: s0.url,
      fallbackImage: s0.fallbackUrl,
      credit: s0.credit,
      enabled: true,
    },
    {
      id: `${tier}-second`,
      eyebrow: 'Terroir & économie',
      title: s1.title,
      subtitle: s1.subtitle,
      body: s1.subtitle,
      ctaLabel: 'Voir les lots Agri',
      targetPath: '/markets/agri',
      image: s1.url,
      fallbackImage: s1.fallbackUrl,
      credit: s1.credit,
      enabled: true,
    },
    {
      id: `${tier}-third`,
      eyebrow: 'Découverte & services',
      title: s2.title,
      subtitle: s2.subtitle,
      body: s2.subtitle,
      ctaLabel: tier === 'hub' ? 'Explorer Tourism' : 'Voir Services',
      targetPath: tier === 'hub' ? '/markets/tourism' : '/markets/services',
      image: s2.url,
      fallbackImage: s2.fallbackUrl,
      credit: s2.credit,
      enabled: true,
    },
  ];
}

export const TerritorialLevelLayout: React.FC<TerritorialLevelLayoutProps> = ({
  unit,
  childrenCount,
  canEdit = false,
}) => {
  const layoutMeta = resolveLayoutForUnit(unit.levelCode);
  const tier = layoutMeta.tier;
  const pack = getVerifiedPackForUnit(unit);
  const initialPresets = buildPresets(unit, tier);
  const [blocks, setBlocks] = useState<PortalBlockPreset[]>(initialPresets);
  const [source, setSource] = useState<'supabase' | 'local-fallback'>('local-fallback');
  const [adminEdit, setAdminEdit] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const fresh = buildPresets(unit, tier);
    setBlocks(fresh);
    let active = true;
    loadCollection<PortalBlockPreset>('contents', `nenyo_v24_layout_${unit.id}`, fresh).then((res) => {
      if (!active) return;
      if (Array.isArray(res.data) && res.data.length > 0 && 'ctaLabel' in res.data[0]) {
        const merged = res.data.map((item, idx) => ({
          ...fresh[idx % fresh.length],
          ...item,
          image: item.image || fresh[idx % fresh.length].image,
          fallbackImage: item.fallbackImage || fresh[idx % fresh.length].fallbackImage,
          credit: item.credit || fresh[idx % fresh.length].credit,
          eyebrow: item.eyebrow || fresh[idx % fresh.length].eyebrow,
          subtitle: item.subtitle || fresh[idx % fresh.length].subtitle,
        }));
        setBlocks(merged);
      }
      setSource(res.source);
    });
    return () => {
      active = false;
    };
  }, [unit.id, tier, childrenCount]);

  const navigate = (path: string) => {
    if (path.startsWith('/#/')) {
      window.location.hash = path.slice(1);
      return;
    }
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const toggleBlock = (id: string) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, enabled: !b.enabled } : b)));
  };

  const saveLayoutPreset = async () => {
    const res = await saveRecord('contents', `nenyo_v24_layout_${unit.id}`, {
      territory_id: unit.id,
      content_type: 'portal_layout_preset',
      title: `Configuration ${tier} — ${unit.name}`,
      body: JSON.stringify(blocks),
      status: 'published',
    });
    setSource(res.source);
    setNotice(
      res.savedRemote
        ? 'Configuration publiée et synchronisée.'
        : 'Configuration enregistrée sur cet appareil (en attente de synchronisation).'
    );
    setTimeout(() => setNotice(null), 3500);
  };

  const [blueprintActiveCount, setBlueprintActiveCount] = React.useState<number | null>(null);
  React.useEffect(() => {
    let alive = true;
    const syncBlueprint = async () => {
      const localBp = readLocalCache<Array<{ visible?: boolean; archived?: boolean }>>(`nenyo_v31_blueprint_${unit.id}`);
      if (Array.isArray(localBp) && alive) {
        setBlueprintActiveCount(localBp.filter((b) => b.visible !== false && !b.archived).length);
      }
      const rows = await fetchFromSupabaseTable<{ blocks_json?: Array<{ visible?: boolean; archived?: boolean }>; workflow_status?: string }>(
        'nenyo_portal_blueprints',
        `?select=blocks_json,workflow_status&territory_id=eq.${encodeURIComponent(unit.id)}&order=updated_at.desc&limit=1`
      );
      if (alive && Array.isArray(rows) && rows[0] && Array.isArray(rows[0].blocks_json)) {
        setBlueprintActiveCount(rows[0].blocks_json.filter((b) => b.visible !== false && !b.archived).length);
      }
    };
    void syncBlueprint();
    const onBp = () => void syncBlueprint();
    window.addEventListener('nenyo:blueprint-updated', onBp);
    return () => {
      alive = false;
      window.removeEventListener('nenyo:blueprint-updated', onBp);
    };
  }, [unit.id]);

  const TierIcon = tier === 'macro' ? Globe2 : tier === 'hub' ? Building2 : MapPin;
  const visibleBlocks = canEdit && adminEdit ? blocks : blocks.filter((b) => b.enabled);
  const [leadBlock, ...secondaryBlocks] = visibleBlocks;

  return (
    <section className={`v26-editorial-shell tier-${tier}`} aria-label={pack.headline}>
      <TerritorialScaleHeaderBanner levelCode={unit.levelCode} territoryName={unit.name} onQuickNavigate={navigate} />
      <div className="v26-editorial-head">
        <div>
          <span className="v26-editorial-kicker">
            <TierIcon size={13} /> {pack.badge}
          </span>
          <h2>{pack.headline}</h2>
        </div>

        {canEdit && (
          <div className="v26-admin-strip">
            <ContentTrustBadge kind={source === 'supabase' ? 'verifie' : 'modele'} compact />
            <span className="v26-admin-code">
              <Database size={11} /> {layoutMeta.layoutId} · {layoutMeta.templateCode}
            </span>
            <button type="button" className="v26-admin-btn" onClick={() => setAdminEdit((v) => !v)}>
              {adminEdit ? 'Fermer l’édition' : 'Gérer les blocs'}
            </button>
          </div>
        )}
      </div>

      {/* Chiffres & repères officiels vérifiés */}
      <div className="v262-stats-row">
        {pack.stats.map((st) => (
          <div key={st.label} className="v262-stat-card">
            <span className="v262-stat-label">{st.label}</span>
            <strong className="v262-stat-val">{st.value}</strong>
            {st.source && <small className="v262-stat-src">{st.source}</small>}
          </div>
        ))}
      </div>

      {/* Bento éditorial photo plein cadre avec repli local hors-ligne */}
      {leadBlock && (
        <div className={`v26-bento-grid layout-${tier}`}>
          <article className={`v26-story-card is-lead ${leadBlock.enabled ? '' : 'is-muted'}`}>
            <img
              src={leadBlock.image}
              alt={leadBlock.title}
              loading="eager"
              onError={(e) => {
                const img = e.currentTarget;
                if (img.src.indexOf(leadBlock.fallbackImage) === -1) {
                  img.src = leadBlock.fallbackImage;
                }
              }}
            />
            <div className="v26-story-scrim" />
            <div className="v26-story-content">
              <div className="v26-story-top">
                <span className="v26-story-eyebrow">{leadBlock.eyebrow}</span>
                {canEdit && adminEdit && (
                  <button type="button" className="v26-toggle-chip" onClick={() => toggleBlock(leadBlock.id)}>
                    {leadBlock.enabled ? 'Masquer' : 'Afficher'}
                  </button>
                )}
              </div>
              <h3>{leadBlock.title}</h3>
              <p className="v26-story-sub">{leadBlock.body}</p>
              <div className="v262-card-foot">
                <button type="button" className="v26-story-cta" onClick={() => navigate(leadBlock.targetPath)}>
                  {leadBlock.ctaLabel} <ArrowRight size={15} />
                </button>
                <span className="v262-credit">Photo : {leadBlock.credit}</span>
              </div>
            </div>
          </article>

          <div className="v26-bento-side">
            {secondaryBlocks.map((b) => (
              <article key={b.id} className={`v26-story-card is-compact ${b.enabled ? '' : 'is-muted'}`}>
                <img
                  src={b.image}
                  alt={b.title}
                  loading="lazy"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src.indexOf(b.fallbackImage) === -1) {
                      img.src = b.fallbackImage;
                    }
                  }}
                />
                <div className="v26-story-scrim" />
                <div className="v26-story-content">
                  <div className="v26-story-top">
                    <span className="v26-story-eyebrow">{b.eyebrow}</span>
                    {canEdit && adminEdit && (
                      <button type="button" className="v26-toggle-chip" onClick={() => toggleBlock(b.id)}>
                        {b.enabled ? 'Masquer' : 'Afficher'}
                      </button>
                    )}
                  </div>
                  <h3>{b.title}</h3>
                  <p className="v26-story-sub">{b.subtitle}</p>
                  <div className="v262-card-foot">
                    <button type="button" className="v26-story-cta secondary" onClick={() => navigate(b.targetPath)}>
                      {b.ctaLabel} <ArrowRight size={14} />
                    </button>
                    <span className="v262-credit">{b.credit}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {blueprintActiveCount !== null && (
        <div style={{ fontSize: '0.7rem', color: '#0f766e', fontWeight: 600, marginTop: 8 }}>
          Blueprint éditorial synchronisé : {blueprintActiveCount} bloc(s) actif(s)
        </div>
      )}

      {/* Moteur publicitaire éthique réel (campagnes actives depuis nenyo_ad_campaigns) */}
      <SponsoredAdSlot placement="editorial_banner" territoryScope={unit.name} />

      {/* Filières & atouts phares (interactifs : ouvrent la verticale correspondante) */}
      <div className="v262-sectors-bar">
        <span className="v262-sectors-title">Atouts &amp; filières :</span>
        {pack.flagshipSectors.map((sector) => {
          const s = sector.toLowerCase();
          const target =
            s.includes('café') || s.includes('cacao') || s.includes('agri')
              ? '/markets/agri'
              : s.includes('logist') || s.includes('port')
              ? '/markets/logistics'
              : s.includes('touris') || s.includes('éco')
              ? '/markets/tourism'
              : s.includes('service')
              ? '/markets/services'
              : '/markets/products';
          return (
            <button
              key={sector}
              type="button"
              className="v262-sector-chip"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(target)}
            >
              {sector} →
            </button>
          );
        })}
      </div>

      {/* Cartes interactives (remplacent les blocs statiques) */}
      <div className="v26-quick-stats">
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('statistiques-observatoire');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            else navigate('/observatory');
          }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', color: 'inherit', font: 'inherit', textAlign: 'left' }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Layers size={16} />
            <span><strong>{childrenCount}</strong> {childrenCount > 1 ? 'territoires reliés' : 'territoire relié'}</span>
          </span>
          <ArrowRight size={14} />
        </button>
        <button
          type="button"
          onClick={() => navigate('/markets')}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', color: 'inherit', font: 'inherit', textAlign: 'left' }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Store size={16} />
            <span><strong>12</strong> marchés connectés</span>
          </span>
          <ArrowRight size={14} />
        </button>
        <button
          type="button"
          onClick={() => navigate('/directory')}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', color: 'inherit', font: 'inherit', textAlign: 'left' }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={16} />
            <span>Habitants, Généalogie &amp; Diaspora</span>
          </span>
          <ArrowRight size={14} />
        </button>
        <button
          type="button"
          onClick={() => navigate('/account')}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', color: 'inherit', font: 'inherit', textAlign: 'left' }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={16} />
            <span>Espaces par profil (13) &amp; Support</span>
          </span>
          <ArrowRight size={14} />
        </button>
      </div>

      {canEdit && adminEdit && (
        <div className="v24-save-bar">
          <button type="button" className="v22-submit-btn" onClick={saveLayoutPreset}>
            <Save size={14} /> Enregistrer cette vitrine ({unit.name})
          </button>
        </div>
      )}

      {notice && (
        <p className="v22-status-note" style={{ marginTop: 10 }}>
          <CheckCircle2 size={14} /> {notice}
        </p>
      )}
    </section>
  );
};
