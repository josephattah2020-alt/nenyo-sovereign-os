import React, { useState } from 'react';
import { Copy, Download, Layers } from 'lucide-react';

export const WhiteLabelProvisioner: React.FC = () => {
  const [tenantName, setTenantName] = useState('Préfecture de Kloto');
  const [tenantSlug, setTenantSlug] = useState('tg-kloto');
  const [customDomain, setCustomDomain] = useState('kloto.nenyo.africa');
  const [primaryHex, setPrimaryHex] = useState('#0f766e');
  const [plan, setPlan] = useState<'Commune' | 'Préfecture' | 'Pays'>('Préfecture');
  const [copied, setCopied] = useState(false);

  const sqlSnippet = `-- Déploiement Licence Blanche NENYO (${tenantName})
INSERT INTO public.nenyo_studio_configs (scope_id, config_json, updated_at)
VALUES (
  '${tenantSlug}',
  '{"brand":"${tenantName}","domain":"${customDomain}","primaryColor":"${primaryHex}","licensePlan":"${plan}"}'::jsonb,
  NOW()
)
ON CONFLICT (scope_id) DO UPDATE SET config_json = EXCLUDED.config_json, updated_at = NOW();`;

  const downloadJson = () => {
    const payload = {
      tenantName,
      tenantSlug,
      customDomain,
      primaryHex,
      plan,
      generatedAt: new Date().toISOString(),
      owner: 'HorizonXpert',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nenyo-tenant-${tenantSlug}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copySql = async () => {
    try {
      await navigator.clipboard.writeText(sqlSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div className="v6-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
        <Layers size={13} /> RÉPLICATION &amp; LICENCE BLANCHE (MODULE 20)
      </div>
      <h3 className="v6-h3" style={{ margin: '2px 0 4px' }}>Assistant de provisioning territorial</h3>
      <p className="v6-muted" style={{ fontSize: '0.74rem', marginBottom: 10 }}>
        Générez le manifeste JSON et la requête SQL idempotente pour déployer NENYO dans une autre préfecture, commune ou pays.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, marginBottom: 10 }}>
        <input type="text" value={tenantName} onChange={(e) => setTenantName(e.target.value)} placeholder="Nom de l'entité" style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.78rem' }} />
        <input type="text" value={tenantSlug} onChange={(e) => setTenantSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} placeholder="slug-unique" style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.78rem', fontFamily: 'monospace' }} />
        <input type="text" value={customDomain} onChange={(e) => setCustomDomain(e.target.value)} placeholder="domaine.exemple.org" style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.78rem' }} />
        <select value={plan} onChange={(e) => setPlan(e.target.value as 'Commune' | 'Préfecture' | 'Pays')} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.78rem' }}>
          <option value="Commune">Licence Commune</option>
          <option value="Préfecture">Licence Préfecture</option>
          <option value="Pays">Licence Pays</option>
        </select>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <input type="color" value={primaryHex} onChange={(e) => setPrimaryHex(e.target.value)} aria-label="Couleur de marque" />
          <span style={{ fontSize: '0.72rem', fontFamily: 'monospace' }}>{primaryHex}</span>
        </div>
      </div>

      <pre style={{ margin: '0 0 10px', padding: 10, borderRadius: 10, background: '#0f172a', color: '#e2e8f0', fontSize: '0.68rem', overflowX: 'auto' }}>
        {sqlSnippet}
      </pre>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="v6-btn-ghost" onClick={() => void copySql()} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.76rem', padding: '6px 12px' }}>
          <Copy size={13} /> {copied ? 'SQL copié !' : 'Copier le SQL'}
        </button>
        <button type="button" className="v6-btn-primary" onClick={downloadJson} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.76rem', padding: '6px 12px' }}>
          <Download size={13} /> Télécharger manifeste JSON
        </button>
      </div>
    </div>
  );
};
