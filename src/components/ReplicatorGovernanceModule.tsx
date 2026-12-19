import React, { useState } from 'react';
import { Globe2, ToggleLeft, ToggleRight, Download, PlusCircle, CloudUpload, Database, ShieldCheck, Server } from 'lucide-react';
import { FeatureFlagsMap, ModuleKey, SovereignInstance } from '../types/nenyo';
import { downloadTextFile } from '../services/storageEngine';
import { flushOfflineQueueToSupabase, getCloudConfig, saveCloudConfig } from '../services/supabaseClient';

interface Props {
  instances: SovereignInstance[];
  activeInstance: SovereignInstance;
  flags: FeatureFlagsMap;
  pendingSyncCount: number;
  onSelectInstance: (id: string) => void;
  onCreateInstance: (inst: SovereignInstance) => void;
  onToggleFlag: (key: ModuleKey) => void;
  onRefreshSyncCount: () => void;
}

const FLAG_LABELS: Record<ModuleKey, string> = {
  dashboard: 'Navigateur Danyi & Territoires (ltree)',
  admin_center: 'Espaces d’Administration Multi-Niveaux',
  gov_hub: 'Hub Écosystèmes Gouvernementaux (X-Road)',
  crowdfunding: 'Crowdfunding Escrow & 3-Nœuds',
  wallet: 'Wallet 12 Rails & Double-Entrée',
  marketplace: 'Marketplace B2B/B2C & Logistique',
  infrastructure: 'Passeports Infrastructures QR & NENYO Field',
  sig_reports: 'SIG Satellite, E2EE & IoT',
  egov: 'E-Gouvernement & Budget Participatif',
  community_finance: 'Tontines & Trust Score Généalogique',
  observatory_ai: 'Yield Oracle & Policy Intelligence IA',
  culture_media: 'WebRadio, Mémoire & Clans',
  directories: 'Annuaires Territoriaux & Services',
  identity: 'DID W3C, CNPD Togo & 18 Rôles ABAC',
  replicator: 'NENYO Replicator & Cellules Souveraines',
};

const SCALING_ROADMAP = [
  { phase: 'Phase 1A', scope: 'Préfecture de Danyi (2 Communes, 6 Cantons)', status: 'ACTIVE', users: '42 500 hab. + Diaspora', cell: 'cell-wa-tg-01' },
  { phase: 'Phase 1B', scope: 'Région des Plateaux (12 Préfectures)', status: 'STAGING', users: '1,63 M hab.', cell: 'cell-wa-tg-01' },
  { phase: 'Phase 2', scope: 'Togo National (5 Régions, 39 Préf., 117 Comm.)', status: 'PLANNED', users: '8,1 M hab.', cell: 'cell-wa-tg-01' },
  { phase: 'Phase 3', scope: 'Afrique de l’Ouest (Mali 19 Rég./156 Cercles, BJ, GH, CI, SN)', status: 'PILOT', users: '120 M+ utilisateurs', cell: 'cell-wa-ml-01 / bj / gh' },
  { phase: 'Phase 4', scope: 'Fédération Continentale ZLECAf (54 Pays)', status: 'PLANNED', users: '500 M+ utilisateurs', cell: '54 Cellules Souveraines' },
];

export const ReplicatorGovernanceModule: React.FC<Props> = ({
  instances,
  activeInstance,
  flags,
  pendingSyncCount,
  onSelectInstance,
  onCreateInstance,
  onToggleFlag,
  onRefreshSyncCount,
}) => {
  const [countryName, setCountryName] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [pilotRegion, setPilotRegion] = useState('');
  const [currency, setCurrency] = useState('FCFA');
  const [hierarchy, setHierarchy] = useState('Pays, Région, Département, Commune, Village');

  const initialCfg = getCloudConfig();
  const [supabaseUrl, setSupabaseUrl] = useState(initialCfg.supabaseUrl);
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(initialCfg.supabaseAnonKey);
  const [aiGatewayUrl, setAiGatewayUrl] = useState(initialCfg.aiGatewayUrl);
  const [syncMessage, setSyncMessage] = useState('');

  const handleDuplicate = (e: React.FormEvent) => {
    e.preventDefault();
    const code = countryCode.trim().toUpperCase().slice(0, 2);
    if (!countryName.trim() || code.length !== 2) return;
    const id = `inst-${code.toLowerCase()}-${Date.now().toString(36)}`;
    onCreateInstance({
      id,
      countryCode: code,
      countryName: countryName.trim(),
      flag: '🌍',
      currency: currency.trim() || 'FCFA',
      defaultLang: 'fr',
      capital: pilotRegion.trim() || countryName.trim(),
      pilotRegion: pilotRegion.trim() || countryName.trim(),
      hierarchyLabels: hierarchy.split(',').map((s) => s.trim()).filter(Boolean),
      centerLat: 9.5,
      centerLng: 1.5,
      population: 65000,
      isolatedDbName: `nenyo_cell_af_${code.toLowerCase()}_01`,
      createdAt: new Date().toISOString(),
    });
    setCountryName('');
    setCountryCode('');
    setPilotRegion('');
  };

  const handleSaveCloud = (e: React.FormEvent) => {
    e.preventDefault();
    saveCloudConfig({ supabaseUrl: supabaseUrl.trim(), supabaseAnonKey: supabaseAnonKey.trim(), aiGatewayUrl: aiGatewayUrl.trim() });
    setSyncMessage('Configuration Cloud Souverain enregistrée pour cette cellule pays.');
  };

  const handleFlushSync = async () => {
    const res = await flushOfflineQueueToSupabase();
    setSyncMessage(res.message);
    onRefreshSyncCount();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Feuille de Route Progressive & Cell-Based Security Architecture */}
      <div className="card card-highlight">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Server size={20} color="#6EE7B7" />
            <h3 style={{ fontSize: '1.1rem' }}>Architecture Cell-Based (Centaines de Millions d’Utilisateurs) &amp; Montée en Charge</h3>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className="badge badge-emerald"><ShieldCheck size={12} /> Cloudflare Edge + WAF + DDoS</span>
            <span className="badge badge-violet">Fédération Analytique ZLECAf (Read-Only)</span>
          </div>
        </div>

        <div className="grid-3">
          {SCALING_ROADMAP.map((r) => (
            <div key={r.phase} style={{ padding: 12, borderRadius: 12, background: 'rgba(13,13,43,0.7)', border: r.status === 'ACTIVE' ? '1px solid #00966E' : '1px solid var(--nenyo-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{r.phase}</strong>
                <span className={`badge ${r.status === 'ACTIVE' ? 'badge-emerald' : r.status === 'PILOT' ? 'badge-orange' : 'badge-violet'}`}>
                  {r.status}
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#F4F7FF', marginTop: 6 }}>{r.scope}</div>
              <div style={{ fontSize: '0.74rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>
                Capacité : {r.users} • <span className="mono">{r.cell}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Globe2 size={20} color="#6EE7B7" />
            <h3 style={{ fontSize: '1.08rem' }}>NENYO Replicator — Duplication Souveraine en 3 Étapes</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
            {instances.map((inst) => (
              <div
                key={inst.id}
                onClick={() => onSelectInstance(inst.id)}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  cursor: 'pointer',
                  background: inst.id === activeInstance.id ? 'rgba(0,150,110,0.22)' : 'var(--nenyo-surface-soft)',
                  border: inst.id === activeInstance.id ? '1px solid #00966E' : '1px solid var(--nenyo-border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong>{inst.flag} {inst.countryName}</strong>
                  <span className="badge badge-violet">{inst.isolatedDbName}</span>
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>
                  {inst.hierarchyLabels.join(' → ')} • {inst.currency}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleDuplicate} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="grid-2">
              <input className="input" value={countryName} onChange={(e) => setCountryName(e.target.value)} placeholder="Pays (ex : Bénin / Sénégal)" />
              <input className="input" maxLength={2} value={countryCode} onChange={(e) => setCountryCode(e.target.value)} placeholder="Code ISO (BJ)" />
            </div>
            <div className="grid-2">
              <input className="input" value={pilotRegion} onChange={(e) => setPilotRegion(e.target.value)} placeholder="Territoire pilote" />
              <input className="input" value={currency} onChange={(e) => setCurrency(e.target.value)} placeholder="Devise" />
            </div>
            <input className="input" value={hierarchy} onChange={(e) => setHierarchy(e.target.value)} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" type="submit">
                <PlusCircle size={16} /> Provisionner Cellule Pays
              </button>
              <button
                type="button"
                className="btn btn-emerald"
                onClick={() =>
                  downloadTextFile(
                    `nenyo_sovereign_${activeInstance.countryCode.toLowerCase()}.json`,
                    JSON.stringify({ instance: activeInstance, flags, exported_at: new Date().toISOString() }, null, 2),
                    'application/json'
                  )
                }
              >
                <Download size={16} /> Exporter JSON Souverain
              </button>
            </div>
          </form>
        </div>

        {/* Sovereign Cloud Connector + IndexedDB Sync Queue */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Database size={20} color="#FF6B35" />
              <h3 style={{ fontSize: '1.05rem' }}>Connecteur PostgreSQL / PostGIS &amp; Synchro IndexedDB</h3>
            </div>
            <span className="badge badge-orange">{pendingSyncCount} en file IndexedDB</span>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--nenyo-muted)', marginBottom: 12 }}>
            Architecture Offline-First (IndexedDB + USSD *855#). Connectez votre base PostgreSQL / Supabase dédiée pour activer la réplication temps réel de la cellule <strong>{activeInstance.isolatedDbName}</strong>.
          </p>

          <form onSubmit={handleSaveCloud} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label className="field-label">URL Supabase / PostgREST Souverain</label>
              <input className="input mono" value={supabaseUrl} onChange={(e) => setSupabaseUrl(e.target.value)} placeholder="https://xxxx.supabase.co" />
            </div>
            <div>
              <label className="field-label">Clé Publique Anon</label>
              <input className="input mono" type="password" value={supabaseAnonKey} onChange={(e) => setSupabaseAnonKey(e.target.value)} placeholder="eyJhbGciOi..." />
            </div>
            <div>
              <label className="field-label">URL Passerelle IA RAG (Edge Function)</label>
              <input className="input mono" value={aiGatewayUrl} onChange={(e) => setAiGatewayUrl(e.target.value)} placeholder="https://xxxx.supabase.co/functions/v1/nenyo-ai-rag" />
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-violet" type="submit">Enregistrer Connexion Cellule</button>
              <button type="button" className="btn btn-emerald" onClick={handleFlushSync}>
                <CloudUpload size={16} /> Synchroniser IndexedDB ({pendingSyncCount})
              </button>
            </div>
          </form>
          {syncMessage && (
            <div className="badge badge-emerald" style={{ marginTop: 12 }}>
              {syncMessage}
            </div>
          )}
        </div>
      </div>

      {/* Feature Flags Console */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <ToggleRight size={20} color="#FF6B35" />
          <h3 style={{ fontSize: '1.05rem' }}>Console Feature Flags Live — {activeInstance.countryCode}</h3>
        </div>
        <div className="grid-3">
          {(Object.keys(FLAG_LABELS) as ModuleKey[]).map((key) => {
            const enabled = flags[key];
            const locked = key === 'dashboard' || key === 'replicator';
            return (
              <div
                key={key}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: 'var(--nenyo-surface-soft)',
                  border: '1px solid var(--nenyo-border)',
                  gap: 8,
                }}
              >
                <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{FLAG_LABELS[key]}</span>
                <button
                  className={`btn ${enabled ? 'btn-emerald' : 'btn-ghost'}`}
                  style={{ padding: '5px 10px', fontSize: '0.76rem', opacity: locked ? 0.65 : 1 }}
                  disabled={locked}
                  onClick={() => onToggleFlag(key)}
                >
                  {enabled ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                  {enabled ? 'Actif' : 'Off'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
