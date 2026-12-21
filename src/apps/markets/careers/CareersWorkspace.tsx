import { withDemoFallback } from '../../../services/demoConfig';
import React, { useState } from 'react';
import { Briefcase, CheckCircle2, UserCheck, Users } from 'lucide-react';
import { MarketPipelinePanel } from '../MarketPipelinePanel';
import { readLocalCache, saveRecord, writeLocalCache } from '../../../services/dataRepository';
import { DataOriginBadge } from '../../../components/v6/DataOriginBadge';

interface CareersWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

type AtsStage = 'recue' | 'preselection' | 'entretien' | 'offre' | 'recrute';

const ATS_STAGES: { id: AtsStage; label: string; color: string }[] = [
  { id: 'recue', label: 'Reçue', color: '#3b82f6' },
  { id: 'preselection', label: 'Présélection', color: '#8b5cf6' },
  { id: 'entretien', label: 'Entretien', color: '#f59e0b' },
  { id: 'offre', label: 'Offre', color: '#0ea5e9' },
  { id: 'recrute', label: 'Recruté', color: '#16a34a' },
];

interface AtsCandidate {
  id: string;
  name: string;
  roleTitle: string;
  skills: string[];
  experience: string;
  matchScore: number;
  stage: AtsStage;
  isDemo?: boolean;
}

const OFFERS = [
  { id: 'job-agro-01', title: 'Ingénieur agronome — filières café/cacao', type: 'CDI', location: 'Danyi / Kpalimé', salary: '450 000 FCFA/mois', requiredSkills: ['Agronomie', 'Café-Cacao', 'Coopératives', 'SIG'] },
  { id: 'job-dev-02', title: 'Développeur Full-Stack React / Supabase', type: 'CDI / Remote', location: 'Lomé / Diaspora', salary: '650 000 FCFA/mois', requiredSkills: ['React', 'TypeScript', 'Supabase', 'SQL'] },
  { id: 'job-log-03', title: 'Responsable logistique corridor export', type: 'CDD 12 mois', location: 'Port de Lomé', salary: '520 000 FCFA/mois', requiredSkills: ['Incoterms', 'Transit', 'Douane', 'Supply Chain'] },
];

const ATS_KEY = 'nenyo_v30_ats_candidates';
const SEED_CANDIDATES: AtsCandidate[] = [
  { id: 'cand-demo-1', name: 'Koffi A.', roleTitle: 'Ingénieur agronome — filières café/cacao', skills: ['Agronomie', 'Café-Cacao', 'Coopératives'], experience: '5 ans', matchScore: 88, stage: 'entretien', isDemo: true },
  { id: 'cand-demo-2', name: 'Ama D.', roleTitle: 'Développeur Full-Stack React / Supabase', skills: ['React', 'TypeScript', 'SQL'], experience: '4 ans', matchScore: 91, stage: 'preselection', isDemo: true },
];

export const CareersWorkspace: React.FC<CareersWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [mode, setMode] = useState<'candidate' | 'recruiter'>('candidate');
  const [selectedOffer, setSelectedOffer] = useState(OFFERS[0]);
  const [fullName, setFullName] = useState('');
  const [experience, setExperience] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [availability, setAvailability] = useState('Immédiate');
  const [saveState, setSaveState] = useState<'server_live' | 'local_saved' | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [candidates, setCandidates] = useState<AtsCandidate[]>(() => withDemoFallback(readLocalCache<AtsCandidate[]>(ATS_KEY), SEED_CANDIDATES));

  const computeMatch = (skills: string[], reqs: string[]) => {
    if (!reqs.length || !skills.length) return 60;
    const lower = skills.map((s) => s.toLowerCase());
    const hits = reqs.filter((r) => lower.some((s) => s.includes(r.toLowerCase()) || r.toLowerCase().includes(s))).length;
    return Math.min(99, 55 + Math.round((hits / reqs.length) * 44));
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    const parsedSkills = skillsInput.split(',').map((s) => s.trim()).filter(Boolean);
    const score = computeMatch(parsedSkills, selectedOffer.requiredSkills);
    const newCand: AtsCandidate = {
      id: `cand-${Date.now()}`,
      name: fullName.trim(),
      roleTitle: selectedOffer.title,
      skills: parsedSkills.length ? parsedSkills : selectedOffer.requiredSkills.slice(0, 2),
      experience: experience.trim() || 'Non précisée',
      matchScore: score,
      stage: 'recue',
      isDemo: false,
    };
    const nextCands = [newCand, ...candidates];
    setCandidates(nextCands);
    writeLocalCache(ATS_KEY, nextCands);

    const res = await saveRecord('career_applications', 'nenyo_v23_career_applications', {
      market_id: 'careers',
      offer_id: selectedOffer.id,
      offer_title: selectedOffer.title,
      candidate_name: fullName.trim(),
      experience: newCand.experience,
      skills: newCand.skills.join(', '),
      match_score: score,
      availability,
      territory: territoryName,
      status: 'recue',
      created_at: new Date().toISOString(),
    });
    setSaveState(res.savedRemote ? 'server_live' : 'local_saved');
    const msg = res.savedRemote
      ? `Candidature transmise au serveur (score d’adéquation ${score}%).`
      : `Candidature enregistrée localement en attente de sync (score ${score}%).`;
    setStatusMsg(msg);
    onNotify?.(msg);
    setFullName('');
    setExperience('');
    setSkillsInput('');
    setRefreshTick((n) => n + 1);
  };

  const advanceCandidate = (id: string) => {
    const order: AtsStage[] = ['recue', 'preselection', 'entretien', 'offre', 'recrute'];
    const next = candidates.map((c) => {
      if (c.id !== id) return c;
      const idx = order.indexOf(c.stage);
      return { ...c, stage: order[Math.min(idx + 1, order.length - 1)] };
    });
    setCandidates(next);
    writeLocalCache(ATS_KEY, next);
  };

  return (
    <section className="v22-pilot-box" style={{ borderColor: '#0369A133' }}>
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker" style={{ color: '#0369A1' }}>
            <Briefcase size={12} /> NENYO TALENT &amp; ATS · EMPLOI &amp; COMPÉTENCES
          </span>
          <h3>Espace candidat structuré, score d’adéquation &amp; pipeline recruteur (ATS)</h3>
        </div>
        <div className="v22-filter-pills">
          <button type="button" className={mode === 'candidate' ? 'active' : ''} onClick={() => setMode('candidate')}>
            <UserCheck size={12} /> Espace Candidat
          </button>
          <button type="button" className={mode === 'recruiter' ? 'active' : ''} onClick={() => setMode('recruiter')}>
            <Users size={12} /> ATS Recruteur ({candidates.length})
          </button>
        </div>
      </div>

      {mode === 'candidate' ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8, marginBottom: 12 }}>
            {OFFERS.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setSelectedOffer(o)}
                style={{
                  textAlign: 'left',
                  padding: 10,
                  borderRadius: 10,
                  cursor: 'pointer',
                  border: selectedOffer.id === o.id ? '2px solid #0369A1' : '1px solid #e2e8f0',
                  background: selectedOffer.id === o.id ? '#f0f9ff' : '#fff',
                }}
              >
                <strong style={{ fontSize: '0.82rem', display: 'block' }}>{o.title}</strong>
                <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: 2 }}>{o.type} · {o.location}</div>
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0369A1', marginTop: 4 }}>{o.salary}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 5 }}>
                  {o.requiredSkills.map((s) => (
                    <span key={s} style={{ fontSize: '0.64rem', padding: '1px 6px', borderRadius: 99, background: '#e0f2fe', color: '#075985' }}>{s}</span>
                  ))}
                </div>
              </button>
            ))}
          </div>

          <form className="v22-pilot-form" onSubmit={handleApply}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <div className="v22-form-title">Déposer une candidature — {selectedOffer.title}</div>
              {saveState && <DataOriginBadge state={saveState} />}
            </div>
            <div className="v22-form-row">
              <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nom complet du candidat *" required />
              <input type="text" value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="Expérience (ex: 4 ans)" />
            </div>
            <div className="v22-form-row">
              <input type="text" value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} placeholder="Compétences séparées par des virgules (ex: React, SQL, SIG)" />
              <select value={availability} onChange={(e) => setAvailability(e.target.value)}>
                <option value="Immédiate">Disponibilité immédiate</option>
                <option value="Sous 30 jours">Sous 30 jours</option>
                <option value="Sous 60 jours">Sous 60 jours</option>
              </select>
            </div>
            <button type="submit" className="v22-submit-btn" style={{ background: '#0369A1' }}>
              Soumettre la candidature avec score d’adéquation
            </button>
            {statusMsg && <div className="v22-status-note">{statusMsg}</div>}
          </form>
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
          {candidates.map((c) => {
            const st = ATS_STAGES.find((s) => s.id === c.stage) || ATS_STAGES[0];
            return (
              <div key={c.id} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '0.84rem' }}>{c.name}</strong>
                    <span style={{ fontSize: '0.68rem', padding: '2px 7px', borderRadius: 99, background: `${st.color}20`, color: st.color, fontWeight: 700 }}>{st.label}</span>
                    <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#166534' }}>Match {c.matchScore}%</span>
                    <DataOriginBadge state={c.isDemo ? 'demo_seed' : 'local_saved'} />
                  </div>
                  <div style={{ fontSize: '0.73rem', color: '#475569', marginTop: 2 }}>{c.roleTitle} · {c.experience}</div>
                  <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: 2 }}>Compétences : {c.skills.join(' · ')}</div>
                </div>
                {c.stage !== 'recrute' && (
                  <button type="button" className="v6-btn-ghost" style={{ fontSize: '0.72rem', padding: '5px 10px' }} onClick={() => advanceCandidate(c.id)}>
                    <CheckCircle2 size={12} /> Étape suivante
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <MarketPipelinePanel marketId="careers" tableName="career_applications" localCacheKey="nenyo_v23_career_applications" title="Candidatures & dossiers RH" accentColor="#0369A1" refreshTrigger={refreshTick} />
    </section>
  );
};
