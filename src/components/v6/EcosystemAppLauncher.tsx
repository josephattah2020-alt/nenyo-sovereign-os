import React from 'react';
import {
  Briefcase,
  Building2,
  Compass,
  Factory,
  FolderKanban,
  Globe2,
  Home,
  LayoutGrid,
  ShoppingBag,
  Sprout,
  User,
  X,
} from 'lucide-react';

export interface EcosystemAppLauncherProps {
  open: boolean;
  onClose: () => void;
  onNavigateSection: (section: 'home' | 'territories' | 'economy' | 'projects' | 'governance' | 'account') => void;
  onLaunchMarket: (marketId: string) => void;
  onOpenTerritory: (unitId: string) => void;
}

const APPS = [
  { id: 'hub', label: 'NENYO Hub', sub: 'Accueil', color: '#5B2D8E', Icon: Home, kind: 'section' as const, target: 'home' as const },
  { id: 'danyi', label: 'Danyi', sub: 'Portail autonome', color: '#00966E', Icon: Compass, kind: 'territory' as const, target: 'tg-danyi' },
  { id: 'trade', label: 'NENYO Trade', sub: 'B2B · MOQ · RFQ', color: '#FF6B35', Icon: ShoppingBag, kind: 'market' as const, target: 'products' },
  { id: 'agro', label: 'NENYO Agro', sub: 'Récoltes & Coop.', color: '#15803D', Icon: Sprout, kind: 'market' as const, target: 'agri' },
  { id: 'industry', label: 'NENYO Industry', sub: 'Machines & Énergie', color: '#6D28D9', Icon: Factory, kind: 'market' as const, target: 'equipment' },
  { id: 'business', label: 'NENYO Business', sub: 'Appels d’offres', color: '#0F172A', Icon: Briefcase, kind: 'market' as const, target: 'opportunities' },
  { id: 'tourism', label: 'NENYO Tourism', sub: 'Séjours & Guides', color: '#0284C7', Icon: Globe2, kind: 'market' as const, target: 'tourism' },
  { id: 'property', label: 'NENYO Property', sub: 'Foncier & Immo', color: '#B45309', Icon: Building2, kind: 'market' as const, target: 'realestate' },
  { id: 'dev', label: 'Projets & Dons', sub: '8 étapes · Preuves', color: '#00966E', Icon: FolderKanban, kind: 'section' as const, target: 'projects' as const },
  { id: 'account', label: 'Compte SSO', sub: 'Identité unique', color: '#8E2DE2', Icon: User, kind: 'section' as const, target: 'account' as const },
];

export const EcosystemAppLauncher: React.FC<EcosystemAppLauncherProps> = ({
  open,
  onClose,
  onNavigateSection,
  onLaunchMarket,
  onOpenTerritory,
}) => {
  if (!open) return null;

  return (
    <div className="v19-launcher-backdrop" onClick={onClose}>
      <div className="v19-launcher-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Lanceur d’applications NENYO">
        <div className="v19-launcher-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <LayoutGrid size={17} style={{ color: '#5B2D8E' }} />
            <strong>Écosystème NENYO — Applications indépendantes</strong>
          </div>
          <button type="button" className="v6-icon-btn" onClick={onClose} aria-label="Fermer">
            <X size={18} />
          </button>
        </div>
        <p className="v19-launcher-sub">
          Identité unique (SSO) partagée entre le lanceur central, les portails territoriaux autonomes et les plateformes sectorielles.
        </p>
        <div className="v19-launcher-grid">
          {APPS.map((app) => {
            const Icon = app.Icon;
            return (
              <button
                key={app.id}
                type="button"
                className="v19-app-tile"
                onClick={() => {
                  if (app.kind === 'section') {
                    onNavigateSection(app.target);
                  } else if (app.kind === 'territory') {
                    onOpenTerritory(app.target);
                  } else {
                    onLaunchMarket(app.target);
                  }
                  onClose();
                }}
              >
                <span className="v19-app-icon" style={{ background: `${app.color}16`, color: app.color }}>
                  <Icon size={20} />
                </span>
                <span className="v19-app-label">{app.label}</span>
                <span className="v19-app-sub">{app.sub}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
