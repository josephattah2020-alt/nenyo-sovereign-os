import React, { useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Eye, Megaphone, MousePointerClick, Pause, Play, Plus, ShieldCheck } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { withDemoFallback } from '../../services/demoConfig';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { persistToSupabaseTable } from '../../services/supabaseClient';
import { DataOriginBadge, DataOriginState } from './DataOriginBadge';

type AdPlacement =
  | 'hero_sponsored'
  | 'editorial_banner'
  | 'side_block'
  | 'sponsored_card'
  | 'event_agenda'
  | 'partner_footer';

type AdStatus = 'draft' | 'review' | 'approved' | 'scheduled' | 'active' | 'paused' | 'closed';

interface AdCampaign {
  refCode: string;
  advertiserName: string;
  campaignTitle: string;
  placement: AdPlacement;
  territoryScope: string;
  budgetXof: number;
  impressions: number;
  clicks: number;
  disclosureBadge: 'Publicité / Sponsorisé';
  status: AdStatus;
  startDate: string;
  endDate: string;
}

const AD_CACHE_KEY = 'nenyo_v31_ad_campaigns';

const PLACEMENT_LABELS: Record<AdPlacement, string> = {
  hero_sponsored: 'Hero sponsorisé',
  editorial_banner: 'Bannière éditoriale',
  side_block: 'Bloc latéral',
  sponsored_card: 'Carte sponsorisée',
  event_agenda: 'Agenda événementiel',
  partner_footer: 'Pied de page partenaire',
};

const STATUS_LABELS: Record<AdStatus, string> = {
  draft: 'Brouillon',
  review: 'Revue éthique',
  approved: 'Approuvée',
  scheduled: 'Programmée',
  active: 'Active',
  paused: 'En pause',
  closed: 'Clôturée',
};

const STATUS_NEXT: Partial<Record<AdStatus, AdStatus>> = {
  draft: 'review',
  review: 'approved',
  approved: 'scheduled',
  scheduled: 'active',
  active: 'paused',
  paused: 'active',
};

const SEED_CAMPAIGNS: AdCampaign[] = [
  {
    refCode: 'ADS-2026-001',
    advertiserName: 'Coopérative Café-Cacao des Plateaux',
    campaignTitle: 'Campagne récolte équitable 2026-2027',
    placement: 'editorial_banner',
    territoryScope: 'Région des Plateaux (Togo)',
    budgetXof: 450000,
    impressions: 18400,
    clicks: 920,
    disclosureBadge: 'Publicité / Sponsorisé',
    status: 'active',
    startDate: '2026-12-01',
    endDate: '2027-02-28',
  },
  {
    refCode: 'ADS-2026-002',
    advertiserName: 'Forum Agro-Industriel Lomé',
    campaignTitle: 'Rencontres B2B transformation locale',
    placement: 'event_agenda',
    territoryScope: 'Afrique de l’Ouest (CEDEAO)',
    budgetXof: 800000,
    impressions: 6200,
    clicks: 310,
    disclosureBadge: 'Publicité / Sponsorisé',
    status: 'review',
    startDate: '2027-01-15',
    endDate: '2027-03-15',
  },
];

export const NenyoAdEngineConsole: React.FC = () => {
  const [campaigns, setCampaigns] = useState<AdCampaign[]>(() =>
    withDemoFallback(readLocalCache<AdCampaign[]>(AD_CACHE_KEY), SEED_CAMPAIGNS)
  );
  const [origin, setOrigin] = useState<DataOriginState>('demo_seed');
  const [advertiserName, setAdvertiserName] = useState('');
  const [campaignTitle, setCampaignTitle] = useState('');
  const [placement, setPlacement] = useState<AdPlacement>('sponsored_card');
  const [territoryScope, setTerritoryScope] = useState('continent');
  const [budgetXof, setBudgetXof] = useState('250000');

  const totals = useMemo(() => {
    const budget = campaigns.reduce((acc, c) => acc + c.budgetXof, 0);
    const impressions = campaigns.reduce((acc, c) => acc + c.impressions, 0);
    const clicks = campaigns.reduce((acc, c) => acc + c.clicks, 0);
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
    return { budget, impressions, clicks, ctr };
  }, [campaigns]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!advertiserName.trim() || !campaignTitle.trim()) return;
    const refCode = `ADS-2026-${Math.floor(100 + Math.random() * 899)}`;
    const parsedBudget = Math.max(0, Number(budgetXof) || 0);
    const today = new Date().toISOString().slice(0, 10);
    const rec: AdCampaign = {
      refCode,
      advertiserName: advertiserName.trim(),
      campaignTitle: campaignTitle.trim(),
      placement,
      territoryScope: territoryScope.trim() || 'continent',
      budgetXof: parsedBudget,
      impressions: 0,
      clicks: 0,
      disclosureBadge: 'Publicité / Sponsorisé',
      status: 'draft',
      startDate: today,
      endDate: '2027-03-31',
    };
    const next = [rec, ...campaigns];
    setCampaigns(next);
    writeLocalCache(AD_CACHE_KEY, next);
    window.dispatchEvent(new CustomEvent('nenyo:ads-updated'));
    const payload = {
      ref_code: rec.refCode,
      advertiser_name: rec.advertiserName,
      campaign_title: rec.campaignTitle,
      placement: rec.placement,
      territory_scope: rec.territoryScope,
      budget_xof: rec.budgetXof,
      impressions: 0,
      clicks: 0,
      disclosure_badge: 'Publicité / Sponsorisé',
      status: 'draft',
      start_date: rec.startDate,
      end_date: rec.endDate,
    };
    const res = await persistToSupabaseTable('nenyo_ad_campaigns', payload, 'POST');
    if (res.ok) setOrigin('server_live');
    else {
      void enqueueOfflineMutation('nenyo_ad_campaigns', 'INSERT', payload);
      setOrigin('pending_sync');
    }
    setAdvertiserName('');
    setCampaignTitle('');
  };

  const transitionStatus = async (refCode: string, nextStatus: AdStatus) => {
    const next = campaigns.map((c) => (c.refCode === refCode ? { ...c, status: nextStatus } : c));
    setCampaigns(next);
    writeLocalCache(AD_CACHE_KEY, next);
    window.dispatchEvent(new CustomEvent('nenyo:ads-updated'));
    const payload = { status: nextStatus, updated_at: new Date().toISOString() };
    const res = await persistToSupabaseTable(
      'nenyo_ad_campaigns',
      payload,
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
            <Megaphone size={13} /> MOTEUR PUBLICITAIRE NATIF &amp; ÉTHIQUE (LOT E)
          </div>
          <h3 className="v6-h3">Emplacements contrôlés, mention obligatoire &amp; zéro ciblage sensible</h3>
        </div>
        <DataOriginBadge state={origin} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8, marginBottom: 12 }}>
        <div style={{ padding: 10, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Budget engagé</div>
          <strong style={{ fontSize: '0.9rem' }}>{totals.budget.toLocaleString('fr-FR')} FCFA</strong>
        </div>
        <div style={{ padding: 10, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.68rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}><Eye size={11} /> Impressions</div>
          <strong style={{ fontSize: '0.9rem' }}>{totals.impressions.toLocaleString('fr-FR')}</strong>
        </div>
        <div style={{ padding: 10, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.68rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}><MousePointerClick size={11} /> Clics</div>
          <strong style={{ fontSize: '0.9rem' }}>{totals.clicks.toLocaleString('fr-FR')}</strong>
        </div>
        <div style={{ padding: 10, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.68rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}><BarChart3 size={11} /> CTR moyen</div>
          <strong style={{ fontSize: '0.9rem' }}>{totals.ctr.toFixed(2)} %</strong>
        </div>
      </div>

      <div style={{ padding: '8px 10px', borderRadius: 8, background: '#ecfdf5', border: '1px solid #a7f3d0', fontSize: '0.72rem', color: '#065f46', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
        <ShieldCheck size={14} />
        <span>Règle éthique verrouillée : badge <strong>Publicité / Sponsorisé</strong> non masquable. Aucun ciblage sur les données privées, la santé, la généalogie ou les profils familiaux.</span>
      </div>

      <form onSubmit={(e) => void handleCreate(e)} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 6, marginBottom: 12 }}>
        <input
          type="text"
          placeholder="Annonceur *"
          value={advertiserName}
          onChange={(e) => setAdvertiserName(e.target.value)}
          style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }}
          required
        />
        <input
          type="text"
          placeholder="Titre de la campagne *"
          value={campaignTitle}
          onChange={(e) => setCampaignTitle(e.target.value)}
          style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }}
          required
        />
        <select
          value={placement}
          onChange={(e) => setPlacement(e.target.value as AdPlacement)}
          style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem', background: '#fff' }}
        >
          {Object.entries(PLACEMENT_LABELS).map(([k, label]) => (
            <option key={k} value={k}>{label}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Périmètre territorial"
          value={territoryScope}
          onChange={(e) => setTerritoryScope(e.target.value)}
          style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }}
        />
        <input
          type="number"
          min="0"
          placeholder="Budget (FCFA)"
          value={budgetXof}
          onChange={(e) => setBudgetXof(e.target.value)}
          style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }}
        />
        <button type="submit" className="v6-btn-primary" style={{ fontSize: '0.74rem', padding: '6px 12px' }}>
          <Plus size={13} /> Créer brouillon
        </button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {campaigns.map((c) => {
          const ctr = c.impressions > 0 ? ((c.clicks / c.impressions) * 100).toFixed(2) : '0.00';
          const nextStep = STATUS_NEXT[c.status];
          return (
            <div key={c.refCode} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ minWidth: 220, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 3 }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '2px 7px', borderRadius: 999, background: '#fef3c7', color: '#92400e', border: '1px solid #fcd34d' }}>
                    {c.disclosureBadge}
                  </span>
                  <strong style={{ fontSize: '0.82rem' }}>{c.campaignTitle}</strong>
                </div>
                <div style={{ fontSize: '0.71rem', color: '#475569' }}>
                  {c.refCode} · {c.advertiserName} · {PLACEMENT_LABELS[c.placement]} · {c.territoryScope}
                </div>
                <div style={{ fontSize: '0.69rem', color: '#64748b', marginTop: 2 }}>
                  Budget : {c.budgetXof.toLocaleString('fr-FR')} FCFA · {c.impressions.toLocaleString('fr-FR')} imp. · {c.clicks.toLocaleString('fr-FR')} clics · CTR {ctr}%
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '3px 8px', borderRadius: 999, background: c.status === 'active' ? '#dcfce7' : c.status === 'closed' ? '#e2e8f0' : '#f1f5f9', color: c.status === 'active' ? '#166534' : '#334155' }}>
                  {STATUS_LABELS[c.status]}
                </span>
                {nextStep && (
                  <button
                    type="button"
                    className="v6-btn-secondary"
                    style={{ fontSize: '0.7rem', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 4 }}
                    onClick={() => void transitionStatus(c.refCode, nextStep)}
                  >
                    {nextStep === 'paused' ? <Pause size={11} /> : nextStep === 'active' ? <Play size={11} /> : <CheckCircle2 size={11} />}
                    {STATUS_LABELS[nextStep]}
                  </button>
                )}
                {c.status !== 'closed' && (
                  <button
                    type="button"
                    className="v6-btn-secondary"
                    style={{ fontSize: '0.7rem', padding: '4px 8px' }}
                    onClick={() => void transitionStatus(c.refCode, 'closed')}
                  >
                    Clôturer
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
