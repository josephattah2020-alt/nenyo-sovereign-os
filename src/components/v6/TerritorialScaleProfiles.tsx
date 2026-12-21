import React from 'react';
import {
  Building2,
  Compass,
  Globe2,
  Landmark,
  Layers,
  MapPin,
  ShieldCheck,
  Trees,
  Users,
} from 'lucide-react';

export interface TerritorialScaleBlueprint {
  levelCode: string;
  title: string;
  badge: string;
  accent: string;
  softBg: string;
  focusLine: string;
  priorities: string[];
  icon: React.ReactNode;
}

const SCALE_MAP: Record<string, TerritorialScaleBlueprint> = {
  continent: {
    levelCode: 'continent',
    title: 'Portail Continental Panafricain',
    badge: 'ÉCHELLE 1/8 · CONTINENT',
    accent: '#4c1d95',
    softBg: '#f5f3ff',
    focusLine: 'Intégration continentale, corridors d’échanges, pays fédérés et indicateurs agrégés.',
    priorities: ['Corridors commerciaux', 'Pays fédérés', 'Observatoire macro', '12 Marchés'],
    icon: <Globe2 size={14} />,
  },
  subregion: {
    levelCode: 'subregion',
    title: 'Portail Sous-Régional',
    badge: 'ÉCHELLE 2/8 · SOUS-RÉGION',
    accent: '#1d4ed8',
    softBg: '#eff6ff',
    focusLine: 'Coopération transfrontalière, bassins économiques, logistique et programmes partagés.',
    priorities: ['Fret & corridors', 'Douanes & B2B', 'Projets régionaux', 'Filières communes'],
    icon: <Compass size={14} />,
  },
  country: {
    levelCode: 'country',
    title: 'Portail National',
    badge: 'ÉCHELLE 3/8 · PAYS',
    accent: '#0f766e',
    softBg: '#f0fdfa',
    focusLine: 'Institutions nationales, cadre légal, programmes publics et réseau des collectivités.',
    priorities: ['Institutions & lois', 'Marchés publics B2G', 'Régions rattachées', 'Statistiques officielles'],
    icon: <Landmark size={14} />,
  },
  region: {
    levelCode: 'region',
    title: 'Portail Régional',
    badge: 'ÉCHELLE 4/8 · RÉGION',
    accent: '#0369a1',
    softBg: '#f0f9ff',
    focusLine: 'Planification régionale, pôles agro-industriels, infrastructures et investissements.',
    priorities: ['Bassins agricoles', 'Infrastructures', 'Préfectures', 'Appels d’offres'],
    icon: <Layers size={14} />,
  },
  prefecture: {
    levelCode: 'prefecture',
    title: 'Portail Préfectoral',
    badge: 'ÉCHELLE 5/8 · PRÉFECTURE',
    accent: '#7c2d12',
    softBg: '#fff7ed',
    focusLine: 'Coordination intercommunale, services déconcentrés et suivi des projets structurants.',
    priorities: ['Communes liées', 'Services publics', 'Chantiers actifs', 'Alertes territoriales'],
    icon: <ShieldCheck size={14} />,
  },
  commune: {
    levelCode: 'commune',
    title: 'Portail Communal / Municipal',
    badge: 'ÉCHELLE 6/8 · COMMUNE',
    accent: '#15803d',
    softBg: '#f0fdf4',
    focusLine: 'Mairie, démarches citoyennes, budget participatif, marchés locaux et vie quotidienne.',
    priorities: ['Démarches mairie', 'Budget participatif', 'Artisans & commerce', 'Signalements'],
    icon: <Building2 size={14} />,
  },
  canton: {
    levelCode: 'canton',
    title: 'Portail du Canton / Chefferie',
    badge: 'ÉCHELLE 7/8 · CANTON',
    accent: '#92400e',
    softBg: '#fffbeb',
    focusLine: 'Identité culturelle, cohésion, chefferie traditionnelle, coopératives et patrimoine.',
    priorities: ['Chefferie & mémoire', 'Coopératives', 'Événements', 'Villages du canton'],
    icon: <Users size={14} />,
  },
  village: {
    levelCode: 'village',
    title: 'Portail du Village / Quartier',
    badge: 'ÉCHELLE 8/8 · VILLAGE',
    accent: '#166534',
    softBg: '#ecfdf5',
    focusLine: 'Mémoire locale, habitants, entraide, eau, école, santé et projets de proximité.',
    priorities: ['Eau / École / Santé', 'Producteurs locaux', 'Arbre familial', 'Entraide & tontine'],
    icon: <Trees size={14} />,
  },
};

export function getScaleBlueprint(levelCode?: string): TerritorialScaleBlueprint {
  const key = (levelCode || 'commune').toLowerCase();
  return SCALE_MAP[key] || {
    ...SCALE_MAP.commune,
    icon: <MapPin size={14} />,
  };
}

export const TerritorialScaleHeaderBanner: React.FC<{
  levelCode?: string;
  territoryName: string;
  onQuickNavigate?: (path: string) => void;
}> = ({ levelCode, territoryName, onQuickNavigate }) => {
  const bp = getScaleBlueprint(levelCode);
  return (
    <div
      style={{
        marginBottom: 12,
        padding: '11px 13px',
        borderRadius: 14,
        background: bp.softBg,
        border: `1px solid ${bp.accent}33`,
        display: 'flex',
        flexDirection: 'column',
        gap: 7,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            fontSize: '0.66rem',
            fontWeight: 800,
            letterSpacing: '0.04em',
            color: bp.accent,
            padding: '2px 8px',
            borderRadius: 999,
            background: '#ffffff',
            border: `1px solid ${bp.accent}33`,
          }}
        >
          {bp.icon} {bp.badge}
        </span>
        <span style={{ fontSize: '0.73rem', fontWeight: 700, color: '#0f172a' }}>
          {bp.title} · {territoryName}
        </span>
      </div>
      <div style={{ fontSize: '0.76rem', color: '#334155', lineHeight: 1.4 }}>{bp.focusLine}</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {bp.priorities.map((label) => {
          const lower = label.toLowerCase();
          const path =
            lower.includes('marché') || lower.includes('commerce') || lower.includes('b2b') || lower.includes('fret')
              ? '/markets'
              : lower.includes('famil') || lower.includes('tontine') || lower.includes('mémoire')
              ? '/directory'
              : lower.includes('observatoire') || lower.includes('statist') || lower.includes('budget')
              ? '/observatory'
              : '/account';
          return (
            <button
              key={label}
              type="button"
              onClick={() => onQuickNavigate && onQuickNavigate(path)}
              style={{
                fontSize: '0.69rem',
                fontWeight: 600,
                padding: '4px 9px',
                borderRadius: 999,
                border: `1px solid ${bp.accent}33`,
                background: '#ffffff',
                color: bp.accent,
                cursor: 'pointer',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
