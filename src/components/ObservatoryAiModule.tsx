import React, { useState } from 'react';
import { BarChart3, BrainCircuit, Download, Printer, Sparkles } from 'lucide-react';
import { CivicReport, CrowdfundingProject, SovereignInstance, TerritorialEntity } from '../types/nenyo';
import { formatFcfa } from '../services/cryptoEngine';
import { downloadTextFile } from '../services/storageEngine';
import { getCloudConfig } from '../services/supabaseClient';

interface Props {
  instance: SovereignInstance;
  entities: TerritorialEntity[];
  projects: CrowdfundingProject[];
  reports: CivicReport[];
}

export const ObservatoryAiModule: React.FC<Props> = ({ instance, entities, projects, reports }) => {
  const [budgetWater, setBudgetWater] = useState(35);
  const [budgetEnergy, setBudgetEnergy] = useState(30);
  const [budgetRoads, setBudgetRoads] = useState(20);
  const [budgetHealth, setBudgetHealth] = useState(15);
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnswer, setAiAnswer] = useState(
    'Posez une question territoriale (ex : « Quelle commune prioriser pour l’eau ? » ou « Quel est le SROI global ? »).'
  );

  const instEntities = entities.filter((e) => e.instanceId === instance.id);
  const instProjects = projects.filter((p) => p.instanceId === instance.id);
  const instReports = reports.filter((r) => r.instanceId === instance.id);

  const totalBudget = instEntities.reduce((s, e) => s + e.budgetFcfa, 0) || 150000000;
  const projectedLives = Math.round(budgetWater * 180 + budgetEnergy * 145 + budgetRoads * 210 + budgetHealth * 240);
  const projectedJobs = Math.round(budgetWater * 1.4 + budgetEnergy * 2.1 + budgetRoads * 2.5 + budgetHealth * 1.2);
  const projectedSroi = (
    (budgetWater * 4.6 + budgetEnergy * 5.1 + budgetRoads * 3.9 + budgetHealth * 5.4) /
    Math.max(1, budgetWater + budgetEnergy + budgetRoads + budgetHealth)
  ).toFixed(2);

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;
    const cfg = getCloudConfig();
    if (cfg.aiGatewayUrl) {
      setAiLoading(true);
      try {
        const res = await fetch(cfg.aiGatewayUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: aiQuestion,
            territory: instance.pilotRegion,
            metrics: { projects: instProjects.length, reports: instReports.length, sroi: projectedSroi },
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { answer?: string };
          if (data.answer) {
            setAiAnswer(data.answer);
            setAiQuestion('');
            setAiLoading(false);
            return;
          }
        }
      } catch {
        // Fallback to local deterministic engine
      } finally {
        setAiLoading(false);
      }
    }

    const q = aiQuestion.toLowerCase();
    const avgScore = Math.round(instEntities.reduce((s, e) => s + e.scorecard, 0) / Math.max(1, instEntities.length));
    const openReports = instReports.filter((r) => r.status !== 'résolu').length;
    const lowestEntity = [...instEntities].sort((a, b) => a.scorecard - b.scorecard)[0];

    if (q.includes('eau') || q.includes('forage') || q.includes('prior')) {
      setAiAnswer(
        `Analyse NENYO AI (${instance.countryName}) : L’entité prioritaire est ${lowestEntity?.name || instance.pilotRegion} (Scorecard ${lowestEntity?.scorecard || 75}/100). Augmenter l’enveloppe Eau/Énergie génère un SROI de ${projectedSroi}x pour ~${projectedLives.toLocaleString('fr-FR')} habitants.`
      );
    } else if (q.includes('sroi') || q.includes('budget') || q.includes('impact')) {
      setAiAnswer(
        `Synthèse SROI : Sur ${instProjects.length} projets actifs, le multiplicateur d’impact atteint ${projectedSroi}x pour ${formatFcfa(totalBudget, instance.currency)} suivis, avec ${projectedJobs} emplois locaux estimés.`
      );
    } else {
      setAiAnswer(
        `Diagnostic Territorial (${instance.pilotRegion}) : Scorecard moyen ${avgScore}/100, ${instProjects.length} projets Escrow actifs et ${openReports} signalements ouverts sur la carte SIG Satellite.`
      );
    }
    setAiQuestion('');
  };

  const handleExportCsv = () => {
    const header = 'Entite,Type,Population,Scorecard,Budget\n';
    const rows = instEntities
      .map((e) => `"${e.name}","${e.typeLabel}",${e.population},${e.scorecard},${e.budgetFcfa}`)
      .join('\n');
    downloadTextFile(`nenyo_observatoire_${instance.countryCode.toLowerCase()}.csv`, header + rows, 'text/csv;charset=utf-8');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BarChart3 size={20} color="#6EE7B7" />
            <h3 style={{ fontSize: '1.1rem' }}>Scorecard &amp; Audit Bailleurs ({instance.flag})</h3>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-emerald" onClick={handleExportCsv}>
              <Download size={16} /> Exporter CSV
            </button>
            <button className="btn btn-violet" onClick={() => window.print()}>
              <Printer size={16} /> Imprimer / PDF Bailleur
            </button>
          </div>
        </div>

        <div className="grid-3">
          {instEntities.map((ent) => (
            <div key={ent.id} style={{ padding: 14, borderRadius: 14, background: 'rgba(13,13,43,0.68)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-violet">{ent.typeLabel}</span>
                <strong style={{ color: ent.scorecard >= 80 ? '#6EE7B7' : '#FFB396' }}>{ent.scorecard}/100</strong>
              </div>
              <strong style={{ display: 'block', marginTop: 8 }}>{ent.name}</strong>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${ent.scorecard}%` }} />
              </div>
              <div style={{ fontSize: '0.78rem', color: '#A5B4D4' }}>
                Population : {ent.population.toLocaleString('fr-FR')} • Budget : {formatFcfa(ent.budgetFcfa, instance.currency)}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="card card-highlight">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <BrainCircuit size={20} color="#FF6B35" />
            <h3 style={{ fontSize: '1.05rem' }}>Policy Intelligence — Simulateur Budgétaire IA</h3>
          </div>
          {[
            { label: 'Eau & Forages Solaires', val: budgetWater, set: setBudgetWater },
            { label: 'Énergie & Mini-Réseaux', val: budgetEnergy, set: setBudgetEnergy },
            { label: 'Pistes Rurales & Routes', val: budgetRoads, set: setBudgetRoads },
            { label: 'Santé & Chaîne de Froid', val: budgetHealth, set: setBudgetHealth },
          ].map((s) => (
            <div key={s.label} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                <span>{s.label}</span>
                <strong>{s.val} %</strong>
              </div>
              <input type="range" min={5} max={60} value={s.val} onChange={(e) => s.set(Number(e.target.value))} style={{ width: '100%', accentColor: '#FF6B35' }} />
            </div>
          ))}

          <div className="grid-3" style={{ marginTop: 12 }}>
            <div style={{ background: 'rgba(13,13,43,0.75)', padding: 10, borderRadius: 10 }}>
              <div className="kpi-label">SROI Projeté</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#6EE7B7' }}>{projectedSroi}x</div>
            </div>
            <div style={{ background: 'rgba(13,13,43,0.75)', padding: 10, borderRadius: 10 }}>
              <div className="kpi-label">Vies impactées</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{projectedLives.toLocaleString('fr-FR')}</div>
            </div>
            <div style={{ background: 'rgba(13,13,43,0.75)', padding: 10, borderRadius: 10 }}>
              <div className="kpi-label">Emplois locaux</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FF8C61' }}>{projectedJobs}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Sparkles size={18} color="#D8B4FE" />
            <h3 style={{ fontSize: '1.05rem' }}>NENYO Intelligence Layer (RAG Ready)</h3>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: 'rgba(13, 13, 43, 0.72)', border: '1px solid rgba(142,45,226,0.35)', fontSize: '0.88rem', lineHeight: 1.55, minHeight: 130 }}>
            {aiLoading ? 'Interrogation de la passerelle IA souveraine...' : aiAnswer}
          </div>
          <form onSubmit={handleAskAi} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <input className="input" value={aiQuestion} onChange={(e) => setAiQuestion(e.target.value)} placeholder="Ex : Quelle commune prioriser pour l'eau ?" />
            <button className="btn btn-violet" type="submit" disabled={aiLoading}>
              Analyser
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
