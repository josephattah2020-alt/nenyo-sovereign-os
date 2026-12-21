import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Megaphone } from 'lucide-react';
import { readLocalCache } from '../../services/dataRepository';
import { fetchFromSupabaseTable, persistToSupabaseTable } from '../../services/supabaseClient';

interface LiveAdCampaign {
  ref_code: string;
  advertiser_name: string;
  campaign_title: string;
  placement: string;
  territory_scope: string;
  budget_xof?: number;
  impressions?: number;
  clicks?: number;
  disclosure_badge?: string;
  status: string;
}

const AD_CACHE_KEY = 'nenyo_v31_ad_campaigns';

interface SponsoredAdSlotProps {
  placement: 'hero_sponsored' | 'editorial_banner' | 'side_block' | 'sponsored_card' | 'event_agenda' | 'partner_footer';
  territoryScope: string;
}

export const SponsoredAdSlot: React.FC<SponsoredAdSlotProps> = ({ placement, territoryScope }) => {
  const [campaigns, setCampaigns] = useState<LiveAdCampaign[]>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const res = await fetchFromSupabaseTable<LiveAdCampaign>(
        'nenyo_ad_campaigns',
        `?select=ref_code,advertiser_name,campaign_title,placement,territory_scope,impressions,clicks,disclosure_badge,status&status=eq.active&placement=eq.${encodeURIComponent(placement)}&limit=6`
      );
      if (!active) return;
      if (Array.isArray(res) && res.length > 0) {
        setCampaigns(res);
        return;
      }
      // Fallback sur le cache local créé depuis la console publicitaire (uniquement si status === 'active')
      const cached = readLocalCache<Array<{
        refCode: string;
        advertiserName: string;
        campaignTitle: string;
        placement: string;
        territoryScope: string;
        impressions: number;
        clicks: number;
        disclosureBadge: string;
        status: string;
      }>>(AD_CACHE_KEY);
      if (Array.isArray(cached)) {
        const mapped: LiveAdCampaign[] = cached
          .filter((c) => c.status === 'active' && c.placement === placement)
          .map((c) => ({
            ref_code: c.refCode,
            advertiser_name: c.advertiserName,
            campaign_title: c.campaignTitle,
            placement: c.placement,
            territory_scope: c.territoryScope,
            impressions: c.impressions,
            clicks: c.clicks,
            disclosure_badge: c.disclosureBadge || 'Publicité / Sponsorisé',
            status: c.status,
          }));
        setCampaigns(mapped);
      }
    };
    void load();
    const onAdUpdate = () => void load();
    window.addEventListener('nenyo:ads-updated', onAdUpdate);
    return () => {
      active = false;
      window.removeEventListener('nenyo:ads-updated', onAdUpdate);
    };
  }, [placement, territoryScope]);

  const matching = useMemo(() => {
    const scopeLower = territoryScope.toLowerCase();
    return campaigns.filter((c) => {
      const cScope = (c.territory_scope || 'continent').toLowerCase();
      return cScope === 'continent' || cScope.includes(scopeLower) || scopeLower.includes(cScope);
    });
  }, [campaigns, territoryScope]);

  if (matching.length === 0) return null;
  const ad = matching[0];

  const handleClick = async () => {
    const nextClicks = (ad.clicks || 0) + 1;
    setCampaigns((prev) => prev.map((c) => (c.ref_code === ad.ref_code ? { ...c, clicks: nextClicks } : c)));
    await persistToSupabaseTable(
      'nenyo_ad_campaigns',
      { clicks: nextClicks, updated_at: new Date().toISOString() },
      'PATCH',
      `?ref_code=eq.${encodeURIComponent(ad.ref_code)}`
    );
  };

  return (
    <aside
      aria-label="Contenu sponsorisé"
      style={{
        marginTop: 12,
        padding: '10px 12px',
        borderRadius: 12,
        border: '1px solid #fcd34d',
        background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ minWidth: 190, flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 2 }}>
          <span style={{ fontSize: '0.64rem', fontWeight: 800, padding: '2px 7px', borderRadius: 999, background: '#92400e', color: '#ffffff', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Megaphone size={10} /> {ad.disclosure_badge || 'Publicité / Sponsorisé'}
          </span>
          <span style={{ fontSize: '0.68rem', color: '#78350f', fontWeight: 600 }}>{ad.advertiser_name}</span>
        </div>
        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#451a03' }}>{ad.campaign_title}</div>
      </div>
      <button
        type="button"
        onClick={() => void handleClick()}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '6px 11px',
          borderRadius: 8,
          border: '1px solid #d97706',
          background: '#ffffff',
          color: '#92400e',
          fontSize: '0.72rem',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        En savoir plus <ExternalLink size={11} />
      </button>
    </aside>
  );
};
