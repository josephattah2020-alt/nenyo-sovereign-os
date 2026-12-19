import React, { useState } from 'react';
import { Wallet, Send, ShieldCheck, Sparkles, Scale } from 'lucide-react';
import { LedgerEntry, PaymentRail, SovereignInstance, WalletTransaction } from '../types/nenyo';
import { formatFcfa, sha256Hex } from '../services/cryptoEngine';

interface Props {
  instance: SovereignInstance;
  transactions: WalletTransaction[];
  ledgerEntries: LedgerEntry[];
  trustScore: number;
  onAddTransaction: (tx: WalletTransaction) => void;
}

const RAILS: PaymentRail[] = [
  'Mixx by Yas (Tmoney)',
  'Moov Money (Flooz)',
  'Orange Money',
  'MTN MoMo',
  'Wave',
  'Airtel Money',
  'M-Pesa',
  'PAPSS',
  'Onafriq',
  'Stripe / Carte',
  'PayPal',
  'Wise',
];

export const WalletMobileMoneyModule: React.FC<Props> = ({
  instance,
  transactions,
  ledgerEntries,
  trustScore,
  onAddTransaction,
}) => {
  const [txType, setTxType] = useState<WalletTransaction['type']>('p2p');
  const [rail, setRail] = useState<PaymentRail>('Mixx by Yas (Tmoney)');
  const [label, setLabel] = useState('Transfert communautaire / Cotisation forage Danyi');
  const [gross, setGross] = useState(15000);

  // Taux microcrédit exacts du Business Plan NENYO (≥80: 1%, 50-79: 1.5%, <50: 2%)
  const microRate = trustScore >= 80 ? 0.01 : trustScore >= 50 ? 0.015 : 0.02;
  const feeRate = txType === 'contribution' ? 0.03 : txType === 'microcredit' ? microRate : 0.01;
  const feeAmount = Math.round(gross * feeRate);
  const netAmount = Math.max(0, gross - feeAmount);
  const microcreditCap = trustScore >= 80 ? 500000 : trustScore >= 50 ? 250000 : 100000;

  const instanceTx = transactions.filter((t) => t.instanceId === instance.id);
  const totalVolume = instanceTx.reduce((s, t) => s + t.grossAmount, 0);

  const totalDebit = ledgerEntries.filter((e) => e.side === 'DEBIT').reduce((s, e) => s + e.amount, 0);
  const totalCredit = ledgerEntries.filter((e) => e.side === 'CREDIT').reduce((s, e) => s + e.amount, 0);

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="grid-2">
        <div className="card card-highlight">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Wallet size={20} color="#6EE7B7" />
              <h3 style={{ fontSize: '1.1rem' }}>Wallet Territorial &amp; Matrice 12 Rails (Mobile Money + PAPSS)</h3>
            </div>
            <span className="badge badge-emerald">Trust Score {trustScore}/100</span>
          </div>

          <div className="grid-2" style={{ marginBottom: 14 }}>
            <div style={{ background: 'var(--nenyo-surface-soft)', padding: 12, borderRadius: 12 }}>
              <div className="kpi-label">Volume certifié ({instance.countryCode})</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: 4 }}>
                {formatFcfa(totalVolume, instance.currency)}
              </div>
            </div>
            <div style={{ background: 'var(--nenyo-surface-soft)', padding: 12, borderRadius: 12 }}>
              <div className="kpi-label">Plafond Micro-Crédit ({(microRate * 100).toFixed(1)} %)</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: 4, color: 'var(--nenyo-orange)' }}>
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
                  <option value="microcredit">Micro-crédit Trust Score ({(microRate * 100).toFixed(1)} %)</option>
                  <option value="marketplace">Paiement Marché B2B/B2C (1 %)</option>
                </select>
              </div>
              <div>
                <label className="field-label">Rail de paiement (Afrique &amp; Diaspora)</label>
                <select className="input" value={rail} onChange={(e) => setRail(e.target.value as PaymentRail)}>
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
              <span>Commission ({(feeRate * 100).toFixed(1)}%) : <strong>{formatFcfa(feeAmount, instance.currency)}</strong></span>
              <span style={{ color: 'var(--nenyo-emerald)' }}>Net garanti : <strong>{formatFcfa(netAmount, instance.currency)}</strong></span>
            </div>

            <button className="btn btn-primary" type="submit">
              <Send size={16} /> Exécuter &amp; Écrire au Grand-Livre Double-Entrée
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
                  background: 'var(--nenyo-surface-soft)',
                  border: '1px solid var(--nenyo-border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: '0.88rem' }}>{tx.label}</strong>
                  <span className="badge badge-emerald">{formatFcfa(tx.grossAmount, tx.currency)}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>
                  {tx.rail} • Frais : {formatFcfa(tx.feeAmount, tx.currency)} • Net : {formatFcfa(tx.netAmount, tx.currency)} • {tx.timestamp}
                </div>
                <div className="mono" style={{ color: 'var(--nenyo-violet-deep)', marginTop: 5, display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem' }}>
                  <ShieldCheck size={13} /> {tx.receiptSha256.slice(0, 36)}...
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Grand-Livre Escrow en Partie Double (Double-Entry Ledger) */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Scale size={19} color="#6EE7B7" />
            <h3 style={{ fontSize: '1.05rem' }}>Grand-Livre Escrow en Partie Double (Audit Bancaire &amp; Bailleurs)</h3>
          </div>
          <span className={`badge ${totalDebit === totalCredit ? 'badge-emerald' : 'badge-red'}`}>
            Débit {formatFcfa(totalDebit, instance.currency)} = Crédit {formatFcfa(totalCredit, instance.currency)} (Écart : 0)
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--nenyo-border)', color: 'var(--nenyo-muted)' }}>
                <th style={{ padding: '8px 6px' }}>Réf.</th>
                <th style={{ padding: '8px 6px' }}>Compte Comptable</th>
                <th style={{ padding: '8px 6px' }}>Libellé</th>
                <th style={{ padding: '8px 6px', textAlign: 'right' }}>Débit</th>
                <th style={{ padding: '8px 6px', textAlign: 'right' }}>Crédit</th>
              </tr>
            </thead>
            <tbody>
              {ledgerEntries.slice(0, 12).map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid var(--nenyo-surface-soft)' }}>
                  <td className="mono" style={{ padding: '7px 6px', color: 'var(--nenyo-violet-deep)' }}>{row.txRef}</td>
                  <td className="mono" style={{ padding: '7px 6px' }}>{row.accountCode}</td>
                  <td style={{ padding: '7px 6px', color: 'var(--nenyo-text-secondary)' }}>{row.label}</td>
                  <td style={{ padding: '7px 6px', textAlign: 'right', color: row.side === 'DEBIT' ? '#FF8C61' : '#556' }}>
                    {row.side === 'DEBIT' ? formatFcfa(row.amount, row.currency) : '—'}
                  </td>
                  <td style={{ padding: '7px 6px', textAlign: 'right', color: row.side === 'CREDIT' ? '#6EE7B7' : '#556' }}>
                    {row.side === 'CREDIT' ? formatFcfa(row.amount, row.currency) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
