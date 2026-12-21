import React, { useState } from 'react';
import { CheckCircle2, Circle, ShieldCheck } from 'lucide-react';
import { DataOriginBadge } from './DataOriginBadge';

export const PROJECT_LIFECYCLE_STAGES = [
  { key: 'besoin', label: '1. Expression du besoin', desc: 'Problème terrain remonté par village, association ou commune' },
  { key: 'diagnostic', label: '2. Diagnostic & étude', desc: 'Bénéficiaires, faisabilité, risques et localisation' },
  { key: 'budget', label: '3. Conception & budget', desc: 'Devis techniques, calendrier, ressources et responsables' },
  { key: 'verification', label: '4. Vérification & autorisation', desc: 'Contrôle documentaire et validation des compétences' },
  { key: 'mobilisation', label: '5. Publication & mobilisation', desc: 'Ouverture aux partenaires, diaspora, ONG et investisseurs' },
  { key: 'financement', label: '6. Engagements & financement', desc: 'Promesses, reçus confirmés, affectations et rapprochements' },
  { key: 'execution', label: '7. Exécution & preuves', desc: 'Contrats, factures, photos/vidéos, jalons et contrôles' },
  { key: 'impact', label: '8. Impact & maintenance', desc: 'Résultats, audits, indicateurs et durabilité terrain' },
] as const;

export interface FinancialBuckets {
  promisXof: number;
  recuXof: number;
  disponibleXof: number;
  engageXof: number;
  depenseXof: number;
}

interface ProjectLifecycleTrackerProps {
  projectTitle: string;
  currentStageIndex?: number;
  buckets?: FinancialBuckets;
  isDemo?: boolean;
}

function fmt(n: number): string {
  return `${Math.round(n).toLocaleString('fr-FR')} FCFA`;
}

export const ProjectLifecycleTracker: React.FC<ProjectLifecycleTrackerProps> = ({
  projectTitle,
  currentStageIndex = 4,
  buckets = {
    promisXof: 12500000,
    recuXof: 8400000,
    disponibleXof: 3900000,
    engageXof: 4500000,
    depenseXof: 2850000,
  },
  isDemo = true,
}) => {
  const [selectedStage, setSelectedStage] = useState(currentStageIndex);
  const activeStage = PROJECT_LIFECYCLE_STAGES[selectedStage] || PROJECT_LIFECYCLE_STAGES[0];
  const progressPct = Math.round(((currentStageIndex + 1) / PROJECT_LIFECYCLE_STAGES.length) * 100);

  return (
    <div className="v6-card" style={{ marginTop: 12, marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <div>
          <div className="v6-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={13} /> CYCLE CANONIQUE 8 ÉTAPES · {progressPct}%
          </div>
          <h4 style={{ margin: '2px 0 0', fontSize: '0.96rem' }}>{projectTitle}</h4>
        </div>
        <DataOriginBadge state={isDemo ? 'demo_seed' : 'server_live'} />
      </div>

      {/* 5 strict financial buckets */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8, marginBottom: 12 }}>
        {[
          { label: 'Promis', value: buckets.promisXof, bg: '#f1f5f9', color: '#334155' },
          { label: 'Reçu confirmé', value: buckets.recuXof, bg: '#dbeafe', color: '#1e40af' },
          { label: 'Disponible', value: buckets.disponibleXof, bg: '#dcfce7', color: '#166534' },
          { label: 'Engagé', value: buckets.engageXof, bg: '#fef3c7', color: '#92400e' },
          { label: 'Dépensé prouvé', value: buckets.depenseXof, bg: '#ede9fe', color: '#5b21b6' },
        ].map((b) => (
          <div key={b.label} style={{ padding: '8px 10px', borderRadius: 10, background: b.bg, color: b.color }}>
            <div style={{ fontSize: '0.67rem', fontWeight: 700, textTransform: 'uppercase' }}>{b.label}</div>
            <div style={{ fontSize: '0.84rem', fontWeight: 800, marginTop: 2 }}>{fmt(b.value)}</div>
          </div>
        ))}
      </div>

      {/* 8-stage stepper */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 6 }}>
        {PROJECT_LIFECYCLE_STAGES.map((st, idx) => {
          const done = idx < currentStageIndex;
          const current = idx === currentStageIndex;
          const sel = idx === selectedStage;
          return (
            <button
              key={st.key}
              type="button"
              onClick={() => setSelectedStage(idx)}
              style={{
                textAlign: 'left',
                padding: '7px 9px',
                borderRadius: 9,
                cursor: 'pointer',
                border: sel ? '1.5px solid #4f46e5' : '1px solid #e2e8f0',
                background: done ? '#f0fdf4' : current ? '#eef2ff' : '#fff',
                color: done ? '#166534' : current ? '#3730a3' : '#475569',
                fontSize: '0.71rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
                {done ? <CheckCircle2 size={12} /> : <Circle size={11} />}
                <span>{st.label}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#f8fafc', fontSize: '0.76rem', color: '#334155' }}>
        <strong>{activeStage.label} :</strong> {activeStage.desc}
      </div>
    </div>
  );
};
