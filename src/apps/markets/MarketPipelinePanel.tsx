import React, { useEffect, useState } from 'react';
import { Download, Plus, RefreshCw, Save } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { exportRowsToCsv, exportRowsToJson } from '../../services/dataExport';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { fetchFromSupabaseTable, persistToSupabaseTable } from '../../services/supabaseClient';
import { DataOriginBadge } from '../../components/v6/DataOriginBadge';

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
  tableName = 'nenyo_marketplace_records',
  localCacheKey,
  title,
  accentColor = '#0f766e',
  refreshTrigger = 0,
}) => {
  const [rows, setRows] = useState<Record<string, unknown>[]>(() => {
    const cached = readLocalCache<Record<string, unknown>[]>(localCacheKey);
    return Array.isArray(cached) ? cached : [];
  });
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'live' | 'local' | 'pending'>('idle');
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newActor, setNewActor] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const hydrate = async () => {
    setSyncState('syncing');
    const targetTable = tableName === 'marketplace_requests' ? 'nenyo_marketplace_records' : tableName;
    const query =
      targetTable === 'nenyo_marketplace_records'
        ? `?market_id=eq.${encodeURIComponent(marketId)}&order=created_at.desc&limit=30`
        : '?order=created_at.desc&limit=30';
    const remote = await fetchFromSupabaseTable<Record<string, unknown>>(targetTable, query);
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

  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const nowIso = new Date().toISOString();
    const record: Record<string, unknown> = {
      market_id: marketId,
      title: newTitle.trim(),
      actor_name: newActor.trim() || 'Acteur NENYO',
      estimated_fcfa: Math.max(0, Number(newAmount) || 0),
      status: 'published',
      payload_json: { source: 'market_pipeline_panel' },
      created_at: nowIso,
      updated_at: nowIso,
    };

    const nextRows = [record, ...rows];
    setRows(nextRows);
    writeLocalCache(localCacheKey, nextRows);

    const res = await persistToSupabaseTable('nenyo_marketplace_records', record, 'POST');
    if (res.ok) {
      setSyncState('live');
      setNotice('Dossier enregistré directement dans Supabase.');
    } else {
      void enqueueOfflineMutation('nenyo_marketplace_records', 'INSERT', record);
      setSyncState('pending');
      setNotice('Dossier sauvegardé localement et mis en file de synchronisation.');
    }
    setNewTitle('');
    setNewActor('');
    setNewAmount('');
    setShowForm(false);
  };

  return (
    <div style={{ marginTop: 12, padding: 12, borderRadius: 12, border: `1px solid ${accentColor}33`, background: '#f8fafc' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
        <div>
          <strong style={{ fontSize: '0.82rem', color: accentColor }}>{title} ({rows.length})</strong>
          <span style={{ marginLeft: 8 }}>
            <DataOriginBadge state={syncState === 'live' ? 'server_live' : syncState === 'syncing' || syncState === 'pending' ? 'pending_sync' : 'local_saved'} />
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="v6-btn-primary" style={{ fontSize: '0.7rem', padding: '4px 9px' }} onClick={() => setShowForm((v) => !v)}>
            <Plus size={12} /> Nouveau dossier
          </button>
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

      {notice && (
        <div style={{ marginBottom: 8, padding: '6px 9px', borderRadius: 8, background: '#ecfdf5', color: '#065f46', fontSize: '0.72rem' }}>
          {notice}
        </div>
      )}

      {showForm && (
        <form onSubmit={(e) => void handleSaveRecord(e)} style={{ marginBottom: 10, padding: 10, borderRadius: 10, background: '#fff', border: '1px solid #cbd5e1', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
          <input type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Titre / Produit / Besoin" style={{ padding: '6px 8px', borderRadius: 7, border: '1px solid #cbd5e1', fontSize: '0.75rem' }} />
          <input type="text" value={newActor} onChange={(e) => setNewActor(e.target.value)} placeholder="Organisation / Acheteur" style={{ padding: '6px 8px', borderRadius: 7, border: '1px solid #cbd5e1', fontSize: '0.75rem' }} />
          <input type="number" min={0} value={newAmount} onChange={(e) => setNewAmount(e.target.value)} placeholder="Montant estimé (FCFA)" style={{ padding: '6px 8px', borderRadius: 7, border: '1px solid #cbd5e1', fontSize: '0.75rem' }} />
          <button type="submit" className="v6-btn-primary" style={{ fontSize: '0.74rem', padding: '6px 10px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
            <Save size={12} /> Enregistrer (SQL)
          </button>
        </form>
      )}

      {rows.length === 0 ? (
        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Aucun dossier enregistré pour le moment sur cette verticale.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {rows.slice(0, 6).map((r, i) => {
            const label = String(r.title || r.crop || r.listing_title || r.provider_name || r.scope || `Dossier #${i + 1}`);
            const actor = String(r.actor_name || r.buyer_name || r.client_name || r.organization || 'Client NENYO');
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
