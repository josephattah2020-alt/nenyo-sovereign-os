import React, { useEffect, useState } from 'react';
import { ShieldAlert, ShieldCheck, UserPlus } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { withDemoFallback } from '../../services/demoConfig';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { fetchFromSupabaseTable, persistToSupabaseTable } from '../../services/supabaseClient';
import { DataOriginBadge, DataOriginState } from './DataOriginBadge';

interface DelegationRecord {
  refCode: string;
  delegatorName: string;
  delegateName: string;
  roleTitle: string;
  territoryScope: string;
  validUntil: string;
  reason: string;
  status: 'active' | 'revoked';
}

const DEL_KEY = 'nenyo_v31_delegations';
const SEED_DEL: DelegationRecord[] = [
  {
    refCode: 'DEL-2026-001',
    delegatorName: 'Admin Préfecture Danyi',
    delegateName: 'Ambassadeur Canton Atigba',
    roleTitle: 'Éditeur territorial délégué',
    territoryScope: 'Canton d’Atigba (sans accès parent)',
    validUntil: '2027-06-30',
    reason: 'Animation actualités locales & agenda',
    status: 'active',
  },
];

export const NenyoDelegationManager: React.FC = () => {
  const [items, setItems] = useState<DelegationRecord[]>(() =>
    withDemoFallback(readLocalCache<DelegationRecord[]>(DEL_KEY), SEED_DEL)
  );
  const [origin, setOrigin] = useState<DataOriginState>('demo_seed');
  const [delegateName, setDelegateName] = useState('');
  const [territoryScope, setTerritoryScope] = useState('');
  const [validUntil, setValidUntil] = useState('2027-06-30');
  const [reason, setReason] = useState('');

  useEffect(() => {
    let alive = true;
    void fetchFromSupabaseTable<{
      ref_code: string;
      delegator_name: string;
      delegate_name: string;
      role_title: string;
      territory_scope: string;
      valid_until: string;
      reason: string;
      status: 'active' | 'revoked';
    }>('nenyo_admin_delegations', '?select=ref_code,delegator_name,delegate_name,role_title,territory_scope,valid_until,reason,status&order=created_at.desc&limit=50').then((rows) => {
      if (!alive || !Array.isArray(rows) || rows.length === 0) return;
      const mapped: DelegationRecord[] = rows.map((r) => ({
        refCode: r.ref_code,
        delegatorName: r.delegator_name,
        delegateName: r.delegate_name,
        roleTitle: r.role_title,
        territoryScope: r.territory_scope,
        validUntil: r.valid_until,
        reason: r.reason,
        status: r.status === 'revoked' ? 'revoked' : 'active',
      }));
      setItems(mapped);
      writeLocalCache(DEL_KEY, mapped);
      setOrigin('server_live');
    });
    return () => { alive = false; };
  }, []);

  const addDelegation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!delegateName.trim() || !territoryScope.trim()) return;
    const refCode = `DEL-2026-${Math.floor(100 + Math.random() * 899)}`;
    const rec: DelegationRecord = {
      refCode,
      delegatorName: 'Super Admin / Autorité',
      delegateName: delegateName.trim(),
      roleTitle: 'Administrateur délégué borné',
      territoryScope: territoryScope.trim(),
      validUntil,
      reason: reason.trim() || 'Mandat territorial limité',
      status: 'active',
    };
    const next = [rec, ...items];
    setItems(next);
    writeLocalCache(DEL_KEY, next);
    const payload = {
      ref_code: refCode,
      delegator_name: rec.delegatorName,
      delegate_name: rec.delegateName,
      role_title: rec.roleTitle,
      territory_scope: rec.territoryScope,
      valid_until: rec.validUntil,
      reason: rec.reason,
      status: 'active',
    };
    const res = await persistToSupabaseTable('nenyo_admin_delegations', payload, 'POST');
    if (res.ok) setOrigin('server_live');
    else {
      void enqueueOfflineMutation('nenyo_admin_delegations', 'INSERT', payload);
      setOrigin('pending_sync');
    }
    setDelegateName('');
    setTerritoryScope('');
    setReason('');
  };

  const revoke = async (refCode: string) => {
    const next = items.map((d) => (d.refCode === refCode ? { ...d, status: 'revoked' as const } : d));
    setItems(next);
    writeLocalCache(DEL_KEY, next);
    const res = await persistToSupabaseTable(
      'nenyo_admin_delegations',
      { status: 'revoked', revoked_at: new Date().toISOString() },
      'PATCH',
      `?ref_code=eq.${encodeURIComponent(refCode)}`
    );
    setOrigin(res.ok ? 'server_live' : 'pending_sync');
  };

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <div>
          <div className="v6-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={13} /> DÉLÉGATION ADMINISTRATIVE BORNÉE &amp; RÉVOCABLE
          </div>
          <h3 className="v6-h3">Périmètres stricts, dates d’expiration &amp; garde-fous anti-escalade</h3>
        </div>
        <DataOriginBadge state={origin} />
      </div>

      <form onSubmit={(e) => void addDelegation(e)} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 6, marginBottom: 12 }}>
        <input type="text" placeholder="Délégataire *" value={delegateName} onChange={(e) => setDelegateName(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }} required />
        <input type="text" placeholder="Périmètre exact (ex: Canton Atigba) *" value={territoryScope} onChange={(e) => setTerritoryScope(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }} required />
        <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }} />
        <input type="text" placeholder="Motif du mandat" value={reason} onChange={(e) => setReason(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }} />
        <button type="submit" className="v6-btn-primary" style={{ fontSize: '0.74rem', padding: '6px 12px' }}><UserPlus size={13} /> Déléguer</button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {items.map((d) => (
          <div key={d.refCode} style={{ padding: 9, borderRadius: 10, border: '1px solid #e2e8f0', background: d.status === 'active' ? '#fff' : '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <strong style={{ fontSize: '0.8rem' }}>{d.refCode} · {d.delegateName}</strong>
              <div style={{ fontSize: '0.71rem', color: '#475569' }}>{d.territoryScope} · Expire le {d.validUntil} · {d.reason}</div>
            </div>
            {d.status === 'active' ? (
              <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px', color: '#991b1b' }} onClick={() => void revoke(d.refCode)}>
                <ShieldAlert size={12} /> Révoquer
              </button>
            ) : (
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#991b1b' }}>Révoquée</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
