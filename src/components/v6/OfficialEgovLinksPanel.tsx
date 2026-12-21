import React from 'react';
import { ExternalLink, Landmark } from 'lucide-react';

const OFFICIAL_EGOV_PORTALS = [
  {
    name: 'Service-Public.gouv.tg',
    desc: 'Portail national officiel des démarches administratives et actes d’état civil au Togo.',
    url: 'https://service-public.gouv.tg/',
    tag: 'État civil & Actes',
  },
  {
    name: 'ANID (e-ID Togo)',
    desc: 'Agence Nationale d’Identification — identité numérique biométrique.',
    url: 'https://anid.gouv.tg/',
    tag: 'Identité',
  },
  {
    name: 'Office Togolais des Recettes (OTR)',
    desc: 'Déclarations fiscales, NIF et services en ligne aux entreprises et citoyens.',
    url: 'https://www.otr.tg/',
    tag: 'Fiscalité & NIF',
  },
  {
    name: 'République Togolaise (Portail officiel)',
    desc: 'Actualités institutionnelles, ministères et annuaires officiels.',
    url: 'https://www.republiquetogolaise.com/',
    tag: 'Institutions',
  },
];

export const OfficialEgovLinksPanel: React.FC = () => {
  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div className="v6-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
        <Landmark size={13} /> E-GOUVERNEMENT · REDIRECTIONS OFFICIELLES
      </div>
      <h3 className="v6-h3" style={{ margin: '2px 0 4px' }}>Actes d’état civil &amp; portails publics officiels</h3>
      <p className="v6-muted" style={{ fontSize: '0.74rem', marginBottom: 10 }}>
        Conformément à la gouvernance NENYO, les actes officiels ne sont pas générés en interne : vous êtes redirigé directement vers les services publics officiels.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
        {OFFICIAL_EGOV_PORTALS.map((p) => (
          <a
            key={p.url}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              textDecoration: 'none',
              padding: '11px 12px',
              borderRadius: 12,
              border: '1px solid #e2e8f0',
              background: '#f8fafc',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              color: '#0f172a',
            }}
          >
            <span style={{ fontSize: '0.64rem', fontWeight: 700, color: '#3730a3', textTransform: 'uppercase' }}>{p.tag}</span>
            <strong style={{ fontSize: '0.84rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              {p.name} <ExternalLink size={12} />
            </strong>
            <span style={{ fontSize: '0.72rem', color: '#475569', lineHeight: 1.4 }}>{p.desc}</span>
          </a>
        ))}
      </div>
    </div>
  );
};
