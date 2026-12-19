import React, { useState } from 'react';
import { Repeat, Landmark, TrendingUp, CheckCircle2, ShieldCheck } from 'lucide-react';
import { CrowdequityDeal, SovereignInstance, TontineGroup, TrustScoreBreakdown } from '../types/nenyo';
import { formatFcfa } from '../services/cryptoEngine';

interface Props {
  instance: SovereignInstance;
  trustScore: number;
  trustBreakdown?: TrustScoreBreakdown;
  tontines: TontineGroup[];
  deals: CrowdequityDeal[];
  onPayTontine: (tontineId: string) => void;
  onInvestDeal: (dealId: string, shares: number) => void;
}

export const CommunityFinanceModule: React.FC<Props> = ({
  instance,
  trustScore,
  trustBreakdown,
  tontines,
  deals,
  onPayTontine,
  onInvestDeal,
}) => {
  const [loanAmount, setLoanAmount] = useState(150000);
  const [loanMonths, setLoanMonths] = useState(6);
  const [loanSubmitted, setLoanSubmitted] = useState(false);

  const instTontines = tontines.filter((t) => t.instanceId === instance.id);
  const instDeals = deals.filter((d) => d.instanceId === instance.id);

  // Règle exacte du Business Plan NENYO : ≥ 80 = 1 %, 50–79 = 1,5 %, < 50 = 2 %
  const rate = trustScore >= 80 ? 1.0 : trustScore >= 50 ? 1.5 : 2.0;
  const maxEligible = trustScore >= 80 ? 500000 : trustScore >= 50 ? 250000 : 100000;
  const totalRepay = Math.round(loanAmount * (1 + (rate / 100) * loanMonths));
  const monthlyPayment = Math.round(totalRepay / Math.max(1, loanMonths));

  const bd = trustBreakdown || {
    genealogyTreePoints: 18,
    villageAnchorPoints: 26,
    cantonChiefValidationPoints: 44,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Bandeau Trust Score Généalogique (0-100) */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={20} color="#6EE7B7" />
          <div>
            <strong>Trust Score Généalogique &amp; Ancrage Coutumier : {trustScore}/100</strong>
            <div style={{ fontSize: '0.78rem', color: 'var(--nenyo-muted)' }}>
              Arbre généalogique validé : <strong>{bd.genealogyTreePoints}/20</strong> • Ancrage village :{' '}
              <strong>{bd.villageAnchorPoints}/30</strong> • Validation Chef de Canton :{' '}
              <strong>{bd.cantonChiefValidationPoints}/50</strong>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <span className={`badge ${trustScore >= 80 ? 'badge-emerald' : 'badge-violet'}`}>≥ 80 : 1,0 %/mois</span>
          <span className={`badge ${trustScore >= 50 && trustScore < 80 ? 'badge-orange' : 'badge-violet'}`}>50–79 : 1,5 %/mois</span>
          <span className={`badge ${trustScore < 50 ? 'badge-red' : 'badge-violet'}`}>&lt; 50 : 2,0 %/mois</span>
        </div>
      </div>

      <div className="grid-2">
        {/* Digital Tontines */}
        <div className="card card-highlight">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Repeat size={20} color="#6EE7B7" />
            <h3 style={{ fontSize: '1.1rem' }}>Tontines Digitales Transparentes ({instance.flag})</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {instTontines.map((t) => (
              <div key={t.id} style={{ padding: 14, borderRadius: 14, background: 'rgba(13,13,43,0.7)', border: '1px solid var(--nenyo-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong>{t.name}</strong>
                  <span className="badge badge-emerald">Cycle #{t.currentCycle}</span>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--nenyo-text-secondary)', marginTop: 6 }}>
                  Cotisation : <strong>{formatFcfa(t.contributionAmount, instance.currency)}</strong> • {t.membersCount} membres • Cagnotte :{' '}
                  <strong style={{ color: 'var(--nenyo-emerald)' }}>{formatFcfa(t.potAmount, instance.currency)}</strong>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>
                  Prochain bénéficiaire vérifié : {t.nextBeneficiary}
                </div>
                <button className="btn btn-primary" style={{ marginTop: 10 }} onClick={() => onPayTontine(t.id)}>
                  Cotiser ce cycle ({formatFcfa(t.contributionAmount, instance.currency)})
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Micro-Credit Powered by Genealogical Trust Score */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Landmark size={20} color="#FF6B35" />
              <h3 style={{ fontSize: '1.1rem' }}>Micro-Crédit Solidaire (Trust Score Généalogique)</h3>
            </div>
            <span className="badge badge-emerald">Taux actif : {rate.toFixed(1)} % / mois</span>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--nenyo-muted)', marginBottom: 12 }}>
            Votre Trust Score Généalogique (<strong>{trustScore}/100</strong>) vous ouvre un plafond communautaire de{' '}
            <strong>{formatFcfa(maxEligible, instance.currency)}</strong> sans garantie bancaire lourde.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label className="field-label">Montant souhaité ({formatFcfa(loanAmount, instance.currency)})</label>
              <input
                type="range"
                min={25000}
                max={maxEligible}
                step={25000}
                value={Math.min(loanAmount, maxEligible)}
                onChange={(e) => {
                  setLoanAmount(Number(e.target.value));
                  setLoanSubmitted(false);
                }}
                style={{ width: '100%', accentColor: '#FF6B35' }}
              />
            </div>
            <div>
              <label className="field-label">Durée : {loanMonths} mois</label>
              <input
                type="range"
                min={3}
                max={12}
                value={loanMonths}
                onChange={(e) => {
                  setLoanMonths(Number(e.target.value));
                  setLoanSubmitted(false);
                }}
                style={{ width: '100%', accentColor: '#8E2DE2' }}
              />
            </div>

            <div className="grid-2">
              <div style={{ background: 'rgba(13,13,43,0.72)', padding: 10, borderRadius: 10 }}>
                <div className="kpi-label">Mensualité estimée</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--nenyo-emerald)' }}>
                  {formatFcfa(monthlyPayment, instance.currency)}
                </div>
              </div>
              <div style={{ background: 'rgba(13,13,43,0.72)', padding: 10, borderRadius: 10 }}>
                <div className="kpi-label">Total remboursable</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{formatFcfa(totalRepay, instance.currency)}</div>
              </div>
            </div>

            <button className="btn btn-emerald" onClick={() => setLoanSubmitted(true)}>
              {loanSubmitted ? (
                <>
                  <CheckCircle2 size={16} /> Demande pré-approuvée par le Comité &amp; Chef de Canton
                </>
              ) : (
                'Soumettre ma demande de micro-crédit'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Crowdequity PME Locales */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <TrendingUp size={20} color="#D8B4FE" />
          <h3 style={{ fontSize: '1.1rem' }}>Crowdequity — Investir au Capital des PME &amp; Coopératives Locales</h3>
        </div>
        <div className="grid-3">
          {instDeals.map((d) => {
            const pct = Math.min(100, Math.round((d.raisedCapital / d.targetCapital) * 100));
            return (
              <div key={d.id} style={{ padding: 14, borderRadius: 14, background: 'rgba(13,13,43,0.68)', border: '1px solid var(--nenyo-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-violet">{d.sector}</span>
                  <span className="badge badge-emerald">{d.projectedYield}</span>
                </div>
                <strong style={{ display: 'block', marginTop: 8 }}>{d.companyName}</strong>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--nenyo-muted)', marginBottom: 10 }}>
                  {formatFcfa(d.raisedCapital, instance.currency)} / {formatFcfa(d.targetCapital, instance.currency)} ({pct} %) • Part :{' '}
                  <strong>{formatFcfa(d.sharePrice, instance.currency)}</strong>
                </div>
                <button className="btn btn-violet" style={{ width: '100%' }} onClick={() => onInvestDeal(d.id, 1)}>
                  Souscrire 1 Part ({formatFcfa(d.sharePrice, instance.currency)})
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
