import React, { useEffect, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { exportRowsToCsv, exportRowsToJson } from '../../services/dataExport';
import { fetchFromSupabaseTable } from '../../services/supabaseClient';

interface MarketPipelinePanelProps {
  marketId: string;
  tableName?: string;
  localCacheKey: string;
  title: string;
  accentColor?: string;
  refreshTrigger?: number;
}

export const MarketPipelinePanel: React.FC<MarketPipelinePanelProps> = ({
  marketId,
  tableName = 'marketplace_requests',
  localCacheKey,
  title,
  accentColor = '#0f766e',
  refreshTrigger = 0,
}) => {
  const [rows, setRows] = useState<Record<string, unknown>[]>(() => {
    const cached = readLocalCache<Record<string, unknown>[]>(localCacheKey);
    return Array.isArray(cached) ? cached : [];
  });
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'live' | 'local'>('idle');

  const hydrate = async () => {
    setSyncState('syncing');
    const query =
      tableName === 'marketplace_requests'
        ? `?market_id=eq.${encodeURIComponent(marketId)}&order=created_at.desc&limit=30`
        : '?order=created_at.desc&limit=30';
    const remote = await fetchFromSupabaseTable<Record<string, unknown>>(tableName, query);
    if (remote && remote.length > 0) {
      setRows(remote);
      writeLocalCache(localCacheKey, remote);
      setSyncState('live');
    } else {
      const cached = readLocalCache<Record<string, unknown>[]>(localCacheKey);
      if (Array.isArray(cached)) setRows(cached);
      setSyncState('local');
    }
  };

  useEffect(() => {
    void hydrate();
  }, [marketId, tableName, refreshTrigger]);

  return (
    <div style={{ marginTop: 12, padding: 12, borderRadius: 12, border: `1px solid ${accentColor}33`, background: '#f8fafc' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
        <div>
          <strong style={{ fontSize: '0.82rem', color: accentColor }}>{title} ({rows.length})</strong>
          <span style={{ marginLeft: 8, fontSize: '0.68rem', padding: '2px 7px', borderRadius: 99, background: syncState === 'live' ? '#dcfce7' : '#e2e8f0', color: syncState === 'live' ? '#166534' : '#334155', fontWeight: 700 }}>
            {syncState === 'live' ? 'Supabase LIVE' : syncState === 'syncing' ? 'Synchro…' : 'Cache local'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px' }} onClick={() => void hydrate()}>
            <RefreshCw size={12} /> Actualiser
          </button>
          <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px' }} onClick={() => exportRowsToCsv(rows, `nenyo_${marketId}_pipeline`)}>
            <Download size={12} /> CSV
          </button>
          <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px' }} onClick={() => exportRowsToJson(rows, `nenyo_${marketId}_pipeline`)}>
            <Download size={12} /> JSON
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Aucun dossier enregistré pour le moment sur cette verticale.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {rows.slice(0, 6).map((r, i) => {
            const label = String(r.crop || r.listing_title || r.provider_name || r.scope || `Dossier #${i + 1}`);
            const actor = String(r.buyer_name || r.client_name || r.organization || 'Client NENYO');
            const dt = String(r.created_at || '').slice(0, 10);
            const qty = r.quantity_kg ? `${r.quantity_kg} kg` : r.domain ? String(r.domain) : '';
            const est = r.estimated_fcfa ? `${Number(r.estimated_fcfa).toLocaleString('fr-FR')} FCFA` : '';
            return (
              <div key={String(r.id || `${marketId}-${i}`)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '6px 9px', borderRadius: 8, background: '#fff', border: '1px solid #e2e8f0', fontSize: '0.75rem' }}>
                <div>
                  <strong>{label}</strong>
                  <div style={{ color: '#64748b', fontSize: '0.7rem' }}>
                    {actor}{qty ? ` · ${qty}` : ''}{dt ? ` · ${dt}` : ''}
                  </div>
                </div>
                {est && <strong style={{ color: accentColor, whiteSpace: 'nowrap' }}>{est}</strong>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
