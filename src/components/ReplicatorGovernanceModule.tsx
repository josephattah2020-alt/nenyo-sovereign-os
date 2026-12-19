import React, { useState } from 'react';
import { Globe2, ToggleLeft, ToggleRight, Download, PlusCircle, CloudUpload, Database } from 'lucide-react';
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
  dashboard: 'Cockpit Territorial',
  crowdfunding: 'Crowdfunding Escrow & Merkle ECDSA',
  wallet: 'Wallet & Mobile Money Multi-Rails',
  sig_reports: 'SIG Satellite, Signalements E2EE & IoT',
  egov: 'E-Gouvernement & Budget Participatif',
  community_finance: 'Tontines, Micro-Crédit & Crowdequity',
  observatory_ai: 'Observatoire, SROI & Policy IA',
  culture_media: 'WebRadio, Généalogie & Gamification',
  directories: 'Annuaires & Passerelle EQUIPMALL',
  identity: 'Identité W3C DID, Passkeys & 14 RBAC',
  replicator: 'NENYO Replicator, Cloud & Feature Flags',
};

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
      isolatedDbName: `nenyo_sovereign_${code.toLowerCase()}_01`,
      createdAt: new Date().toISOString(),
    });
    setCountryName('');
    setCountryCode('');
    setPilotRegion('');
  };

  const handleSaveCloud = (e: React.FormEvent) => {
    e.preventDefault();
    saveCloudConfig({ supabaseUrl: supabaseUrl.trim(), supabaseAnonKey: supabaseAnonKey.trim(), aiGatewayUrl: aiGatewayUrl.trim() });
    setSyncMessage('Configuration Cloud Souverain enregistrée pour cette instance.');
  };

  const handleFlushSync = async () => {
    const res = await flushOfflineQueueToSupabase();
    setSyncMessage(res.message);
    onRefreshSyncCount();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="grid-2">
        <div className="card card-highlight">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Globe2 size={20} color="#6EE7B7" />
            <h3 style={{ fontSize: '1.1rem' }}>NENYO Replicator — Déploiement Continental Isolé</h3>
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
                  background: inst.id === activeInstance.id ? 'rgba(0,150,110,0.22)' : 'rgba(13,13,43,0.65)',
                  border: inst.id === activeInstance.id ? '1px solid #00966E' : '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{inst.flag} {inst.countryName}</strong>
                  <span className="badge badge-violet">{inst.isolatedDbName}</span>
                </div>
                <div style={{ fontSize: '0.76rem', color: '#A5B4D4', marginTop: 4 }}>
                  {inst.hierarchyLabels.join(' → ')} • {inst.currency}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleDuplicate} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="grid-2">
              <input className="input" value={countryName} onChange={(e) => setCountryName(e.target.value)} placeholder="Pays (ex : Sénégal)" />
              <input className="input" maxLength={2} value={countryCode} onChange={(e) => setCountryCode(e.target.value)} placeholder="Code ISO (SN)" />
            </div>
            <div className="grid-2">
              <input className="input" value={pilotRegion} onChange={(e) => setPilotRegion(e.target.value)} placeholder="Territoire pilote" />
              <input className="input" value={currency} onChange={(e) => setCurrency(e.target.value)} placeholder="Devise" />
            </div>
            <input className="input" value={hierarchy} onChange={(e) => setHierarchy(e.target.value)} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" type="submit">
                <PlusCircle size={16} /> Dupliquer ce Pays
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
              <h3 style={{ fontSize: '1.05rem' }}>Connecteur PostgreSQL / Supabase &amp; Synchro IndexedDB</h3>
            </div>
            <span className="badge badge-orange">{pendingSyncCount} en file IndexedDB</span>
          </div>
          <p style={{ fontSize: '0.8rem', color: '#A5B4D4', marginBottom: 12 }}>
            Toutes vos actions terrain sont d’abord enregistrées dans <strong>IndexedDB</strong> (mode hors-ligne 72h+). Connectez ici votre instance PostgreSQL / Supabase dédiée NENYO pour synchroniser en temps réel.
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
              <button className="btn btn-violet" type="submit">Enregistrer Connexion Cloud</button>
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
                  background: 'rgba(13,13,43,0.65)',
                  border: '1px solid rgba(255,255,255,0.08)',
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
