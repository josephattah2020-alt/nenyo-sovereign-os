import React from 'react';
import { BarChart3, Building2, FolderKanban, Globe, Layers, ShoppingBag, Users } from 'lucide-react';
import { AppSection } from '../../types/nenyo';

interface ContinentalEcosystemHeaderProps {
  onNavigate: (section: AppSection) => void;
  onOpenLauncher: () => void;
}

const PILLARS: { id: string; title: string; subtitle: string; section: AppSection; color: string; icon: React.ReactNode }[] = [
  { id: 'territories', title: 'Territoires', subtitle: 'Continent → Village', section: 'territories', color: '#0f766e', icon: <Globe size={16} /> },
  { id: 'economy', title: 'Économie & Marchés', subtitle: '12 verticales B2B/B2C', section: 'economy', color: '#ea580c', icon: <ShoppingBag size={16} /> },
  { id: 'development', title: 'Développement', subtitle: 'Cycle 8 étapes & preuves', section: 'projects', color: '#4f46e5', icon: <FolderKanban size={16} /> },
  { id: 'community', title: 'Communauté & Médias', subtitle: 'Annuaire, Diaspora & Hub', section: 'directory', color: '#b45309', icon: <Users size={16} /> },
  { id: 'institutions', title: 'Institutions & Gov', subtitle: 'Observatoire & décisions', section: 'governance', color: '#0369a1', icon: <Building2 size={16} /> },
  { id: 'intelligence', title: 'NENYO Media & Studio', subtitle: 'Contenus & pilotage', section: 'media', color: '#7c3aed', icon: <BarChart3 size={16} /> },
];

const WORKSPACE_ROLES = [
  'Citoyen', 'Diaspora', 'Entreprise', 'Producteur', 'Vendeur', 'Acheteur', 'ONG', 'Institution', 'Investisseur', 'Expert', 'Administrateur',
];

export const ContinentalEcosystemHeader: React.FC<ContinentalEcosystemHeaderProps> = ({
  onNavigate,
  onOpenLauncher,
}) => {
  return (
    <section className="ns-ecosystem-hero">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em', color: '#38bdf8', textTransform: 'uppercase' }}>
            INFRASTRUCTURE NUMÉRIQUE PANAFRICAINE · NENYO V35
          </div>
          <h2 style={{ margin: '4px 0 2px', fontSize: '1.12rem', color: '#fff', lineHeight: 1.25 }}>
            Découvrir · Connecter · Commercer · Financer · Piloter
          </h2>
          <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
            6 grands domaines intégrés — glissez horizontalement pour explorer.
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenLauncher}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 99, border: '1px solid #475569', background: 'rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}
        >
          <Layers size={14} /> Lanceur d’apps
        </button>
      </div>

      {/* Rail horizontal fluide (scroll-snap) sur mobile, grille 3x2 / 6 col sur desktop */}
      <div className="ns-hrail-pillars" role="list" aria-label="6 domaines de l'écosystème NENYO">
        {PILLARS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="listitem"
            className="ns-hrail-pillar-card"
            onClick={() => onNavigate(p.section)}
          >
            <span style={{ color: '#fff', background: p.color, width: 28, height: 28, borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {p.icon}
            </span>
            <strong style={{ fontSize: '0.82rem', marginTop: 4, color: '#fff' }}>{p.title}</strong>
            <span style={{ fontSize: '0.7rem', color: '#cbd5e1' }}>{p.subtitle}</span>
          </button>
        ))}
      </div>

      {/* Ligne unique scrollable horizontalement pour les espaces par profil */}
      <div className="ns-hchip-rail" style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.12)' }}>
        <span style={{ fontSize: '0.67rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', flexShrink: 0, marginRight: 2 }}>Espaces :</span>
        {WORKSPACE_ROLES.map((role) => (
          <button
            key={role}
            type="button"
            onClick={() => onNavigate(role === 'Administrateur' ? 'admin' : role === 'Diaspora' || role === 'ONG' ? 'projects' : role === 'Institution' ? 'governance' : role === 'Vendeur' || role === 'Acheteur' || role === 'Producteur' ? 'economy' : 'account')}
            style={{ fontSize: '0.7rem', padding: '4px 10px', borderRadius: 99, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.04)', color: '#e2e8f0', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            {role}
          </button>
        ))}
      </div>
    </section>
  );
};
