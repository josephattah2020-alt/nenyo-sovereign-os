import React, { useState } from 'react';
import { Wallet, Send, ShieldCheck, Sparkles } from 'lucide-react';
import { SovereignInstance, WalletTransaction } from '../types/nenyo';
import { formatFcfa, sha256Hex } from '../services/cryptoEngine';

interface Props {
  instance: SovereignInstance;
  transactions: WalletTransaction[];
  trustScore: number;
  onAddTransaction: (tx: WalletTransaction) => void;
}

const RAILS: WalletTransaction['rail'][] = [
  'Tmoney / Mixx',
  'Flooz / Moov',
  'Orange Money',
  'MTN MoMo',
  'Wave',
  'Stripe / Carte',
  'PayPal',
];

export const WalletMobileMoneyModule: React.FC<Props> = ({
  instance,
  transactions,
  trustScore,
  onAddTransaction,
}) => {
  const [txType, setTxType] = useState<WalletTransaction['type']>('p2p');
  const [rail, setRail] = useState<WalletTransaction['rail']>('Tmoney / Mixx');
  const [label, setLabel] = useState('Transfert communautaire / Cotisation forage');
  const [gross, setGross] = useState(15000);

  const feeRate = txType === 'contribution' ? 0.03 : txType === 'microcredit' ? 0.015 : 0.01;
  const feeAmount = Math.round(gross * feeRate);
  const netAmount = Math.max(0, gross - feeAmount);
  const microcreditCap = trustScore >= 80 ? 500000 : trustScore >= 60 ? 200000 : 50000;

  const instanceTx = transactions.filter((t) => t.instanceId === instance.id);
  const totalVolume = instanceTx.reduce((s, t) => s + t.grossAmount, 0);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (gross <= 0) return;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const receiptSha256 = await sha256Hex(`${instance.id}|${txType}|${rail}|${gross}|${now}`);
    onAddTransaction({
      id: `tx-${Date.now().toString(36)}`,
      instanceId: instance.id,
      type: txType,
      rail,
      label: label.trim() || 'Opération Wallet NENYO',
      grossAmount: gross,
      feeAmount,
      netAmount,
      currency: instance.currency,
      receiptSha256,
      timestamp: now,
    });
  };

  return (
    <div className="grid-2">
      <div className="card card-highlight">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Wallet size={20} color="#6EE7B7" />
            <h3 style={{ fontSize: '1.1rem' }}>Wallet Territorial &amp; Multi-Rails Africain</h3>
          </div>
          <span className="badge badge-emerald">Trust Score {trustScore}/100</span>
        </div>

        <div className="grid-2" style={{ marginBottom: 14 }}>
          <div style={{ background: 'rgba(13,13,43,0.65)', padding: 12, borderRadius: 12 }}>
            <div className="kpi-label">Volume certifié ({instance.countryCode})</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: 4 }}>
              {formatFcfa(totalVolume, instance.currency)}
            </div>
          </div>
          <div style={{ background: 'rgba(13,13,43,0.65)', padding: 12, borderRadius: 12 }}>
            <div className="kpi-label">Plafond Micro-Crédit (1,5 %)</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: 4, color: '#FF8C61' }}>
              {formatFcfa(microcreditCap, instance.currency)}
            </div>
          </div>
        </div>

        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="grid-2">
            <div>
              <label className="field-label">Type d’opération</label>
              <select className="input" value={txType} onChange={(e) => setTxType(e.target.value as WalletTransaction['type'])}>
                <option value="p2p">Transfert P2P (Frais 1 %)</option>
                <option value="contribution">Crowdfunding Escrow (Frais 3 %)</option>
                <option value="paygo_solar">Pay-As-You-Go Solaire (Frais 1 %)</option>
                <option value="maintenance_water">Cagnotte Entretien Forage (Frais 1 %)</option>
                <option value="microcredit">Micro-crédit Trust Score (1,5 %)</option>
              </select>
            </div>
            <div>
              <label className="field-label">Rail de paiement</label>
              <select className="input" value={rail} onChange={(e) => setRail(e.target.value as WalletTransaction['rail'])}>
                {RAILS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="field-label">Libellé / Référence</label>
            <input className="input" value={label} onChange={(e) => setLabel(e.target.value)} />
          </div>

          <div>
            <label className="field-label">Montant brut ({instance.currency})</label>
            <input
              className="input"
              type="number"
              min={500}
              step={500}
              value={gross}
              onChange={(e) => setGross(Number(e.target.value))}
            />
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 12,
              background: 'rgba(13, 13, 43, 0.72)',
              fontSize: '0.84rem',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <span>Commission NENYO ({(feeRate * 100).toFixed(1)}%) : <strong>{formatFcfa(feeAmount, instance.currency)}</strong></span>
            <span style={{ color: '#6EE7B7' }}>Net garanti : <strong>{formatFcfa(netAmount, instance.currency)}</strong></span>
          </div>

          <button className="btn btn-primary" type="submit">
            <Send size={16} /> Exécuter &amp; Générer Reçu SHA-256
          </button>
        </form>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Sparkles size={18} color="#FF6B35" />
          <h3 style={{ fontSize: '1.05rem' }}>Journal des Reçus Cryptographiques</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 420, overflowY: 'auto' }}>
          {instanceTx.map((tx) => (
            <div
              key={tx.id}
              style={{
                padding: 12,
                borderRadius: 12,
                background: 'rgba(13, 13, 43, 0.65)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: '0.88rem' }}>{tx.label}</strong>
                <span className="badge badge-emerald">{formatFcfa(tx.grossAmount, tx.currency)}</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: '#A5B4D4', marginTop: 4 }}>
                {tx.rail} • Frais : {formatFcfa(tx.feeAmount, tx.currency)} • Net : {formatFcfa(tx.netAmount, tx.currency)} • {tx.timestamp}
              </div>
              <div className="mono" style={{ color: '#D8B4FE', marginTop: 5, display: 'flex', alignItems: 'center', gap: 5 }}>
                <ShieldCheck size={13} /> {tx.receiptSha256.slice(0, 36)}...
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
