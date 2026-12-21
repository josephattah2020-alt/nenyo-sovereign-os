import { MarketPipelinePanel } from '../MarketPipelinePanel';
import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, Send } from 'lucide-react';
import { loadCollection, saveRecord } from '../../../services/dataRepository';

interface LearningWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

interface VerticalOffer {
  id: string;
  title: string;
  group: string;
  meta1: string;
  meta2: string;
  price: string;
}

const DEFAULT_OFFERS: VerticalOffer[] = [
  { id: 'lrn-agri', title: 'Gestion moderne de coopérative agricole', group: 'Présentiel', meta1: 'Durée : 3 jours (Danyi 1)', meta2: 'Attestation officielle incluse', price: '35 000 FCFA' },
  { id: 'lrn-export', title: 'Commerce international & incoterms UEMOA', group: 'Hybride', meta1: 'Durée : 2 semaines', meta2: 'Cas pratiques Port de Lomé', price: '55 000 FCFA' },
  { id: 'lrn-digital', title: 'Vendre efficacement sur NENYO Market', group: 'En ligne', meta1: 'Durée : 6 heures', meta2: 'Accès libre membres vérifiés', price: '15 000 FCFA' }
];
const FILTERS = ['Tous', 'Présentiel', 'Hybride', 'En ligne'];

export const LearningWorkspace: React.FC<LearningWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [offers, setOffers] = useState<VerticalOffer[]>(DEFAULT_OFFERS);
  const [dataSource, setDataSource] = useState<'supabase' | 'local-fallback'>('local-fallback');
  const [activeFilter, setActiveFilter] = useState('Tous');
  const [selected, setSelected] = useState<VerticalOffer>(DEFAULT_OFFERS[0]);
  const [requester, setRequester] = useState('');
  const [extra1, setExtra1] = useState('');
  const [extra2, setExtra2] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadCollection<VerticalOffer>('learning_enrollments', 'nenyo_v23_learning_enrollments_catalog', DEFAULT_OFFERS).then((res) => {
      if (!active) return;
      if (Array.isArray(res.data) && res.data.length > 0 && 'title' in res.data[0]) {
        setOffers(res.data);
        setSelected(res.data[0]);
      }
      setDataSource(res.source);
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleOffers = activeFilter === 'Tous' ? offers : offers.filter((o) => o.group === activeFilter);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requester.trim()) return;
    const res = await saveRecord('learning_enrollments', 'nenyo_v23_learning_enrollments', {
      type: 'learning_enrollment',
      item_ref: selected.id,
      item_title: selected.title,
      requester_name: requester.trim(),
      detail_primary: extra1.trim() || undefined,
      detail_secondary: extra2.trim() || undefined,
      territory_name: territoryName,
      created_at: new Date().toISOString(),
    });
    setDataSource(res.source);
    const msg = res.savedRemote
      ? `Enregistré sur Supabase (${selected.title})`
      : `Enregistré en file locale synchronisable (${selected.title})`;
    setStatusMsg(msg);
    setRequester('');
    setExtra1('');
    setExtra2('');
    if (onNotify) onNotify(msg);
  };

  return (
    <section className="v22-pilot-box">
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker">NENYO Learning · Académie & Certifications</span>
          <h3>Formations métiers, cohortes & attestations — {territoryName}</h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="v23-source-badge" data-source={dataSource}>
            <Database size={12} /> {dataSource === 'supabase' ? 'Catalogue actif' : 'Catalogue disponible'}
          </span>
          <div className="v22-filter-pills">
            {FILTERS.map((f) => (
              <button key={f} type="button" className={activeFilter === f ? 'active' : ''} onClick={() => setActiveFilter(f)}>
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="v22-pilot-grid">
        {visibleOffers.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`v22-spec-card ${item.id === selected.id ? 'active' : ''}`}
            onClick={() => setSelected(item)}
          >
            <strong>{item.title}</strong>
            <span>{item.group}</span>
            <span>{item.meta1}</span>
            <span>{item.meta2}</span>
            <span className="v22-spec-price">{item.price}</span>
          </button>
        ))}
      </div>

      <form className="v22-pilot-form" onSubmit={handleSubmit}>
        <div className="v22-form-title">
          <Send size={15} /> S’inscrire à la prochaine cohorte : {selected.title}
        </div>
        <div className="v22-form-row">
          <input
            type="text"
            value={requester}
            onChange={(e) => setRequester(e.target.value)}
            placeholder="Nom complet de l’apprenant"
            required
          />
          <input
            type="text"
            value={extra1}
            onChange={(e) => setExtra1(e.target.value)}
            placeholder="Mode souhaité (ex. Hybride / Présentiel / En ligne)"
          />
          <input
            type="text"
            value={extra2}
            onChange={(e) => setExtra2(e.target.value)}
            placeholder="Session / organisation (ex. Session janvier 2027)"
          />
        </div>
        <button type="submit" className="v22-submit-btn">Confirmer l’inscription</button>
        {statusMsg && (
          <p className="v22-status-note">
            <CheckCircle2 size={14} /> {statusMsg}
          </p>
        )}
      </form>
    
      <MarketPipelinePanel marketId="learning" tableName="learning_enrollments" localCacheKey="nenyo_v23_learning_enrollments" title="Inscriptions & parcours de formation" accentColor="#4338CA" />
    </section>
  );
};
