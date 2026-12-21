import React, { useState } from 'react';
import { Calendar, CheckCircle2, QrCode, Ticket } from 'lucide-react';
import { MarketPipelinePanel } from '../MarketPipelinePanel';
import { readLocalCache, saveRecord, writeLocalCache } from '../../../services/dataRepository';
import { DataOriginBadge } from '../../../components/v6/DataOriginBadge';

interface EventsWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

const EVENTS = [
  { id: 'evt-danyi-cafe', title: 'Fête des récoltes & Forum Café-Cacao de Danyi', date: '18 janv. 2027', capacity: 300, booked: 184, tiers: { Standard: 2000, VIP: 10000, Stand: 50000 } },
  { id: 'evt-lome-tech', title: 'Sommet Souveraineté Numérique & Territoires', date: '14 févr. 2027', capacity: 500, booked: 312, tiers: { Standard: 5000, VIP: 25000, Stand: 120000 } },
];

interface IssuedTicket {
  ticketCode: string;
  eventTitle: string;
  holderName: string;
  tier: string;
  priceXof: number;
  checkedIn: boolean;
  isDemo?: boolean;
}

const TICKETS_KEY = 'nenyo_v301_event_tickets';

export const EventsWorkspace: React.FC<EventsWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [selected, setSelected] = useState(EVENTS[0]);
  const [tier, setTier] = useState<'Standard' | 'VIP' | 'Stand'>('Standard');
  const [holderName, setHolderName] = useState('');
  const [saveState, setSaveState] = useState<'server_live' | 'local_saved' | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [tickets, setTickets] = useState<IssuedTicket[]>(() => readLocalCache<IssuedTicket[]>(TICKETS_KEY) || []);

  const price = selected.tiers[tier];
  const remaining = Math.max(0, selected.capacity - selected.booked - tickets.filter((t) => t.eventTitle === selected.title).length);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!holderName.trim() || remaining <= 0) return;
    const code = `NYO-EVT-${Math.floor(10000 + Math.random() * 89999)}`;
    const tk: IssuedTicket = { ticketCode: code, eventTitle: selected.title, holderName: holderName.trim(), tier, priceXof: price, checkedIn: false, isDemo: false };
    const next = [tk, ...tickets];
    setTickets(next);
    writeLocalCache(TICKETS_KEY, next);

    const res = await saveRecord('event_registrations', 'nenyo_v23_event_registrations', {
      market_id: 'events',
      event_id: selected.id,
      event_title: selected.title,
      attendee_name: holderName.trim(),
      tier,
      price_fcfa: price,
      ticket_code: code,
      territory: territoryName,
      created_at: new Date().toISOString(),
    });
    setSaveState(res.savedRemote ? 'server_live' : 'local_saved');
    const msg = res.savedRemote
      ? `Billet ${code} (${tier}) émis et enregistré sur le serveur.`
      : `Billet ${code} (${tier}) émis localement en attente de sync.`;
    setStatusMsg(msg);
    onNotify?.(msg);
    setHolderName('');
    setRefreshTick((n) => n + 1);
  };

  const toggleCheckIn = (code: string) => {
    const next = tickets.map((t) => (t.ticketCode === code ? { ...t, checkedIn: !t.checkedIn } : t));
    setTickets(next);
    writeLocalCache(TICKETS_KEY, next);
  };

  return (
    <section className="v22-pilot-box" style={{ borderColor: '#B4530933' }}>
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker" style={{ color: '#B45309' }}>
            <Ticket size={12} /> NENYO EVENTS · BILLETTERIE QR, JAUGE &amp; CONTRÔLE D’ACCÈS
          </span>
          <h3>Catégories de billets, places restantes &amp; validation d’entrée</h3>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8, marginBottom: 12 }}>
        {EVENTS.map((ev) => (
          <button
            key={ev.id}
            type="button"
            onClick={() => setSelected(ev)}
            style={{
              textAlign: 'left',
              padding: 10,
              borderRadius: 10,
              cursor: 'pointer',
              border: selected.id === ev.id ? '2px solid #B45309' : '1px solid #e2e8f0',
              background: selected.id === ev.id ? '#fffbeb' : '#fff',
            }}
          >
            <strong style={{ fontSize: '0.82rem', display: 'block' }}>{ev.title}</strong>
            <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: 2 }}>
              <Calendar size={11} style={{ verticalAlign: 'middle' }} /> {ev.date} · Jauge {ev.capacity}
            </div>
          </button>
        ))}
      </div>

      <form className="v22-pilot-form" onSubmit={handleRegister}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <div className="v22-form-title">Émettre un billet — {remaining} place(s) restante(s)</div>
          {saveState && <DataOriginBadge state={saveState} />}
        </div>
        <div className="v22-form-row">
          <input type="text" value={holderName} onChange={(e) => setHolderName(e.target.value)} placeholder="Participant / Exposant *" required />
          <select value={tier} onChange={(e) => setTier(e.target.value as 'Standard' | 'VIP' | 'Stand')}>
            <option value="Standard">Standard — {selected.tiers.Standard.toLocaleString('fr-FR')} FCFA</option>
            <option value="VIP">VIP — {selected.tiers.VIP.toLocaleString('fr-FR')} FCFA</option>
            <option value="Stand">Stand Exposant — {selected.tiers.Stand.toLocaleString('fr-FR')} FCFA</option>
          </select>
        </div>
        <button type="submit" className="v22-submit-btn" style={{ background: '#B45309' }}>
          <QrCode size={13} /> Émettre le billet ({price.toLocaleString('fr-FR')} FCFA)
        </button>
        {statusMsg && <div className="v22-status-note">{statusMsg}</div>}
      </form>

      {tickets.length > 0 && (
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {tickets.slice(0, 5).map((t) => (
            <div key={t.ticketCode} style={{ padding: 9, borderRadius: 10, border: '1px solid #fde68a', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <div>
                <strong style={{ fontSize: '0.8rem', color: '#92400e' }}>{t.ticketCode} — {t.holderName}</strong>
                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{t.eventTitle} · {t.tier} · {t.priceXof.toLocaleString('fr-FR')} FCFA</div>
              </div>
              <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px', color: t.checkedIn ? '#166534' : undefined }} onClick={() => toggleCheckIn(t.ticketCode)}>
                <CheckCircle2 size={12} /> {t.checkedIn ? 'Entrée validée' : 'Valider check-in'}
              </button>
            </div>
          ))}
        </div>
      )}

      <MarketPipelinePanel marketId="events" tableName="event_registrations" localCacheKey="nenyo_v23_event_registrations" title="Inscriptions & billetterie" accentColor="#B45309" refreshTrigger={refreshTick} />
    </section>
  );
};
