import React, { useState } from 'react';
import { Award, BookOpen, CheckSquare, Square } from 'lucide-react';
import { MarketPipelinePanel } from '../MarketPipelinePanel';
import { readLocalCache, saveRecord, writeLocalCache } from '../../../services/dataRepository';
import { DataOriginBadge } from '../../../components/v6/DataOriginBadge';

interface LearningWorkspaceProps {
  territoryName: string;
  onNotify?: (msg: string) => void;
}

const COURSES = [
  { id: 'crs-agro-export', title: 'Transformation & Export Café-Cacao (normes UE/CEDEAO)', duration: '6 semaines', modules: ['Sélection & séchage', 'Contrôle qualité & grades', 'Emballage & Incoterms', 'Traçabilité coopérative'] },
  { id: 'crs-gov-digital', title: 'Gestion municipale & Budget participatif numérique', duration: '4 semaines', modules: ['Cadre légal territorial', 'Consultation citoyenne', 'Grand livre & transparence', 'Évaluation d’impact'] },
];

const PROGRESS_KEY = 'nenyo_v301_learning_progress';

export const LearningWorkspace: React.FC<LearningWorkspaceProps> = ({ territoryName, onNotify }) => {
  const [selected, setSelected] = useState(COURSES[0]);
  const [studentName, setStudentName] = useState('');
  const [completed, setCompleted] = useState<string[]>(() => readLocalCache<string[]>(PROGRESS_KEY) || []);
  const [saveState, setSaveState] = useState<'server_live' | 'local_saved' | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const toggleModule = (modKey: string) => {
    const next = completed.includes(modKey) ? completed.filter((k) => k !== modKey) : [...completed, modKey];
    setCompleted(next);
    writeLocalCache(PROGRESS_KEY, next);
  };

  const doneCount = selected.modules.filter((m) => completed.includes(`${selected.id}:${m}`)).length;
  const pct = Math.round((doneCount / selected.modules.length) * 100);
  const certCode = `CERT-NYO-${selected.id.slice(4, 8).toUpperCase()}-2026`;

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) return;
    const res = await saveRecord('learning_enrollments', 'nenyo_v23_learning_enrollments', {
      market_id: 'learning',
      course_id: selected.id,
      course_title: selected.title,
      student_name: studentName.trim(),
      progress_pct: pct,
      territory: territoryName,
      created_at: new Date().toISOString(),
    });
    setSaveState(res.savedRemote ? 'server_live' : 'local_saved');
    const msg = res.savedRemote
      ? `Inscription enregistrée sur le serveur (${selected.title}).`
      : `Inscription sauvegardée localement en attente de sync.`;
    setStatusMsg(msg);
    onNotify?.(msg);
    setStudentName('');
    setRefreshTick((n) => n + 1);
  };

  return (
    <section className="v22-pilot-box" style={{ borderColor: '#4338CA33' }}>
      <div className="v22-pilot-head">
        <div>
          <span className="v22-pilot-kicker" style={{ color: '#4338CA' }}>
            <BookOpen size={12} /> NENYO LEARNING · PARCOURS, PROGRESSION &amp; ATTESTATION
          </span>
          <h3>Suivi modulaire ({pct}%) &amp; certificat interne débloqué à 100 %</h3>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8, marginBottom: 12 }}>
        {COURSES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelected(c)}
            style={{
              textAlign: 'left',
              padding: 10,
              borderRadius: 10,
              cursor: 'pointer',
              border: selected.id === c.id ? '2px solid #4338CA' : '1px solid #e2e8f0',
              background: selected.id === c.id ? '#eef2ff' : '#fff',
            }}
          >
            <strong style={{ fontSize: '0.82rem', display: 'block' }}>{c.title}</strong>
            <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: 2 }}>Durée : {c.duration} · {c.modules.length} modules</div>
          </button>
        ))}
      </div>

      {/* Interactive module progress */}
      <div style={{ padding: 10, borderRadius: 10, border: '1px solid #c7d2fe', background: '#fff', marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, fontSize: '0.78rem' }}>
          <strong>Progression du parcours</strong>
          <strong style={{ color: '#4338CA' }}>{pct}% ({doneCount}/{selected.modules.length})</strong>
        </div>
        <div style={{ height: 6, borderRadius: 99, background: '#e2e8f0', overflow: 'hidden', marginBottom: 8 }}>
          <div style={{ width: `${pct}%`, height: '100%', background: pct === 100 ? '#16a34a' : '#4338CA', transition: 'width 0.2s' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 6 }}>
          {selected.modules.map((m) => {
            const key = `${selected.id}:${m}`;
            const isDone = completed.includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleModule(key)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 8px', borderRadius: 8, border: '1px solid #e2e8f0', background: isDone ? '#f0fdf4' : '#f8fafc', cursor: 'pointer', fontSize: '0.74rem', color: isDone ? '#166534' : '#334155', textAlign: 'left' }}
              >
                {isDone ? <CheckSquare size={14} /> : <Square size={14} />}
                <span>{m}</span>
              </button>
            );
          })}
        </div>
        {pct === 100 && (
          <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#dcfce7', color: '#166534', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Award size={15} /> Attestation interne débloquée : <strong>{certCode}</strong>
          </div>
        )}
      </div>

      <form className="v22-pilot-form" onSubmit={handleEnroll}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <div className="v22-form-title">S’inscrire officiellement au parcours</div>
          {saveState && <DataOriginBadge state={saveState} />}
        </div>
        <div className="v22-form-row">
          <input type="text" value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Nom complet de l’apprenant *" required />
          <button type="submit" className="v22-submit-btn" style={{ background: '#4338CA' }}>Valider l’inscription</button>
        </div>
        {statusMsg && <div className="v22-status-note">{statusMsg}</div>}
      </form>

      <MarketPipelinePanel marketId="learning" tableName="learning_enrollments" localCacheKey="nenyo_v23_learning_enrollments" title="Inscriptions & parcours de formation" accentColor="#4338CA" refreshTrigger={refreshTick} />
    </section>
  );
};
