import React, { useState } from 'react';
import { CheckCircle2, Crown, Send } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { persistToSupabaseTable } from '../../services/supabaseClient';
import { DataOriginBadge, DataOriginState } from './DataOriginBadge';

interface PlanSpec {
  id: 'free' | 'pro' | 'coop_ong' | 'institution';
  name: string;
  priceLabel: string;
  listings: number;
  rfq: number;
  ai: number;
  desc: string;
}

const PLANS: PlanSpec[] = [
  { id: 'free', name: 'Gratuit', priceLabel: '0 FCFA / mois', listings: 5, rfq: 10, ai: 15, desc: 'Accès public, portails territoriaux et premiers dépôts.' },
  { id: 'pro', name: 'Pro / Vendeur', priceLabel: 'Sur validation', listings: 100, rfq: 120, ai: 150, desc: 'Catalogue B2B étendu, RFQ prioritaires & IA vendeur.' },
  { id: 'coop_ong', name: 'Coopérative / ONG', priceLabel: 'Sur validation', listings: 250, rfq: 300, ai: 400, desc: 'Multi-utilisateurs, collectes traçables & exports bailleurs.' },
  { id: 'institution', name: 'Institution / Territoire', priceLabel: 'Licence dédiée', listings: 1000, rfq: 1000, ai: 1000, desc: 'Portails délégués, observatoire complet & API.' },
];

interface EntitlementsGatePanelProps {
  personaKey: string;
}

export const EntitlementsGatePanel: React.FC<EntitlementsGatePanelProps> = ({ personaKey }) => {
  const cacheKey = `nenyo_v38_entitlement_${personaKey}`;
  const [activePlan, setActivePlan] = useState<'free' | 'pro' | 'coop_ong' | 'institution'>(
    () => readLocalCache<{ plan: 'free' | 'pro' | 'coop_ong' | 'institution' }>(cacheKey)?.plan || 'free'
  );
  const [origin, setOrigin] = useState<DataOriginState>('demo_seed');
  const [notice, setNotice] = useState<string | null>(null);

  const requestPlan = async (plan: PlanSpec) => {
    const payload = {
      persona_key: personaKey,
      plan_tier: plan.id,
      quota_listings: plan.listings,
      quota_rfq: plan.rfq,
      quota_ai_generations: plan.ai,
      status: 'requested',
      notes: `Demande d'activation ${plan.name} depuis l'espace ${personaKey}.`,
      updated_at: new Date().toISOString(),
    };
    writeLocalCache(cacheKey, { plan: plan.id, status: 'requested' });
    const res = await persistToSupabaseTable('nenyo_entitlements', payload, 'POST');
    if (res.ok) {
      setOrigin('server_live');
      setNotice(`Demande de plan « ${plan.name} » enregistrée dans Supabase. L'activation finale intervient après validation administrative / confirmation de paiement.`);
    } else {
      void enqueueOfflineMutation('nenyo_entitlements', 'INSERT', payload);
      setOrigin('pending_sync');
      setNotice(`Demande de plan « ${plan.name} » enregistrée en file de synchronisation hors-ligne.`);
    }
    setActivePlan(plan.id);
  };

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <div>
          <div className="v6-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Crown size={13} /> LOT 3 · DROITS, QUOTAS &amp; ABONNEMENTS SERVEUR
          </div>
          <h3 className="v6-h3" style={{ margin: '2px 0' }}>Plan actif pour ce profil : {PLANS.find((p) => p.id === activePlan)?.name}</h3>
        </div>
        <DataOriginBadge state={origin} />
      </div>

      {notice && (
        <div style={{ marginBottom: 10, padding: '8px 10px', borderRadius: 8, background: '#eef2ff', color: '#3730a3', fontSize: '0.75rem' }}>
          {notice}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: 10 }}>
        {PLANS.map((plan) => {
          const isCurrent = activePlan === plan.id;
          return (
            <div
              key={plan.id}
              style={{
                padding: 12,
                borderRadius: 12,
                border: isCurrent ? '1.5px solid #3730a3' : '1px solid #e2e8f0',
                background: isCurrent ? '#eef2ff' : '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.86rem', color: '#0f172a' }}>{plan.name}</strong>
                {isCurrent && <CheckCircle2 size={14} style={{ color: '#3730a3' }} />}
              </div>
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#059669' }}>{plan.priceLabel}</div>
              <p style={{ margin: 0, fontSize: '0.72rem', color: '#475569', lineHeight: 1.4 }}>{plan.desc}</p>
              <div style={{ fontSize: '0.68rem', color: '#334155', marginTop: 2 }}>
                {plan.listings} annonces · {plan.rfq} RFQ · {plan.ai} générations IA
              </div>
              <button
                type="button"
                className={isCurrent ? 'v6-btn-ghost' : 'v6-btn-primary'}
                style={{ marginTop: 'auto', fontSize: '0.72rem', padding: '6px 10px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
                onClick={() => void requestPlan(plan)}
                disabled={isCurrent && origin === 'server_live'}
              >
                <Send size={12} /> {isCurrent ? 'Sélectionné' : 'Demander ce plan'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
