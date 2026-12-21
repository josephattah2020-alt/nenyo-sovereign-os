import React, { useState } from 'react';
import { CheckCircle2, LifeBuoy, Plus, ShieldAlert } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { withDemoFallback } from '../../services/demoConfig';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { persistToSupabaseTable } from '../../services/supabaseClient';
import { DataOriginBadge, DataOriginState } from './DataOriginBadge';

type TicketCategory = 'support' | 'dispute' | 'report' | 'appeal' | 'privacy';
type TicketPriority = 'low' | 'normal' | 'high' | 'critical';
type TicketStatus = 'open' | 'in_review' | 'resolved' | 'escalated';

interface SupportTicket {
  refCode: string;
  category: TicketCategory;
  subject: string;
  description: string;
  priority: TicketPriority;
  slaHours: number;
  status: TicketStatus;
  createdAt: string;
}

const TICKETS_KEY = 'nenyo_v32_support_tickets';

const CATEGORY_LABELS: Record<TicketCategory, string> = {
  support: 'Assistance',
  dispute: 'Litige commercial',
  report: 'Signalement',
  appeal: 'Recours',
  privacy: 'Confidentialité',
};

const STATUS_LABELS: Record<TicketStatus, string> = {
  open: 'Ouvert',
  in_review: 'En revue',
  resolved: 'Résolu',
  escalated: 'Escaladé',
};

const SEED_TICKETS: SupportTicket[] = [
  {
    refCode: 'TKT-2026-101',
    category: 'support',
    subject: 'Vérification badge KYC producteur',
    description: 'Contrôle des justificatifs coopérative région Plateaux.',
    priority: 'normal',
    slaHours: 24,
    status: 'in_review',
    createdAt: '2026-12-20',
  },
];

export const SupportTrustCenter: React.FC<{ territoryScope?: string }> = ({ territoryScope = 'continent' }) => {
  const [tickets, setTickets] = useState<SupportTicket[]>(() =>
    withDemoFallback(readLocalCache<SupportTicket[]>(TICKETS_KEY), SEED_TICKETS)
  );
  const [origin, setOrigin] = useState<DataOriginState>('demo_seed');
  const [category, setCategory] = useState<TicketCategory>('support');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('normal');

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    const refCode = `TKT-2026-${Math.floor(200 + Math.random() * 799)}`;
    const slaHours = priority === 'critical' ? 4 : priority === 'high' ? 12 : 48;
    const rec: SupportTicket = {
      refCode,
      category,
      subject: subject.trim(),
      description: description.trim() || 'Dossier ouvert depuis le centre Support & Trust.',
      priority,
      slaHours,
      status: 'open',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const next = [rec, ...tickets];
    setTickets(next);
    writeLocalCache(TICKETS_KEY, next);
    const payload = {
      ref_code: rec.refCode,
      category: rec.category,
      subject: rec.subject,
      description: rec.description,
      territory_scope: territoryScope,
      priority: rec.priority,
      sla_hours: rec.slaHours,
      status: 'open',
    };
    const res = await persistToSupabaseTable('nenyo_support_tickets', payload, 'POST');
    if (res.ok) setOrigin('server_live');
    else {
      void enqueueOfflineMutation('nenyo_support_tickets', 'INSERT', payload);
      setOrigin('pending_sync');
    }
    setSubject('');
    setDescription('');
  };

  const advanceStatus = async (refCode: string, nextStatus: TicketStatus) => {
    const next = tickets.map((t) => (t.refCode === refCode ? { ...t, status: nextStatus } : t));
    setTickets(next);
    writeLocalCache(TICKETS_KEY, next);
    const res = await persistToSupabaseTable(
      'nenyo_support_tickets',
      { status: nextStatus, updated_at: new Date().toISOString() },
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
            <LifeBuoy size={13} /> SUPPORT &amp; TRUST CENTER
          </div>
          <h3 className="v6-h3">Tickets, litiges, signalements, recours &amp; SLA</h3>
        </div>
        <DataOriginBadge state={origin} />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: '0.72rem', marginBottom: 10 }}>
        <span style={{ padding: '4px 9px', borderRadius: 999, background: '#dcfce7', color: '#166534', fontWeight: 600 }}>
          API &amp; Portails : Opérationnel
        </span>
        <span style={{ padding: '4px 9px', borderRadius: 999, background: '#e0f2fe', color: '#0369a1', fontWeight: 600 }}>
          Base Supabase : RLS actif
        </span>
        <span style={{ padding: '4px 9px', borderRadius: 999, background: '#f1f5f9', color: '#334155', fontWeight: 600 }}>
          SLA critique : 4h · Standard : 48h
        </span>
      </div>

      <form onSubmit={(e) => void createTicket(e)} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 6, marginBottom: 12 }}>
        <select value={category} onChange={(e) => setCategory(e.target.value as TicketCategory)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem', background: '#fff' }}>
          {Object.entries(CATEGORY_LABELS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
        <input type="text" placeholder="Objet du dossier *" value={subject} onChange={(e) => setSubject(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }} required />
        <input type="text" placeholder="Description courte" value={description} onChange={(e) => setDescription(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }} />
        <select value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem', background: '#fff' }}>
          <option value="low">Priorité basse</option>
          <option value="normal">Priorité normale</option>
          <option value="high">Priorité haute</option>
          <option value="critical">Critique (4h)</option>
        </select>
        <button type="submit" className="v6-btn-primary" style={{ fontSize: '0.74rem', padding: '6px 12px' }}>
          <Plus size={13} /> Ouvrir dossier
        </button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {tickets.map((t) => (
          <div key={t.refCode} style={{ padding: 9, borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <strong style={{ fontSize: '0.8rem' }}>{t.refCode} · {t.subject}</strong>
              <div style={{ fontSize: '0.71rem', color: '#475569' }}>
                {CATEGORY_LABELS[t.category]} · SLA {t.slaHours}h · {t.createdAt} · {t.description}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: t.status === 'resolved' ? '#dcfce7' : t.status === 'escalated' ? '#fee2e2' : '#f1f5f9', color: t.status === 'resolved' ? '#166534' : t.status === 'escalated' ? '#b91c1c' : '#334155' }}>
                {STATUS_LABELS[t.status]}
              </span>
              {t.status !== 'resolved' && (
                <button type="button" className="v6-btn-secondary" style={{ fontSize: '0.7rem', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 4 }} onClick={() => void advanceStatus(t.refCode, 'resolved')}>
                  <CheckCircle2 size={11} /> Résoudre
                </button>
              )}
              {t.status === 'open' && (
                <button type="button" className="v6-btn-secondary" style={{ fontSize: '0.7rem', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 4 }} onClick={() => void advanceStatus(t.refCode, 'escalated')}>
                  <ShieldAlert size={11} /> Escalader
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
