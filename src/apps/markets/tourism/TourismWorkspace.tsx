import React, { useState } from 'react';
import { Compass, MapPin, Star } from 'lucide-react';
import { MarketPipelinePanel } from '../MarketPipelinePanel';
import { saveRecord } from '../../../services/dataRepository';
import { DataOriginBadge } from '../../../components/v6/DataOriginBadge';

interface TourismWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

const CIRCUITS = [
  { id: 'tour-danyi-plateau', title: 'Immersion Plateaux de Danyi — Monastère, Cascades & Café', guide: 'Association Guides Danyi', pricePerGuest: 32000, rating: 4.9, nights: 2 },
  { id: 'tour-lome-kpalime', title: 'Circuit Golfe → Kloto → Mont Agou', guide: 'Kloto Eco-Tours', pricePerGuest: 48000, rating: 4.8, nights: 3 },
];

export const TourismWorkspace: React.FC<TourismWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [selected, setSelected] = useState(CIRCUITS[0]);
  const [guests, setGuests] = useState('2');
  const [traveler, setTraveler] = useState('');
  const [dateStart, setDateStart] = useState('2027-01-15');
  const [saveState, setSaveState] = useState<'server_live' | 'local_saved' | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const parsedGuests = Math.max(1, Number(guests) || 1);
  const totalXof = parsedGuests * selected.pricePerGuest;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!traveler.trim()) return;
    const code = `NYO-TOUR-${Math.floor(10000 + Math.random() * 89999)}`;
    const res = await saveRecord('tourism_bookings', 'nenyo_v23_tourism_bookings', {
      market_id: 'tourism',
      booking_code: code,
      circuit_title: selected.title,
      guide_name: selected.guide,
      traveler_name: traveler.trim(),
      guests: parsedGuests,
      start_date: dateStart,
      total_fcfa: totalXof,
      territory: territoryName,
      created_at: new Date().toISOString(),
    });
    setSaveState(res.savedRemote ? 'server_live' : 'local_saved');
    const msg = res.savedRemote
      ? `Réservation ${code} confirmée sur le serveur (${totalXof.toLocaleString('fr-FR')} FCFA).`
      : `Réservation ${code} sauvegardée localement en attente de sync.`;
    setStatusMsg(msg);
    onNotify?.(msg);
    setTraveler('');
    setRefreshTick((n) => n + 1);
  };

  return (
    <section className="v22-pilot-box" style={{ borderColor: '#15803D33' }}>
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker" style={{ color: '#15803D' }}>
            <Compass size={12} /> NENYO TOURISM · CIRCUITS, GUIDES VÉRIFIÉS &amp; RÉSERVATIONS
          </span>
          <h3>Estimateur voyageurs, guides locaux notés &amp; code de séjour</h3>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8, marginBottom: 12 }}>
        {CIRCUITS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelected(c)}
            style={{
              textAlign: 'left',
              padding: 10,
              borderRadius: 10,
              cursor: 'pointer',
              border: selected.id === c.id ? '2px solid #15803D' : '1px solid #e2e8f0',
              background: selected.id === c.id ? '#f0fdf4' : '#fff',
            }}
          >
            <strong style={{ fontSize: '0.82rem', display: 'block' }}>{c.title}</strong>
            <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: 2 }}>
              <MapPin size={11} style={{ verticalAlign: 'middle' }} /> {c.guide} · {c.nights} nuits
            </div>
            <div style={{ fontSize: '0.74rem', color: '#15803D', fontWeight: 700, marginTop: 3 }}>
              {c.pricePerGuest.toLocaleString('fr-FR')} FCFA/pers · <Star size={11} style={{ verticalAlign: 'middle' }} /> {c.rating}
            </div>
          </button>
        ))}
      </div>

      <form className="v22-pilot-form" onSubmit={handleBook}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <div className="v22-form-title">Réserver le séjour — {selected.title}</div>
          {saveState && <DataOriginBadge state={saveState} />}
        </div>
        <div className="v22-form-row">
          <input type="text" value={traveler} onChange={(e) => setTraveler(e.target.value)} placeholder="Nom du voyageur / Groupe *" required />
          <input type="number" min={1} max={30} value={guests} onChange={(e) => setGuests(e.target.value)} placeholder="Voyageurs" />
          <input type="date" value={dateStart} onChange={(e) => setDateStart(e.target.value)} />
        </div>
        <div className="v22-estimate-line">
          Estimation totale ({parsedGuests} voyageur{parsedGuests > 1 ? 's' : ''}) : <strong>{totalXof.toLocaleString('fr-FR')} FCFA</strong>
        </div>
        <button type="submit" className="v22-submit-btn" style={{ background: '#15803D' }}>
          Générer la réservation &amp; code de séjour
        </button>
        {statusMsg && <div className="v22-status-note">{statusMsg}</div>}
      </form>

      <MarketPipelinePanel marketId="tourism" tableName="tourism_bookings" localCacheKey="nenyo_v23_tourism_bookings" title="Réservations touristiques" accentColor="#15803D" refreshTrigger={refreshTick} />
    </section>
  );
};
