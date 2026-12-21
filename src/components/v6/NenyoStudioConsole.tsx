import React, { useEffect, useState } from 'react';
import { Download, Globe, Layers, RefreshCw, Save, Settings, ShieldCheck, ToggleLeft, ToggleRight } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { exportRowsToJson } from '../../services/dataExport';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { fetchFromSupabaseTable, persistToSupabaseTable } from '../../services/supabaseClient';
import { DataOriginBadge, DataOriginState } from './DataOriginBadge';

interface StudioCountryConfig {
  code: string;
  name: string;
  currency: string;
  levels: string[];
  active: boolean;
}

interface StudioModuleToggle {
  id: string;
  label: string;
  domain: string;
  enabled: boolean;
  commissionPct: number;
}

type StudioWorkflowStatus = 'draft' | 'validated' | 'published' | 'archived';

const COUNTRIES_KEY = 'nenyo_v30_studio_countries';
const MODULES_KEY = 'nenyo_v30_studio_modules';
const WORKFLOW_ORDER: StudioWorkflowStatus[] = ['draft', 'validated', 'published', 'archived'];

const DEFAULT_COUNTRIES: StudioCountryConfig[] = [
  { code: 'TG', name: 'Togo', currency: 'XOF', levels: ['Région', 'Préfecture', 'Commune', 'Canton', 'Village'], active: true },
  { code: 'BJ', name: 'Bénin', currency: 'XOF', levels: ['Département', 'Commune', 'Arrondissement', 'Village'], active: true },
  { code: 'CI', name: 'Côte d’Ivoire', currency: 'XOF', levels: ['District', 'Région', 'Département', 'Sous-préfecture', 'Village'], active: true },
  { code: 'SN', name: 'Sénégal', currency: 'XOF', levels: ['Région', 'Département', 'Arrondissement', 'Commune'], active: true },
  { code: 'GH', name: 'Ghana', currency: 'GHS', levels: ['Region', 'District', 'Town', 'Community'], active: false },
];

const DEFAULT_MODULES: StudioModuleToggle[] = [
  { id: 'trade_b2b', label: 'Trade & Produits B2B', domain: 'Marketplaces', enabled: true, commissionPct: 2.5 },
  { id: 'agro', label: 'Agri & Coopératives', domain: 'Marketplaces', enabled: true, commissionPct: 1.5 },
  { id: 'tontine', label: 'Tontine digitale', domain: 'Civic Fintech', enabled: true, commissionPct: 0.5 },
  { id: 'budget', label: 'Budget participatif', domain: 'Gouvernance', enabled: true, commissionPct: 0 },
  { id: 'crowdfunding', label: 'Mobilisation & Projets', domain: 'Développement', enabled: true, commissionPct: 3.0 },
  { id: 'media_hub', label: 'NENYO Media Hub', domain: 'Communauté', enabled: true, commissionPct: 0 },
  { id: 'careers_ats', label: 'Talent & ATS Emploi', domain: 'Marketplaces', enabled: true, commissionPct: 2.0 },
];

export const NenyoStudioConsole: React.FC = () => {
  const [countries, setCountries] = useState<StudioCountryConfig[]>(() => readLocalCache(COUNTRIES_KEY) || DEFAULT_COUNTRIES);
  const [modules, setModules] = useState<StudioModuleToggle[]>(() => readLocalCache(MODULES_KEY) || DEFAULT_MODULES);
  const [prefectureThreshold, setPrefectureThreshold] = useState<number>(5000000);
  const [workflowStatus, setWorkflowStatus] = useState<StudioWorkflowStatus>('draft');
  const [version, setVersion] = useState<number>(1);
  const [originState, setOriginState] = useState<DataOriginState>('demo_seed');
  const [newCountryName, setNewCountryName] = useState('');
  const [newCountryCode, setNewCountryCode] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const hydrate = async () => {
    setOriginState('pending_sync');
    const rows = await fetchFromSupabaseTable<Record<string, unknown>>(
      'nenyo_studio_configs',
      '?config_key=eq.global_default&limit=1'
    );
    if (rows && rows.length > 0) {
      const r = rows[0];
      if (Array.isArray(r.countries_json) && r.countries_json.length > 0) {
        setCountries(r.countries_json as StudioCountryConfig[]);
        writeLocalCache(COUNTRIES_KEY, r.countries_json);
      }
      if (Array.isArray(r.modules_json) && r.modules_json.length > 0) {
        setModules(r.modules_json as StudioModuleToggle[]);
        writeLocalCache(MODULES_KEY, r.modules_json);
      }
      if (typeof r.prefecture_threshold_xof === 'number') setPrefectureThreshold(r.prefecture_threshold_xof);
      if (typeof r.version === 'number') setVersion(r.version);
      if (WORKFLOW_ORDER.includes(String(r.workflow_status) as StudioWorkflowStatus)) {
        setWorkflowStatus(String(r.workflow_status) as StudioWorkflowStatus);
      }
      setOriginState('server_live');
    } else {
      setOriginState('local_saved');
    }
  };

  useEffect(() => {
    void hydrate();
  }, []);

  const persistStudio = async (nextStatus: StudioWorkflowStatus = workflowStatus) => {
    const nextVersion = version + 1;
    const payload = {
      config_key: 'global_default',
      version: nextVersion,
      countries_json: countries,
      modules_json: modules,
      prefecture_threshold_xof: prefectureThreshold,
      workflow_status: nextStatus,
      updated_at: new Date().toISOString(),
    };
    const res = await persistToSupabaseTable('nenyo_studio_configs', payload, 'PATCH', '?config_key=eq.global_default');
    const ok = res.ok ? res : await persistToSupabaseTable('nenyo_studio_configs', payload, 'POST');
    if (ok.ok) {
      setVersion(nextVersion);
      setWorkflowStatus(nextStatus);
      setOriginState('server_live');
      setFeedback(`Configuration v${nextVersion} (${nextStatus}) enregistrée sur Supabase.`);
    } else {
      void enqueueOfflineMutation('nenyo_studio_configs', 'UPDATE', payload);
      setVersion(nextVersion);
      setWorkflowStatus(nextStatus);
      setOriginState('pending_sync');
      setFeedback(`Configuration v${nextVersion} mise en file hors-ligne (synchronisation auto au retour réseau).`);
    }
  };

  const toggleCountry = (code: string) => {
    const next = countries.map((c) => (c.code === code ? { ...c, active: !c.active } : c));
    setCountries(next);
    writeLocalCache(COUNTRIES_KEY, next);
    setOriginState('local_saved');
  };

  const addCountry = (e: React.FormEvent) => {
    e.preventDefault();
    const code = newCountryCode.trim().toUpperCase().slice(0, 3);
    const name = newCountryName.trim();
    if (!code || !name || countries.some((c) => c.code === code)) return;
    const next = [...countries, { code, name, currency: 'XOF', levels: ['Région', 'Préfecture', 'Commune', 'Village'], active: true }];
    setCountries(next);
    writeLocalCache(COUNTRIES_KEY, next);
    setNewCountryName('');
    setNewCountryCode('');
    setOriginState('local_saved');
  };

  const toggleModule = (id: string) => {
    const next = modules.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m));
    setModules(next);
    writeLocalCache(MODULES_KEY, next);
    setOriginState('local_saved');
  };

  const updateCommission = (id: string, val: number) => {
    const next = modules.map((m) => (m.id === id ? { ...m, commissionPct: Math.max(0, Math.min(25, val)) } : m));
    setModules(next);
    writeLocalCache(MODULES_KEY, next);
    setOriginState('local_saved');
  };

  const exportConfig = () => {
    exportRowsToJson(
      [
        { section: 'meta', version, workflow_status: workflowStatus, prefecture_threshold_xof: prefectureThreshold },
        { section: 'countries', items: countries },
        { section: 'modules', items: modules },
      ],
      'nenyo_studio_config_v30_2'
    );
  };

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <div>
          <div className="v6-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Settings size={13} /> NENYO STUDIO v{version} · {workflowStatus.toUpperCase()}
          </div>
          <h3 className="v6-h3">Pays, hiérarchies, modules, commissions &amp; cycle de publication</h3>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <DataOriginBadge state={originState} />
          <button type="button" className="v6-btn-ghost" onClick={() => void hydrate()} style={{ fontSize: '0.72rem', padding: '5px 8px' }}>
            <RefreshCw size={12} /> Actualiser
          </button>
          <button type="button" className="v6-btn-ghost" onClick={exportConfig} style={{ fontSize: '0.72rem', padding: '5px 8px' }}>
            <Download size={12} /> JSON
          </button>
        </div>
      </div>

      {/* Editorial workflow controls */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12, padding: 8, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#334155', marginRight: 4 }}>Workflow :</span>
        {WORKFLOW_ORDER.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => void persistStudio(st)}
            style={{
              fontSize: '0.7rem',
              padding: '4px 10px',
              borderRadius: 99,
              cursor: 'pointer',
              fontWeight: 700,
              border: workflowStatus === st ? '1.5px solid #4f46e5' : '1px solid #cbd5e1',
              background: workflowStatus === st ? '#eef2ff' : '#fff',
              color: workflowStatus === st ? '#3730a3' : '#475569',
            }}
          >
            {st === 'draft' ? 'Brouillon' : st === 'validated' ? 'Validé' : st === 'published' ? 'Publié' : 'Archivé'}
          </button>
        ))}
        <button type="button" className="v6-btn-primary" onClick={() => void persistStudio()} style={{ marginLeft: 'auto', fontSize: '0.72rem', padding: '5px 12px' }}>
          <Save size={12} /> Enregistrer Supabase
        </button>
      </div>

      {feedback && (
        <div style={{ marginBottom: 10, padding: '7px 10px', borderRadius: 8, background: '#f0fdf4', border: '1px solid #86efac', color: '#166534', fontSize: '0.76rem' }}>
          {feedback}
        </div>
      )}

      {/* Multi-country hierarchy */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
          <Globe size={14} /> Pays &amp; niveaux administratifs ({countries.filter((c) => c.active).length}/{countries.length} actifs)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
          {countries.map((c) => (
            <div key={c.code} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', background: c.active ? '#f0fdf4' : '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div>
                <strong style={{ fontSize: '0.82rem' }}>{c.code} — {c.name} ({c.currency})</strong>
                <div style={{ fontSize: '0.7rem', color: '#475569', marginTop: 2 }}>{c.levels.join(' → ')}</div>
              </div>
              <button type="button" onClick={() => toggleCountry(c.code)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: c.active ? '#166534' : '#64748b' }} aria-label={`Basculer ${c.name}`}>
                {c.active ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
              </button>
            </div>
          ))}
        </div>
        <form onSubmit={addCountry} style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
          <input type="text" placeholder="Code (ex: BF)" value={newCountryCode} onChange={(e) => setNewCountryCode(e.target.value)} style={{ width: 90, padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.76rem' }} />
          <input type="text" placeholder="Nom du pays (ex: Burkina Faso)" value={newCountryName} onChange={(e) => setNewCountryName(e.target.value)} style={{ flex: 1, minWidth: 160, padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.76rem' }} />
          <button type="submit" className="v6-btn-primary" style={{ fontSize: '0.74rem', padding: '6px 12px' }}>Ajouter un pays</button>
        </form>
      </div>

      {/* Module toggles & commissions */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
          <Layers size={14} /> Activation des modules &amp; barème des commissions (%)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 8 }}>
          {modules.map((m) => (
            <div key={m.id} style={{ padding: 9, borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <strong style={{ fontSize: '0.78rem' }}>{m.label}</strong>
                <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{m.domain}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={25}
                  value={m.commissionPct}
                  onChange={(e) => updateCommission(m.id, Number(e.target.value))}
                  style={{ width: 54, padding: '3px 5px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: '0.72rem' }}
                  aria-label={`Commission ${m.label}`}
                />
                <button type="button" onClick={() => toggleModule(m.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: m.enabled ? '#0f766e' : '#94a3b8' }} aria-label={`Activer ${m.label}`}>
                  {m.enabled ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Validation threshold */}
      <div style={{ padding: 10, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <ShieldCheck size={14} color="#4f46e5" />
          <span>Seuil d’escalade automatique <strong>Préfecture</strong> (gouvernance multi-niveaux)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <input
            type="number"
            step={500000}
            min={500000}
            value={prefectureThreshold}
            onChange={(e) => { setPrefectureThreshold(Math.max(500000, Number(e.target.value) || 5000000)); setOriginState('local_saved'); }}
            style={{ width: 130, padding: '5px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.78rem' }}
          />
          <span style={{ fontSize: '0.74rem', fontWeight: 700 }}>FCFA</span>
        </div>
      </div>
    </div>
  );
};
