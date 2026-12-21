import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Flame, Trophy } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';

interface VillageScoreEntry {
  id: string;
  village: string;
  commune: string;
  proofsPublished: number;
  projectsActive: number;
  citizenActions: number;
  badges: string[];
}

const CACHE_KEY = 'nenyo_v37_village_challenges';

const DEFAULT_VILLAGES: VillageScoreEntry[] = [
  { id: 'atigba', village: 'Atigba', commune: 'Danyi 1', proofsPublished: 14, projectsActive: 3, citizenActions: 68, badges: ['Champion Transparence', 'Ambassadeur Actif'] },
  { id: 'yikpa', village: 'Yikpa-Dzigbé', commune: 'Danyi 1', proofsPublished: 11, projectsActive: 2, citizenActions: 54, badges: ['Patrimoine Vivant'] },
  { id: 'elavagnon', village: 'Danyi-Elavagnon', commune: 'Danyi 2', proofsPublished: 9, projectsActive: 3, citizenActions: 49, badges: ['Campagne Réussie'] },
  { id: 'kakpa', village: 'Kakpa', commune: 'Danyi 1', proofsPublished: 7, projectsActive: 2, citizenActions: 38, badges: ['Premier Don'] },
  { id: 'ahlon', village: 'Ahlon', commune: 'Danyi 2', proofsPublished: 6, projectsActive: 1, citizenActions: 31, badges: ['Diaspora Connectée'] },
];

const computeScore = (v: VillageScoreEntry) =>
  v.proofsPublished * 25 + v.projectsActive * 40 + v.citizenActions * 2;

export const VillageChallengesEngine: React.FC = () => {
  const [entries, setEntries] = useState<VillageScoreEntry[]>(
    () => readLocalCache<VillageScoreEntry[]>(CACHE_KEY) || DEFAULT_VILLAGES
  );
  const [notice, setNotice] = useState<string | null>(null);

  const ranked = useMemo(
    () => [...entries].map((v) => ({ ...v, score: computeScore(v) })).sort((a, b) => b.score - a.score),
    [entries]
  );

  const registerProofBonus = (id: string) => {
    const next = entries.map((v) =>
      v.id === id
        ? {
            ...v,
            proofsPublished: v.proofsPublished + 1,
            citizenActions: v.citizenActions + 5,
            badges: v.badges.includes('Champion Transparence') ? v.badges : [...v.badges, 'Champion Transparence'],
          }
        : v
    );
    setEntries(next);
    writeLocalCache(CACHE_KEY, next);
    const target = entries.find((v) => v.id === id);
    setNotice(`+35 pts crédités à ${target?.village || id} (preuve terrain enregistrée).`);
  };

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <div>
          <div className="v6-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Trophy size={13} /> MOTEUR DYNAMIQUE · BADGES, CLASSEMENT &amp; DÉFIS INTER-VILLAGES
          </div>
          <h3 className="v6-h3" style={{ margin: '2px 0' }}>Défi « Village le plus transparent »</h3>
          <p className="v6-muted" style={{ fontSize: '0.73rem', margin: 0 }}>
            Barème dynamique : 25 pts / preuve publiée · 40 pts / projet actif · 2 pts / action citoyenne.
          </p>
        </div>
        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#9a3412', background: '#ffedd5', padding: '4px 10px', borderRadius: 99, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Flame size={12} /> Saison Q4 2026
        </span>
      </div>

      {notice && (
        <div style={{ marginBottom: 10, padding: '7px 10px', borderRadius: 8, background: '#ecfdf5', color: '#065f46', fontSize: '0.74rem', fontWeight: 600 }}>
          {notice}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {ranked.map((v, idx) => (
          <div
            key={v.id}
            style={{
              padding: '10px 12px',
              borderRadius: 12,
              border: idx === 0 ? '1px solid #f59e0b' : '1px solid #e2e8f0',
              background: idx === 0 ? '#fffbeb' : '#ffffff',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ minWidth: 180 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontWeight: 800, fontSize: '0.82rem', color: idx === 0 ? '#b45309' : '#334155' }}>#{idx + 1}</span>
                <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>{v.village}</strong>
                <span style={{ fontSize: '0.68rem', color: '#64748b' }}>({v.commune})</span>
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 4 }}>
                {v.badges.map((b) => (
                  <span key={b} style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: '0.64rem', fontWeight: 700, padding: '2px 7px', borderRadius: 99, background: '#eef2ff', color: '#3730a3' }}>
                    <Award size={10} /> {b}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#0f172a', fontVariantNumeric: 'tabular-nums' }}>{v.score} pts</div>
                <div style={{ fontSize: '0.66rem', color: '#64748b' }}>{v.proofsPublished} preuves · {v.projectsActive} projets</div>
              </div>
              <button
                type="button"
                onClick={() => registerProofBonus(v.id)}
                style={{ padding: '6px 9px', borderRadius: 8, border: '1px solid #059669', background: '#ecfdf5', color: '#047857', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                <CheckCircle2 size={12} /> +Preuve
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
