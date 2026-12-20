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
import { ContentTrustBadge } from './ContentTrustBadge';

interface PortalBlockPreset {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  ctaLabel: string;
  targetPath: string;
  image: string;
  eyebrow: string;
  enabled: boolean;
}

interface TerritorialLevelLayoutProps {
  unit: AdministrativeUnit;
  childrenCount: number;
  canEdit?: boolean;
}

function buildPresets(unit: AdministrativeUnit, tier: LayoutTier, childrenCount: number): PortalBlockPreset[] {
  if (tier === 'macro') {
    return [
      {
        id: 'macro-observatory',
        eyebrow: 'Économie & échanges',
        title: `${unit.name} connecté aux grands marchés africains`,
        subtitle: 'Catalogue fédéré & sourcing direct',
        body: `Un écosystème unifié qui relie ${childrenCount} territoires et met en relation producteurs, commerçants et acheteurs professionnels.`,
        ctaLabel: 'Explorer Products',
        targetPath: '/markets/products',
        image: '/images/og-nenyo.jpg',
        enabled: true,
      },
      {
        id: 'macro-corridors',
        eyebrow: 'Filières agricoles',
        title: 'Valoriser les récoltes et les coopératives',
        subtitle: 'Lots de terroir prêts pour l’export',
        body: 'Café, cacao, céréales et transformations locales présentés avec prix par palier et mise en relation directe.',
        ctaLabel: 'Ouvrir Agri',
        targetPath: '/markets/agri',
        image: '/images/promo-agri.jpg',
        enabled: true,
      },
      {
        id: 'macro-tourism',
        eyebrow: 'Attractivité & patrimoine',
        title: 'Découvrir les destinations et savoir-faire',
        subtitle: 'Circuits, accueil & culture',
        body: 'Mettez en lumière les paysages, artisans et initiatives locales pour attirer visiteurs et diaspora.',
        ctaLabel: 'Voir Tourism',
        targetPath: '/markets/tourism',
        image: '/images/promo-tourism.jpg',
        enabled: true,
      },
    ];
  }
  if (tier === 'hub') {
    return [
      {
        id: 'hub-market',
        eyebrow: 'Place de marché locale',
        title: `Le dynamisme économique de ${unit.name}`,
        subtitle: 'Producteurs, artisans & commerçants réunis',
        body: 'Achetez directement auprès des acteurs du territoire ou publiez vos produits en quelques minutes grâce à l’assistant vendeur.',
        ctaLabel: 'Découvrir le marché',
        targetPath: '/markets/products',
        image: '/images/danyi-marche.jpg',
        enabled: true,
      },
      {
        id: 'hub-agri',
        eyebrow: 'Terroir & récoltes',
        title: 'Filières agricoles & coopératives',
        subtitle: `Réseau de ${childrenCount} sous-territoires`,
        body: 'Consultez les récoltes disponibles, les commandes groupées et les débouchés pour mieux rémunérer les producteurs.',
        ctaLabel: 'Voir les lots Agri',
        targetPath: '/markets/agri',
        image: '/images/promo-agri.jpg',
        enabled: true,
      },
      {
        id: 'hub-tourism',
        eyebrow: 'Tourisme & découverte',
        title: 'Patrimoine vivant et initiatives locales',
        subtitle: 'Sites naturels, accueil & projets',
        body: 'Explorez les lieux emblématiques, hébergements et acteurs qui font rayonner la région.',
        ctaLabel: 'Explorer Tourism',
        targetPath: '/markets/tourism',
        image: '/images/promo-tourism.jpg',
        enabled: true,
      },
    ];
  }
  return [
    {
      id: 'local-village',
      eyebrow: 'Vie du territoire',
      title: `Bienvenue à ${unit.name}`,
      subtitle: 'Produits locaux, services & entraide',
      body: 'Tout ce qui fait vivre la localité réuni en un seul endroit : commerces de proximité, projets communautaires et actualités utiles.',
      ctaLabel: 'Voir les produits locaux',
      targetPath: '/markets/products',
      image: '/images/danyi-village.jpg',
      enabled: true,
    },
    {
      id: 'local-agri',
      eyebrow: 'Récoltes & savoir-faire',
      title: 'Vendre directement depuis le village',
      subtitle: 'Sans intermédiaires inutiles',
      body: 'Les habitants, agriculteurs et artisans présentent leurs offres et touchent des clients au-delà de leur commune.',
      ctaLabel: 'Ouvrir Agri',
      targetPath: '/markets/agri',
      image: '/images/promo-agri.jpg',
      enabled: true,
    },
    {
      id: 'local-services',
      eyebrow: 'Services de proximité',
      title: 'Marché hebdomadaire & métiers locaux',
      subtitle: 'Contacts rapides et prestations',
      body: 'Retrouvez les artisans, transporteurs, techniciens et services disponibles autour de vous.',
      ctaLabel: 'Voir Services',
      targetPath: '/markets/services',
      image: '/images/danyi-marche.jpg',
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
  const initialPresets = buildPresets(unit, tier, childrenCount);
  const [blocks, setBlocks] = useState<PortalBlockPreset[]>(initialPresets);
  const [source, setSource] = useState<'supabase' | 'local-fallback'>('local-fallback');
  const [adminEdit, setAdminEdit] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setBlocks(buildPresets(unit, tier, childrenCount));
    let active = true;
    loadCollection<PortalBlockPreset>('contents', `nenyo_v24_layout_${unit.id}`, initialPresets).then((res) => {
      if (!active) return;
      if (Array.isArray(res.data) && res.data.length > 0 && 'ctaLabel' in res.data[0]) {
        const merged = res.data.map((item, idx) => ({
          ...initialPresets[idx % initialPresets.length],
          ...item,
          image: item.image || initialPresets[idx % initialPresets.length].image,
          eyebrow: item.eyebrow || initialPresets[idx % initialPresets.length].eyebrow,
          subtitle: item.subtitle || initialPresets[idx % initialPresets.length].subtitle,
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

  const TierIcon = tier === 'macro' ? Globe2 : tier === 'hub' ? Building2 : MapPin;
  const visibleBlocks = canEdit && adminEdit ? blocks : blocks.filter((b) => b.enabled);
  const sectionTitle =
    tier === 'macro'
      ? `Un écosystème vivant à l’échelle de ${unit.name}`
      : tier === 'hub'
      ? `Découvrir, produire et entreprendre — ${unit.name}`
      : `Au cœur de la vie locale à ${unit.name}`;

  const [leadBlock, ...secondaryBlocks] = visibleBlocks;

  return (
    <section className={`v26-editorial-shell tier-${tier}`} aria-label={sectionTitle}>
      <div className="v26-editorial-head">
        <div>
          <span className="v26-editorial-kicker">
            <TierIcon size={13} /> {unit.levelLabel} · {unit.name}
          </span>
          <h2>{sectionTitle}</h2>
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

      {leadBlock && (
        <div className={`v26-bento-grid layout-${tier}`}>
          <article className={`v26-story-card is-lead ${leadBlock.enabled ? '' : 'is-muted'}`}>
            <img src={leadBlock.image} alt={leadBlock.title} loading="eager" />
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
              <button type="button" className="v26-story-cta" onClick={() => navigate(leadBlock.targetPath)}>
                {leadBlock.ctaLabel} <ArrowRight size={15} />
              </button>
            </div>
          </article>

          <div className="v26-bento-side">
            {secondaryBlocks.map((b) => (
              <article key={b.id} className={`v26-story-card is-compact ${b.enabled ? '' : 'is-muted'}`}>
                <img src={b.image} alt={b.title} loading="lazy" />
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
                  <button type="button" className="v26-story-cta secondary" onClick={() => navigate(b.targetPath)}>
                    {b.ctaLabel} <ArrowRight size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <div className="v26-quick-stats">
        <div>
          <Layers size={16} />
          <span><strong>{childrenCount}</strong> {childrenCount > 1 ? 'territoires reliés' : 'territoire relié'}</span>
        </div>
        <div>
          <Store size={16} />
          <span><strong>12</strong> marchés connectés</span>
        </div>
        <div>
          <Users size={16} />
          <span>Accès direct habitants &amp; diaspora</span>
        </div>
        <div>
          <Sparkles size={16} />
          <span>Assistant vendeur intégré</span>
        </div>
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
