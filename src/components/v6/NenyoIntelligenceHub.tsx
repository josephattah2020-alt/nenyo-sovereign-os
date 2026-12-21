import React, { useEffect, useState } from 'react';
import { BarChart3, Download, Plus, RefreshCw } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { withDemoFallback } from '../../services/demoConfig';
import { exportRowsToCsv, exportRowsToJson } from '../../services/dataExport';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { fetchFromSupabaseTable, persistToSupabaseTable } from '../../services/supabaseClient';
import { DataOriginBadge, DataOriginState } from './DataOriginBadge';

type DataKind = 'observed' | 'estimated' | 'projected';

interface IndicatorEntry {
  code: string;
  label: string;
  domain: string;
  formula: string;
  unit: string;
  frequency: string;
  sourceName: string;
  periodLabel: string;
  dataKind: DataKind;
  qualityScore: number;
  visibility: 'public' | 'institutional' | 'admin';
}

const IND_KEY = 'nenyo_v303_indicators';
const SEED_INDICATORS: IndicatorEntry[] = [
  {
    code: 'POP-RGPH5',
    label: 'Population résidente recensée',
    domain: 'Démographie',
    formula: 'Dénombrement exhaustif INSEED RGPH-5',
    unit: 'habitants',
    frequency: 'décennale',
    sourceName: 'INSEED Togo (RGPH-5)',
    periodLabel: '2022',
    dataKind: 'observed',
    qualityScore: 96,
    visibility: 'public',
  },
  {
    code: 'AGRO-CAFE-YLD',
    label: 'Production annuelle estimée Café Robusta',
    domain: 'Économie & Agro',
    formula: 'Surface coopératives × rendement moyen zone Plateaux',
    unit: 'tonnes',
    frequency: 'annuelle',
    sourceName: 'Coopératives Danyi (agrégation pilote)',
    periodLabel: '2026',
    dataKind: 'estimated',
    qualityScore: 78,
    visibility: 'public',
  },
  {
    code: 'SOLAR-ACCESS-2030',
    label: 'Couverture solaire rurale projetée',
    domain: 'Infrastructure',
    formula: 'Capacité installée + pipeline projets financés',
    unit: '%',
    frequency: 'annuelle',
    sourceName: 'Scénario NENYO Intelligence',
    periodLabel: '2026–2030',
    dataKind: 'projected',
    qualityScore: 65,
    visibility: 'institutional',
  },
];

const KIND_META: Record<DataKind, { label: string; bg: string; color: string }> = {
  observed: { label: 'Observé', bg: '#dcfce7', color: '#166534' },
  estimated: { label: 'Estimé', bg: '#fef3c7', color: '#92400e' },
  projected: { label: 'Projeté', bg: '#ede9fe', color: '#5b21b6' },
};

export const NenyoIntelligenceHub: React.FC = () => {
  const [items, setItems] = useState<IndicatorEntry[]>(() =>
    withDemoFallback(readLocalCache<IndicatorEntry[]>(IND_KEY), SEED_INDICATORS)
  );
  const [filterKind, setFilterKind] = useState<'all' | DataKind>('all');
  const [originState, setOriginState] = useState<DataOriginState>('demo_seed');
  const [code, setCode] = useState('');
  const [label, setLabel] = useState('');
  const [unit, setUnit] = useState('%');
  const [sourceName, setSourceName] = useState('');
  const [dataKind, setDataKind] = useState<DataKind>('observed');

  const hydrate = async () => {
    setOriginState('pending_sync');
    const rows = await fetchFromSupabaseTable<Record<string, unknown>>(
      'nenyo_indicator_dictionary',
      '?order=updated_at.desc&limit=50'
    );
    if (rows && rows.length > 0) {
      const mapped: IndicatorEntry[] = rows.map((r, i) => ({
        code: String(r.code || `IND-${i}`),
        label: String(r.label || 'Indicateur'),
        domain: String(r.domain || 'Général'),
        formula: String(r.formula || 'Non précisée'),
        unit: String(r.unit || 'unité'),
        frequency: String(r.frequency || 'monthly'),
        sourceName: String(r.source_name || 'Source NENYO'),
        periodLabel: String(r.period_label || '2026'),
        dataKind: (['observed', 'estimated', 'projected'].includes(String(r.data_kind))
          ? String(r.data_kind)
          : 'observed') as DataKind,
        qualityScore: Number(r.quality_score) || 80,
        visibility: (['public', 'institutional', 'admin'].includes(String(r.visibility))
          ? String(r.visibility)
          : 'public') as IndicatorEntry['visibility'],
      }));
      setItems(mapped);
      writeLocalCache(IND_KEY, mapped);
      setOriginState('server_live');
    } else {
      setOriginState('local_saved');
    }
  };

  useEffect(() => {
    void hydrate();
  }, []);

  const addIndicator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !label.trim()) return;
    const entry: IndicatorEntry = {
      code: code.trim().toUpperCase(),
      label: label.trim(),
      domain: 'Territoire',
      formula: 'Saisie vérifiée via NENYO Intelligence',
      unit: unit.trim() || 'unité',
      frequency: 'quarterly',
      sourceName: sourceName.trim() || 'Collecte terrain',
      periodLabel: '2026',
      dataKind,
      qualityScore: dataKind === 'observed' ? 90 : dataKind === 'estimated' ? 75 : 60,
      visibility: 'public',
    };
    const next = [entry, ...items.filter((x) => x.code !== entry.code)];
    setItems(next);
    writeLocalCache(IND_KEY, next);
    const payload = {
      code: entry.code,
      label: entry.label,
      domain: entry.domain,
      formula: entry.formula,
      unit: entry.unit,
      frequency: entry.frequency,
      source_name: entry.sourceName,
      period_label: entry.periodLabel,
      data_kind: entry.dataKind,
      quality_score: entry.qualityScore,
      visibility: entry.visibility,
    };
    const res = await persistToSupabaseTable('nenyo_indicator_dictionary', payload, 'POST');
    if (res.ok) {
      setOriginState('server_live');
    } else {
      void enqueueOfflineMutation('nenyo_indicator_dictionary', 'INSERT', payload);
      setOriginState('pending_sync');
    }
    setCode('');
    setLabel('');
    setSourceName('');
  };

  const visible = filterKind === 'all' ? items : items.filter((i) => i.dataKind === filterKind);

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <div>
          <div className="v6-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <BarChart3 size={13} /> NENYO INTELLIGENCE · DICTIONNAIRE D’INDICATEURS
          </div>
          <h3 className="v6-h3">Sources, qualité &amp; distinction Observé / Estimé / Projeté</h3>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <DataOriginBadge state={originState} />
          <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px' }} onClick={() => void hydrate()}>
            <RefreshCw size={12} /> Actualiser
          </button>
          <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px' }} onClick={() => exportRowsToCsv(visible as unknown as Record<string, unknown>[], 'nenyo_indicators')}>
            <Download size={12} /> CSV
          </button>
          <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px' }} onClick={() => exportRowsToJson(visible as unknown as Record<string, unknown>[], 'nenyo_indicators')}>
            <Download size={12} /> JSON
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
        {(['all', 'observed', 'estimated', 'projected'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilterKind(k)}
            style={{
              fontSize: '0.72rem',
              padding: '4px 10px',
              borderRadius: 99,
              cursor: 'pointer',
              fontWeight: 700,
              border: filterKind === k ? '1.5px solid #0f766e' : '1px solid #cbd5e1',
              background: filterKind === k ? '#f0fdfa' : '#fff',
              color: filterKind === k ? '#0f766e' : '#475569',
            }}
          >
            {k === 'all' ? `Tous (${items.length})` : KIND_META[k].label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 8, marginBottom: 12 }}>
        {visible.map((ind) => {
          const km = KIND_META[ind.dataKind];
          return (
            <div key={ind.code} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: '0.76rem', color: '#0f172a' }}>{ind.code}</strong>
                <span style={{ fontSize: '0.66rem', fontWeight: 700, padding: '2px 7px', borderRadius: 99, background: km.bg, color: km.color }}>
                  {km.label}
                </span>
              </div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, marginTop: 4 }}>{ind.label}</div>
              <div style={{ fontSize: '0.7rem', color: '#475569', marginTop: 3 }}>
                Source : {ind.sourceName} · {ind.periodLabel} · Unité : <strong>{ind.unit}</strong>
              </div>
              <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: 2 }}>
                Qualité : <strong>{ind.qualityScore}/100</strong> · {ind.frequency}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={(e) => void addIndicator(e)} style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <input type="text" placeholder="Code (ex: EDU-SCOLL)" value={code} onChange={(e) => setCode(e.target.value)} style={{ width: 130, padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.74rem' }} required />
        <input type="text" placeholder="Libellé de l’indicateur" value={label} onChange={(e) => setLabel(e.target.value)} style={{ flex: 1, minWidth: 180, padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.74rem' }} required />
        <input type="text" placeholder="Unité" value={unit} onChange={(e) => setUnit(e.target.value)} style={{ width: 70, padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.74rem' }} />
        <input type="text" placeholder="Source officielle" value={sourceName} onChange={(e) => setSourceName(e.target.value)} style={{ width: 140, padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.74rem' }} />
        <select value={dataKind} onChange={(e) => setDataKind(e.target.value as DataKind)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.74rem' }}>
          <option value="observed">Observé</option>
          <option value="estimated">Estimé</option>
          <option value="projected">Projeté</option>
        </select>
        <button type="submit" className="v6-btn-primary" style={{ fontSize: '0.74rem', padding: '6px 12px' }}>
          <Plus size={13} /> Ajouter
        </button>
      </form>
    </div>
  );
};
