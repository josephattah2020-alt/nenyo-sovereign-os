import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Compass,
  Database,
  Globe2,
  Layers,
  MapPin,
  Save,
  ShoppingBag,
  Sparkles,
  Sprout,
  Users,
} from 'lucide-react';
import { AdministrativeUnit } from '../../types/nenyo';
import { loadCollection, saveRecord } from '../../services/dataRepository';
import { resolveLayoutForUnit } from '../../architecture/referentielV2';
import { ContentTrustBadge } from './ContentTrustBadge';

interface PortalBlockPreset {
  id: string;
  title: string;
  body: string;
  ctaLabel: string;
  targetPath: string;
  enabled: boolean;
}

interface TerritorialLevelLayoutProps {
  unit: AdministrativeUnit;
  childrenCount: number;
  canEdit?: boolean;
}

import type { PortalTier as LayoutTier } from '../../architecture/referentielV2';

function buildPresets(unit: AdministrativeUnit, tier: LayoutTier, childrenCount: number): PortalBlockPreset[] {
  if (tier === 'macro') {
    return [
      {
        id: 'macro-observatory',
        title: `Observatoire macro — ${unit.name}`,
        body: `Suivi consolidé des échanges, indicateurs territoriaux et ${childrenCount} entités fédérées reliées.`,
        ctaLabel: 'Ouvrir les marchés',
        targetPath: '/markets/products',
        enabled: true,
      },
      {
        id: 'macro-corridors',
        title: 'Corridors commerciaux & export B2B',
        body: 'Produits agricoles et manufacturés mutualisés vers les pôles régionaux et ports africains.',
        ctaLabel: 'Voir Products & Agri',
        targetPath: '/markets/agri',
        enabled: true,
      },
      {
        id: 'macro-governance',
        title: 'Cadre de gouvernance & transparence',
        body: 'Publication vérifiée des programmes, budgets ouverts et partenaires techniques.',
        ctaLabel: 'Voir Projets',
        targetPath: '/#/projects',
        enabled: true,
      },
    ];
  }
  if (tier === 'hub') {
    return [
      {
        id: 'hub-market',
        title: `Pôle vendeurs & coopératives — ${unit.name}`,
        body: 'Mise en avant prioritaire des producteurs locaux, artisans et commerçants avec fiches modernes assistées par IA.',
        ctaLabel: 'Vendre sur Products',
        targetPath: '/markets/products',
        enabled: true,
      },
      {
        id: 'hub-projects',
        title: 'Projets structurants & investissements',
        body: `Coordination de ${childrenCount} sous-territoires, chantiers prioritaires et participation diaspora.`,
        ctaLabel: 'Voir Agri',
        targetPath: '/markets/agri',
        enabled: true,
      },
      {
        id: 'hub-tourism',
        title: 'Attractivité, patrimoine & circuits',
        body: 'Promotion des sites naturels, savoir-faire locaux et acteurs d’accueil du territoire.',
        ctaLabel: 'Explorer Tourism',
        targetPath: '/markets/tourism',
        enabled: true,
      },
    ];
  }
  return [
    {
      id: 'local-sellers',
      title: `Produits du terroir de ${unit.name}`,
      body: 'Espace direct pour les habitants, coopératives et artisans souhaitant vendre facilement et mieux gagner leur vie.',
      ctaLabel: 'Publier un produit',
      targetPath: '/markets/products',
      enabled: true,
    },
    {
      id: 'local-community',
      title: 'Vie locale, entraide & réalisations',
      body: 'Annonces du village/commune, projets communautaires et actualités vérifiées en un seul endroit.',
      ctaLabel: 'Ouvrir Agri',
      targetPath: '/markets/agri',
      enabled: true,
    },
    {
      id: 'local-agenda',
      title: 'Rencontres, marché hebdomadaire & services',
      body: 'Horaires de marché, prestations de proximité et contacts rapides des référents locaux.',
      ctaLabel: 'Voir Services',
      targetPath: '/markets/services',
      enabled: true,
    },
  ];
}

export const TerritorialLevelLayout: React.FC<TerritorialLevelLayoutProps> = ({ unit, childrenCount, canEdit = false }) => {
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
        setBlocks(res.data);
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
      title: `Preset ${tier} — ${unit.name}`,
      body: JSON.stringify(blocks),
      status: 'published',
    });
    setSource(res.source);
    setNotice(
      res.savedRemote
        ? 'Configuration sauvegardée sur Supabase (public.contents).'
        : 'Configuration enregistrée localement (mode hybride).'
    );
    setTimeout(() => setNotice(null), 3500);
  };

  const tierLabel =
    tier === 'macro'
      ? 'Portail Institutionnel & Observatoire'
      : tier === 'hub'
      ? 'Hub Économique & Territorial'
      : 'Vitrine Communautaire & Locale';

  const TierIcon = tier === 'macro' ? Globe2 : tier === 'hub' ? Building2 : MapPin;
  const visibleBlocks = canEdit && adminEdit ? blocks : blocks.filter((b) => b.enabled);

  return (
    <section className={`v24-level-shell tier-${tier}`} aria-label={`${tierLabel} ${unit.name}`}>
      <div className="v24-level-head">
        <div>
          <span className="v24-tier-pill">
            <TierIcon size={12} /> {layoutMeta.layoutId} · {layoutMeta.templateCode} · {tierLabel}
          </span>
          <h2>Structure pré-configurée prête pour {unit.name}</h2>
        </div>
        <div className="v24-level-actions">
          <ContentTrustBadge kind={source === 'supabase' ? 'verifie' : 'modele'} compact />
          <span className="v23-source-badge" data-source={source}>
            <Database size={12} /> {source === 'supabase' ? 'Supabase live' : 'Preset actif'}
          </span>
          {canEdit && (
            <button type="button" className="v24-ghost-btn" onClick={() => setAdminEdit((v) => !v)}>
              {adminEdit ? 'Terminer' : 'Piloter les blocs'}
            </button>
          )}
        </div>
      </div>

      <div className="v24-level-grid">
        {visibleBlocks.map((b, idx) => {
          const Icon = idx === 0 ? ShoppingBag : idx === 1 ? Sprout : idx === 2 ? Compass : Layers;
          return (
            <article key={b.id} className={`v24-block-card ${b.enabled ? '' : 'is-hidden'}`}>
              <div className="v24-block-top">
                <span className="v24-block-icon"><Icon size={16} /></span>
                {canEdit && adminEdit && (
                  <button type="button" className="v24-toggle-btn" onClick={() => toggleBlock(b.id)}>
                    {b.enabled ? 'Masquer' : 'Afficher'}
                  </button>
                )}
              </div>
              <h3>{b.title}</h3>
              <p>{b.body}</p>
              <button type="button" className="v24-block-cta" onClick={() => navigate(b.targetPath)}>
                {b.ctaLabel}
              </button>
            </article>
          );
        })}
      </div>

      <div className="v24-tier-metrics">
        <span><Layers size={13} /> {childrenCount} sous-territoire{childrenCount > 1 ? 's' : ''} relié{childrenCount > 1 ? 's' : ''}</span>
        <span><Users size={13} /> Héritage central → parent → local</span>
        <span><Sparkles size={13} /> Blocs modifiables sans code</span>
      </div>

      {canEdit && adminEdit && (
        <div className="v24-save-bar">
          <button type="button" className="v22-submit-btn" onClick={saveLayoutPreset}>
            <Save size={14} /> Sauvegarder la configuration ({unit.name})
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
