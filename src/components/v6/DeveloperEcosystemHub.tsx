import React, { useState } from 'react';
import { Code2, KeyRound, Plus, Trash2, Webhook } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { withDemoFallback } from '../../services/demoConfig';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { persistToSupabaseTable } from '../../services/supabaseClient';
import { DataOriginBadge, DataOriginState } from './DataOriginBadge';

interface ApiKeyItem {
  id: string;
  keyLabel: string;
  keyPrefix: string;
  environment: 'sandbox' | 'production';
  scopes: string[];
  quotaDaily: number;
  requestsToday: number;
  webhookUrl: string;
  status: 'active' | 'revoked';
}

const KEYS_CACHE = 'nenyo_v32_api_keys';

const SEED_KEYS: ApiKeyItem[] = [
  {
    id: 'key-sbx-01',
    keyLabel: 'Connecteur Observatoire Démo',
    keyPrefix: 'nyo_sbx_7f4a•••',
    environment: 'sandbox',
    scopes: ['territories:read', 'indicators:read'],
    quotaDaily: 5000,
    requestsToday: 142,
    webhookUrl: 'https://exemple.org/webhooks/nenyo',
    status: 'active',
  },
];

const AVAILABLE_SCOPES = [
  'territories:read',
  'indicators:read',
  'markets:read',
  'projects:read',
  'webhooks:receive',
];

export const DeveloperEcosystemHub: React.FC = () => {
  const [keys, setKeys] = useState<ApiKeyItem[]>(() =>
    withDemoFallback(readLocalCache<ApiKeyItem[]>(KEYS_CACHE), SEED_KEYS)
  );
  const [origin, setOrigin] = useState<DataOriginState>('demo_seed');
  const [keyLabel, setKeyLabel] = useState('');
  const [environment, setEnvironment] = useState<'sandbox' | 'production'>('sandbox');
  const [selectedScope, setSelectedScope] = useState('territories:read');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [justGenerated, setJustGenerated] = useState<string | null>(null);

  const createKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyLabel.trim()) return;
    const tokenRand = Math.random().toString(36).slice(2, 10);
    const prefix = environment === 'production' ? `nyo_live_${tokenRand.slice(0, 4)}•••` : `nyo_sbx_${tokenRand.slice(0, 4)}•••`;
    const rec: ApiKeyItem = {
      id: `key-${Date.now().toString(36)}`,
      keyLabel: keyLabel.trim(),
      keyPrefix: prefix,
      environment,
      scopes: [selectedScope],
      quotaDaily: environment === 'production' ? 10000 : 2000,
      requestsToday: 0,
      webhookUrl: webhookUrl.trim(),
      status: 'active',
    };
    const next = [rec, ...keys];
    setKeys(next);
    writeLocalCache(KEYS_CACHE, next);
    setJustGenerated(`${environment === 'production' ? 'nyo_live_' : 'nyo_sbx_'}${tokenRand} (affichage unique — conservez-la en lieu sûr)`);
    const payload = {
      key_label: rec.keyLabel,
      key_prefix: rec.keyPrefix,
      environment: rec.environment,
      scopes_json: rec.scopes,
      quota_daily: rec.quotaDaily,
      requests_today: 0,
      webhook_url: rec.webhookUrl || null,
      status: 'active',
    };
    const res = await persistToSupabaseTable('nenyo_api_keys', payload, 'POST');
    if (res.ok) setOrigin('server_live');
    else {
      void enqueueOfflineMutation('nenyo_api_keys', 'INSERT', payload);
      setOrigin('pending_sync');
    }
    setKeyLabel('');
    setWebhookUrl('');
  };

  const revokeKey = async (id: string, keyPrefix: string) => {
    const next = keys.map((k) => (k.id === id ? { ...k, status: 'revoked' as const } : k));
    setKeys(next);
    writeLocalCache(KEYS_CACHE, next);
    const res = await persistToSupabaseTable(
      'nenyo_api_keys',
      { status: 'revoked', revoked_at: new Date().toISOString() },
      'PATCH',
      `?key_prefix=eq.${encodeURIComponent(keyPrefix)}`
    );
    setOrigin(res.ok ? 'server_live' : 'pending_sync');
  };

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <div>
          <div className="v6-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Code2 size={13} /> DEVELOPER ECOSYSTEM &amp; API
          </div>
          <h3 className="v6-h3">Clés à scopes bornés, webhooks, quotas &amp; mode sandbox</h3>
        </div>
        <DataOriginBadge state={origin} />
      </div>

      {justGenerated && (
        <div style={{ padding: '8px 10px', borderRadius: 8, background: '#fef3c7', border: '1px solid #fcd34d', fontSize: '0.72rem', color: '#92400e', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
          <KeyRound size={13} />
          <span>Nouvelle clé créée : <code>{justGenerated}</code></span>
        </div>
      )}

      <form onSubmit={(e) => void createKey(e)} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 6, marginBottom: 12 }}>
        <input type="text" placeholder="Nom du connecteur *" value={keyLabel} onChange={(e) => setKeyLabel(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }} required />
        <select value={environment} onChange={(e) => setEnvironment(e.target.value as 'sandbox' | 'production')} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem', background: '#fff' }}>
          <option value="sandbox">Sandbox</option>
          <option value="production">Production</option>
        </select>
        <select value={selectedScope} onChange={(e) => setSelectedScope(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem', background: '#fff' }}>
          {AVAILABLE_SCOPES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="url" placeholder="Webhook URL (optionnel)" value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }} />
        <button type="submit" className="v6-btn-primary" style={{ fontSize: '0.74rem', padding: '6px 12px' }}>
          <Plus size={13} /> Générer clé
        </button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {keys.map((k) => (
          <div key={k.id} style={{ padding: 9, borderRadius: 10, border: '1px solid #e2e8f0', background: k.status === 'active' ? '#fff' : '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <strong style={{ fontSize: '0.8rem' }}>{k.keyLabel}</strong>
              <span style={{ marginLeft: 6, fontSize: '0.67rem', padding: '1px 6px', borderRadius: 999, background: k.environment === 'production' ? '#fee2e2' : '#e0f2fe', color: k.environment === 'production' ? '#b91c1c' : '#0369a1', fontWeight: 700 }}>
                {k.environment}
              </span>
              <div style={{ fontSize: '0.71rem', color: '#475569', marginTop: 2 }}>
                <code>{k.keyPrefix}</code> · Scopes : {k.scopes.join(', ')} · Quota : {k.requestsToday}/{k.quotaDaily} req/j
              </div>
              {k.webhookUrl && (
                <div style={{ fontSize: '0.68rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Webhook size={11} /> {k.webhookUrl}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: '0.68rem', fontWeight: 700, color: k.status === 'active' ? '#15803d' : '#64748b' }}>
                {k.status === 'active' ? 'Active' : 'Révoquée'}
              </span>
              {k.status === 'active' && (
                <button type="button" className="v6-btn-secondary" style={{ fontSize: '0.7rem', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 4 }} onClick={() => void revokeKey(k.id, k.keyPrefix)}>
                  <Trash2 size={11} /> Révoquer
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
