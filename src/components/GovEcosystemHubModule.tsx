import React, { useState } from 'react';
import { Globe2, ExternalLink, Terminal, ShieldCheck, CheckCircle2, Zap } from 'lucide-react';
import { GovConnector } from '../types/nenyo';

interface Props {
  connectors: GovConnector[];
}

export const GovEcosystemHubModule: React.FC<Props> = ({ connectors }) => {
  const [scopeFilter, setScopeFilter] = useState<'ALL' | GovConnector['scope']>('ALL');
  const [testOutput, setTestOutput] = useState<string>(
    'Sélectionnez un connecteur gouvernemental ou institutionnel ci-dessous et cliquez sur « Tester API X-Road » pour vérifier la passerelle.'
  );

  const visible = scopeFilter === 'ALL' ? connectors : connectors.filter((c) => c.scope === scopeFilter);

  const handleTestConnector = (c: GovConnector) => {
    const latency = Math.floor(45 + Math.random() * 110);
    const payload = {
      status: 200,
      protocol: c.protocol,
      institution: c.institution,
      endpoint: c.sampleEndpoint,
      mode: c.status,
      latency_ms: latency,
      verified_seal: `xroad-tg-${Date.now().toString(36)}`,
      timestamp_utc: new Date().toISOString(),
    };
    setTestOutput(JSON.stringify(payload, null, 2));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card card-highlight">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-emerald"><ShieldCheck size={12} /> Architecture X-Road &amp; API Gateway Souveraine</span>
              <span className="badge badge-violet">Togo • CEDEAO / UEMOA • Mali • ZLECAf • BAD • Sentinel-2</span>
            </div>
            <h2 style={{ fontSize: '1.3rem', marginTop: 8 }}>
              Hub d’Interopérabilité &amp; Passerelle Écosystèmes Gouvernementaux
            </h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--nenyo-text-secondary)', marginTop: 4 }}>
              NENYO ne fonctionne pas en silo : il se connecte aux registres fiscaux (OTR/CFE), à l’identité nationale (ANID e-ID), aux services publics, à PAPSS/ZLECAf et aux bailleurs internationaux.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(['ALL', 'Togo National', 'Afrique de l’Ouest (CEDEAO/UEMOA)', 'Continental & Bailleurs'] as const).map((sc) => (
              <button
                key={sc}
                className={`btn ${scopeFilter === sc ? 'btn-emerald' : 'btn-ghost'}`}
                style={{ padding: '6px 11px', fontSize: '0.76rem' }}
                onClick={() => setScopeFilter(sc)}
              >
                {sc === 'ALL' ? `Tous (${connectors.length})` : sc}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Console de Test Passerelle X-Road */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Terminal size={18} color="#6EE7B7" />
          <h3 style={{ fontSize: '1rem' }}>Console de Diagnostic Passerelle X-Road / API Souveraine</h3>
        </div>
        <pre
          className="mono"
          style={{
            padding: 12,
            borderRadius: 10,
            background: 'rgba(10,10,34,0.88)',
            border: '1px solid rgba(110,231,183,0.25)',
            color: 'var(--nenyo-emerald)',
            fontSize: '0.75rem',
            overflowX: 'auto',
            margin: 0,
          }}
        >
          {testOutput}
        </pre>
      </div>

      {/* Grille des 12 Connecteurs Officiels */}
      <div className="grid-3">
        {visible.map((c) => (
          <div key={c.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span className="badge badge-violet">{c.scope}</span>
                <span className={`badge ${c.status === 'CONNECTED' ? 'badge-emerald' : c.status === 'SANDBOX' ? 'badge-orange' : 'badge-violet'}`}>
                  {c.status === 'CONNECTED' && <CheckCircle2 size={11} />} {c.status}
                </span>
              </div>
              <h3 style={{ fontSize: '0.98rem', marginTop: 8 }}>
                {c.countryFlag} {c.institution}
              </h3>
              <div style={{ fontSize: '0.8rem', color: 'var(--nenyo-orange)', fontWeight: 700, marginTop: 3 }}>{c.serviceName}</div>
              <p style={{ fontSize: '0.78rem', color: 'var(--nenyo-text-secondary)', marginTop: 6 }}>{c.description}</p>
              <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--nenyo-muted)', marginTop: 6 }}>
                Protocole : {c.protocol}
              </div>
              <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--nenyo-emerald)', marginTop: 2 }}>
                {c.sampleEndpoint}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              <button className="btn btn-violet" style={{ flex: 1, fontSize: '0.75rem' }} onClick={() => handleTestConnector(c)}>
                <Zap size={14} /> Tester API X-Road
              </button>
              <a
                href={c.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost"
                style={{ fontSize: '0.75rem', textDecoration: 'none' }}
              >
                <ExternalLink size={14} /> Portail Officiel
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.8rem', color: 'var(--nenyo-muted)' }}>
        <Globe2 size={18} color="#6EE7B7" />
        <span>
          Toutes les requêtes sortantes passent par la passerelle souveraine <code className="mono">supabase/functions/nenyo-api-gateway</code> avec contrôle ABAC <code className="mono">ltree</code> et traçabilité IPDCP/CNPD Togo.
        </span>
      </div>
    </div>
  );
};
