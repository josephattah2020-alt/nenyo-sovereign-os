import React, { useEffect, useState } from 'react';
import { CheckCircle2, Handshake, RefreshCw, Send, ShieldCheck } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { withDemoFallback } from '../../services/demoConfig';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { fetchFromSupabaseTable, persistToSupabaseTable } from '../../services/supabaseClient';
import { DataOriginBadge, DataOriginState } from './DataOriginBadge';

type ConnectStage = 'identified' | 'proposed' | 'requested' | 'accepted' | 'active' | 'closed' | 'declined';

interface IntroItem {
  refCode: string;
  requesterName: string;
  targetName: string;
  targetSector: string;
  objective: string;
  matchScore: number;
  matchReasons: string[];
  stage: ConnectStage;
  consentGranted: boolean;
}

interface NenyoConnectHubProps {
  territoryId: string;
  territoryName: string;
}

const MATCH_CANDIDATES = [
  { name: 'Coopérative Café-Cacao de Danyi', sector: 'Agro-industrie', score: 94, reasons: ['Même territoire (Danyi)', 'Filière prioritaire export', 'Profil KYC vérifié'] },
  { name: 'HydroTech Togo Sarl', sector: 'Eau & Solaire', score: 89, reasons: ['Compétence forages solaires', 'Interventions Plateaux confirmées', 'Délai devis < 5j'] },
  { name: 'Réseau Diaspora Plateaux Europe', sector: 'Financement & Mentorat', score: 84, reasons: ['Appui projets communautaires', 'Cohérence territoriale', 'Transparence requise'] },
];

const CONNECT_KEY = 'nenyo_v303_connect_intros';
const SEED_INTROS: IntroItem[] = [
  {
    refCode: 'CON-2026-1042',
    requesterName: 'Association Jeunesse Atigba',
    targetName: 'HydroTech Togo Sarl',
    targetSector: 'Eau & Solaire',
    objective: 'Étude technique forage solaire école primaire',
    matchScore: 89,
    matchReasons: ['Compétence forages solaires', 'Interventions Plateaux confirmées'],
    stage: 'requested',
    consentGranted: false,
  },
];

const STAGE_LABEL: Record<ConnectStage, string> = {
  identified: 'Identifié',
  proposed: 'Proposé',
  requested: 'Demandé',
  accepted: 'Accepté (consentement OK)',
  active: 'Actif',
  closed: 'Clôturé',
  declined: 'Refusé',
};

export const NenyoConnectHub: React.FC<NenyoConnectHubProps> = ({ territoryId, territoryName }) => {
  const [intros, setIntros] = useState<IntroItem[]>(() =>
    withDemoFallback(readLocalCache<IntroItem[]>(CONNECT_KEY), SEED_INTROS)
  );
  const [originState, setOriginState] = useState<DataOriginState>('demo_seed');
  const [requesterName, setRequesterName] = useState('');
  const [objective, setObjective] = useState('');
  const [selectedCand, setSelectedCand] = useState(MATCH_CANDIDATES[0]);

  const hydrate = async () => {
    setOriginState('pending_sync');
    const rows = await fetchFromSupabaseTable<Record<string, unknown>>(
      'nenyo_connect_introductions',
      '?order=created_at.desc&limit=30'
    );
    if (rows && rows.length > 0) {
      const mapped: IntroItem[] = rows.map((r, i) => ({
        refCode: String(r.ref_code || `CON-R-${i}`),
        requesterName: String(r.requester_name || 'Demandeur'),
        targetName: String(r.target_name || 'Partenaire'),
        targetSector: String(r.target_sector || 'Général'),
        objective: String(r.objective || ''),
        matchScore: Number(r.match_score) || 75,
        matchReasons: Array.isArray(r.match_reasons) ? r.match_reasons.map(String) : [],
        stage: (STAGE_LABEL[String(r.pipeline_stage) as ConnectStage] ? String(r.pipeline_stage) : 'requested') as ConnectStage,
        consentGranted: Boolean(r.consent_granted),
      }));
      setIntros(mapped);
      writeLocalCache(CONNECT_KEY, mapped);
      setOriginState('server_live');
    } else {
      setOriginState('local_saved');
    }
  };

  useEffect(() => {
    void hydrate();
  }, [territoryId]);

  const sendIntro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requesterName.trim() || !objective.trim()) return;
    const refCode = `CON-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const item: IntroItem = {
      refCode,
      requesterName: requesterName.trim(),
      targetName: selectedCand.name,
      targetSector: selectedCand.sector,
      objective: objective.trim(),
      matchScore: selectedCand.score,
      matchReasons: selectedCand.reasons,
      stage: 'requested',
      consentGranted: false,
    };
    const next = [item, ...intros];
    setIntros(next);
    writeLocalCache(CONNECT_KEY, next);
    const payload = {
      ref_code: refCode,
      requester_name: item.requesterName,
      target_name: item.targetName,
      target_sector: item.targetSector,
      territory_id: territoryId,
      objective: item.objective,
      match_score: item.matchScore,
      match_reasons: item.matchReasons,
      pipeline_stage: item.stage,
      consent_granted: false,
    };
    const res = await persistToSupabaseTable('nenyo_connect_introductions', payload, 'POST');
    if (res.ok) {
      setOriginState('server_live');
    } else {
      void enqueueOfflineMutation('nenyo_connect_introductions', 'INSERT', payload);
      setOriginState('pending_sync');
    }
    setRequesterName('');
    setObjective('');
  };

  const updateStage = async (refCode: string, nextStage: ConnectStage, consent: boolean) => {
    const next = intros.map((it) =>
      it.refCode === refCode ? { ...it, stage: nextStage, consentGranted: consent } : it
    );
    setIntros(next);
    writeLocalCache(CONNECT_KEY, next);
    const res = await persistToSupabaseTable(
      'nenyo_connect_introductions',
      { pipeline_stage: nextStage, consent_granted: consent, updated_at: new Date().toISOString() },
      'PATCH',
      `?ref_code=eq.${encodeURIComponent(refCode)}`
    );
    if (res.ok) setOriginState('server_live');
    else setOriginState('pending_sync');
  };

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <div>
          <div className="v6-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Handshake size={13} /> NENYO CONNECT · MATCHING EXPLICABLE &amp; CONSENTEMENT
          </div>
          <h3 className="v6-h3">Mises en relation qualifiées — {territoryName}</h3>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <DataOriginBadge state={originState} />
          <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px' }} onClick={() => void hydrate()}>
            <RefreshCw size={12} /> Actualiser
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8, marginBottom: 10 }}>
        {MATCH_CANDIDATES.map((c) => (
          <button
            key={c.name}
            type="button"
            onClick={() => setSelectedCand(c)}
            style={{
              textAlign: 'left',
              padding: 9,
              borderRadius: 10,
              cursor: 'pointer',
              border: selectedCand.name === c.name ? '2px solid #4f46e5' : '1px solid #e2e8f0',
              background: selectedCand.name === c.name ? '#eef2ff' : '#fff',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
              <strong style={{ fontSize: '0.8rem' }}>{c.name}</strong>
              <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#166534' }}>{c.score}%</span>
            </div>
            <div style={{ fontSize: '0.7rem', color: '#475569', marginTop: 2 }}>{c.sector}</div>
            <div style={{ fontSize: '0.66rem', color: '#64748b', marginTop: 4 }}>
              Raisons : {c.reasons.join(' · ')}
            </div>
          </button>
        ))}
      </div>

      <form onSubmit={(e) => void sendIntro(e)} style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        <input type="text" placeholder="Votre nom / organisation *" value={requesterName} onChange={(e) => setRequesterName(e.target.value)} style={{ flex: 1, minWidth: 160, padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }} required />
        <input type="text" placeholder={`Objet de l’introduction vers ${selectedCand.name} *`} value={objective} onChange={(e) => setObjective(e.target.value)} style={{ flex: 2, minWidth: 200, padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }} required />
        <button type="submit" className="v6-btn-primary" style={{ fontSize: '0.74rem', padding: '6px 12px' }}>
          <Send size={12} /> Demander une intro
        </button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {intros.map((it) => (
          <div key={it.refCode} style={{ padding: 9, borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <strong style={{ fontSize: '0.8rem' }}>{it.refCode} · {it.requesterName} → {it.targetName}</strong>
              <div style={{ fontSize: '0.72rem', color: '#475569' }}>{it.objective}</div>
              <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: 2 }}>
                Match {it.matchScore}% · Statut : <strong>{STAGE_LABEL[it.stage]}</strong> · {it.consentGranted ? 'Coordonnées autorisées' : 'Coordonnées masquées jusqu’au consentement'}
              </div>
            </div>
            {!it.consentGranted && it.stage !== 'declined' ? (
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px', color: '#166534' }} onClick={() => void updateStage(it.refCode, 'accepted', true)}>
                  <ShieldCheck size={12} /> Accepter &amp; consentir
                </button>
                <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.7rem', padding: '4px 8px', color: '#991b1b' }} onClick={() => void updateStage(it.refCode, 'declined', false)}>
                  Refuser
                </button>
              </div>
            ) : it.consentGranted ? (
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#166534', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <CheckCircle2 size={12} /> Introduction validée
              </span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
};
