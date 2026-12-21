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
    <section className="ns-ecosystem-hero" style={{ marginBottom: 14, padding: 16, borderRadius: 16, background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#fff', border: '1px solid #334155' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em', color: '#38bdf8', textTransform: 'uppercase' }}>
            INFRASTRUCTURE NUMÉRIQUE PANAFRICAINE · NENYO V35
          </div>
          <h2 style={{ margin: '4px 0 2px', fontSize: '1.15rem', color: '#fff' }}>
            Découvrir · Connecter · Commercer · Financer · Piloter
          </h2>
          <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
            6 grands domaines intégrés reliant le village au continent.
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenLauncher}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 99, border: '1px solid #475569', background: '#1e293b', color: '#fff', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
        >
          <Layers size={14} /> Lanceur d’apps
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
        {PILLARS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onNavigate(p.section)}
            style={{
              textAlign: 'left',
              padding: '10px 11px',
              borderRadius: 11,
              border: '1px solid rgba(255,255,255,0.14)',
              background: 'rgba(255,255,255,0.06)',
              color: '#fff',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
            }}
          >
            <span style={{ color: '#fff', background: p.color, width: 26, height: 26, borderRadius: 7, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              {p.icon}
            </span>
            <strong style={{ fontSize: '0.8rem', marginTop: 2 }}>{p.title}</strong>
            <span style={{ fontSize: '0.68rem', color: '#cbd5e1' }}>{p.subtitle}</span>
          </button>
        ))}
      </div>

      <div style={{ marginTop: 10, paddingTop: 9, borderTop: '1px solid rgba(255,255,255,0.12)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: '0.67rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', marginRight: 2 }}>Espaces :</span>
        {WORKSPACE_ROLES.map((role) => (
          <button
            key={role}
            type="button"
            onClick={() => onNavigate(role === 'Administrateur' ? 'admin' : role === 'Diaspora' || role === 'ONG' ? 'projects' : role === 'Institution' ? 'governance' : role === 'Vendeur' || role === 'Acheteur' || role === 'Producteur' ? 'economy' : 'account')}
            style={{ fontSize: '0.68rem', padding: '2px 8px', borderRadius: 99, border: '1px solid rgba(255,255,255,0.18)', background: 'transparent', color: '#e2e8f0', cursor: 'pointer' }}
          >
            {role}
          </button>
        ))}
      </div>
    </section>
  );
};
