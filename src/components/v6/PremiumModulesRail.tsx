import React from 'react';
import { ArrowUpRight, Bot, Code2, Globe2, Network, Sparkles, type LucideIcon } from 'lucide-react';
import { AppSection } from '../../types/nenyo';
import { HorizontalSwipeRail } from './HorizontalSwipeRail';
import { SponsoredAdSlot } from './SponsoredAdSlot';

interface PremiumModulesRailProps {
  onNavigate: (section: AppSection, subTab?: string) => void;
  territoryScope?: string;
}

const PREMIUM_MODULES: Array<{
  id: string;
  tag: string;
  title: string;
  desc: string;
  cta: string;
  accent: string;
  section: AppSection;
  subTab?: string;
  Icon: LucideIcon;
}> = [
  {
    id: 'ai-rfq',
    tag: 'MODULE PRO · B2B',
    title: 'Assistant IA Vendeur & RFQ',
    desc: 'Génération de fiches pro, paliers MOQ et négociation directe avec fournisseurs vérifiés.',
    cta: 'Ouvrir les marchés',
    accent: '#4f46e5',
    section: 'economy',
    Icon: Bot,
  },
  {
    id: 'family-graph',
    tag: 'PREMIUM · IDENTITÉ',
    title: 'NENYO Family Graph',
    desc: 'Arbre généalogique panafricain, liens de parenté et invitations familiales sécurisées.',
    cta: 'Explorer Family',
    accent: '#059669',
    section: 'account',
    subTab: 'family',
    Icon: Network,
  },
  {
    id: 'observatory',
    tag: 'INSTITUTIONNEL',
    title: 'Observatoire & Open Data',
    desc: 'Indicateurs consolidés du village au continent, dictionnaire vérifié et exports JSON/CSV.',
    cta: 'Voir les données',
    accent: '#0284c7',
    section: 'governance',
    Icon: Globe2,
  },
  {
    id: 'api-ecosystem',
    tag: 'ÉCOSYSTÈME · API',
    title: 'Connect, SDK & Délégations',
    desc: 'Clés API OpenAPI, délégations territoriales et réplication vers de nouveaux pays.',
    cta: 'Portail développeur',
    accent: '#7c3aed',
    section: 'governance',
    Icon: Code2,
  },
];

export const PremiumModulesRail: React.FC<PremiumModulesRailProps> = ({
  onNavigate,
  territoryScope = 'continent',
}) => {
  return (
    <section style={{ marginTop: 18, marginBottom: 18 }} aria-label="Modules avancés et contenus sponsorisés">
      <HorizontalSwipeRail
        ariaLabel="Modules avancés NENYO"
        hintLabel="Glisser"
        header={
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={14} style={{ color: '#3730a3' }} />
            <span style={{ fontSize: '0.74rem', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#0f172a' }}>
              Modules Avancés &amp; Expériences Premium
            </span>
          </div>
        }
        trackClassName="ns-premium-track"
        stepPx={255}
      >
        {PREMIUM_MODULES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="ns-premium-card"
            onClick={() => onNavigate(m.section, m.subTab)}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <span className="ns-premium-tag" style={{ color: m.accent, background: `${m.accent}14` }}>
                {m.tag}
              </span>
              <span style={{ width: 30, height: 30, borderRadius: 9, background: `${m.accent}16`, color: m.accent, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <m.Icon size={15} />
              </span>
            </div>
            <strong style={{ fontSize: '0.92rem', color: '#0f172a', lineHeight: 1.25 }}>{m.title}</strong>
            <p style={{ margin: 0, fontSize: '0.76rem', color: '#475569', lineHeight: 1.45 }}>{m.desc}</p>
            <span style={{ marginTop: 'auto', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', fontWeight: 700, color: m.accent }}>
              {m.cta} <ArrowUpRight size={13} />
            </span>
          </button>
        ))}
      </HorizontalSwipeRail>

      {/* Emplacement publicitaire transparent alimenté par Supabase (masqué si aucune campagne active) */}
      <SponsoredAdSlot placement="sponsored_card" territoryScope={territoryScope} />
    </section>
  );
};
