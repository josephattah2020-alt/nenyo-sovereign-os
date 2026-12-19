import React, { useState } from 'react';
import { Volume2, HeartHandshake, AlertTriangle, Wallet, Sun, PhoneCall, Users } from 'lucide-react';
import { LangCode, ModuleKey, SovereignInstance } from '../types/nenyo';
import { I18N } from '../data/i18n';
import { speakText } from '../services/cryptoEngine';

interface Props {
  lang: LangCode;
  instance: SovereignInstance;
  onNavigate: (mod: ModuleKey) => void;
  onQuickReport: (category: string) => void;
}

export const RuralInclusionMode: React.FC<Props> = ({ lang, instance, onNavigate, onQuickReport }) => {
  const t = I18N[lang].rural;
  const [ussdOpen, setUssdOpen] = useState(false);
  const [ussdStep, setUssdStep] = useState<'root' | 'fund' | 'report' | 'done'>('root');
  const [ussdInput, setUssdInput] = useState('');
  const [ussdMessage, setUssdMessage] = useState('');

  const handleVoice = (msg: string) => {
    speakText(msg, lang);
  };

  const handleUssdSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = ussdInput.trim();
    setUssdInput('');
    if (ussdStep === 'root') {
      if (val === '1') {
        setUssdStep('fund');
      } else if (val === '2') {
        setUssdStep('report');
      } else if (val === '3') {
        setUssdMessage(`Solde Wallet NENYO (${instance.countryCode}) : 48 500 ${instance.currency}. Trust Score : 84/100.`);
        setUssdStep('done');
      } else {
        setUssdMessage('Option invalide. Tapez 1, 2 ou 3.');
      }
    } else if (ussdStep === 'fund') {
      setUssdMessage(`Reçu SMS confirmé : 1 000 ${instance.currency} envoyés en Escrow au projet pilote ${instance.pilotRegion}.`);
      setUssdStep('done');
    } else if (ussdStep === 'report') {
      onQuickReport(val === '1' ? 'Eau/Forage' : 'Route');
      setUssdMessage('Signalement USSD enregistré avec géolocalisation relais antenne et transmis à la mairie.');
      setUssdStep('done');
    }
  };

  return (
    <div className="card card-highlight">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <span className="badge badge-emerald">MODE INCLUSION RURALE — NIVEAU 1</span>
          <h2 style={{ marginTop: 8, fontSize: '1.35rem' }}>{t.welcome}</h2>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => handleVoice(`${t.welcome} ${t.btnFund}. ${t.btnReport}. ${t.btnWallet}.`)}
        >
          <Volume2 size={20} /> {t.speakHint}
        </button>
      </div>

      <div className="rural-grid">
        <button
          className="rural-tile"
          onClick={() => {
            handleVoice(t.btnFund);
            onNavigate('crowdfunding');
          }}
        >
          <HeartHandshake size={44} color="#FF6B35" />
          <span>{t.btnFund}</span>
        </button>

        <button
          className="rural-tile"
          onClick={() => {
            handleVoice(t.btnReport);
            onNavigate('sig_reports');
          }}
        >
          <AlertTriangle size={44} color="#FCA5A5" />
          <span>{t.btnReport}</span>
        </button>

        <button
          className="rural-tile"
          onClick={() => {
            handleVoice(t.btnWallet);
            onNavigate('wallet');
          }}
        >
          <Wallet size={44} color="#6EE7B7" />
          <span>{t.btnWallet}</span>
        </button>

        <button
          className="rural-tile"
          onClick={() => {
            handleVoice(t.btnWaterEnergy);
            onNavigate('sig_reports');
          }}
        >
          <Sun size={44} color="#FDE047" />
          <span>{t.btnWaterEnergy}</span>
        </button>

        <button
          className="rural-tile"
          onClick={() => {
            handleVoice(t.btnUssd);
            setUssdOpen(true);
            setUssdStep('root');
            setUssdMessage('');
          }}
        >
          <PhoneCall size={44} color="#D8B4FE" />
          <span>{t.btnUssd}</span>
        </button>

        <button
          className="rural-tile"
          onClick={() => {
            handleVoice(t.btnDirectory);
            onNavigate('directories');
          }}
        >
          <Users size={44} color="#93C5FD" />
          <span>{t.btnDirectory}</span>
        </button>
      </div>

      {ussdOpen && (
        <div
          className="card"
          style={{
            marginTop: 20,
            background: '#08081C',
            borderColor: '#FF6B35',
            maxWidth: 460,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="badge badge-orange">SIMULATEUR USSD HORS-LIGNE • *855#</span>
            <button className="btn btn-ghost" style={{ padding: '4px 10px' }} onClick={() => setUssdOpen(false)}>
              Fermer
            </button>
          </div>
          <div className="mono" style={{ background: '#111132', padding: 14, borderRadius: 10, color: 'var(--nenyo-emerald)', lineHeight: 1.6 }}>
            {ussdStep === 'root' && (
              <>
                NENYO {instance.countryCode} (*855#)<br />
                1. Contribuer Projet Village (1000 {instance.currency})<br />
                2. Signaler Panne Eau / Route<br />
                3. Consulter Solde &amp; Trust Score
              </>
            )}
            {ussdStep === 'fund' && (
              <>
                Confirmer envoi 1 000 {instance.currency} via Mobile Money ?<br />
                1. Oui, confirmer Escrow<br />
                0. Annuler
              </>
            )}
            {ussdStep === 'report' && (
              <>
                Type de problème à signaler :<br />
                1. Panne Forage / Eau<br />
                2. Route coupée / Éclairage
              </>
            )}
            {ussdStep === 'done' && <>{ussdMessage}</>}
          </div>
          {ussdStep !== 'done' ? (
            <form onSubmit={handleUssdSubmit} style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <input
                className="input"
                value={ussdInput}
                onChange={(e) => setUssdInput(e.target.value)}
                placeholder="Tapez 1, 2 ou 3..."
              />
              <button className="btn btn-primary" type="submit">
                Envoyer
              </button>
            </form>
          ) : (
            <button
              className="btn btn-violet"
              style={{ marginTop: 10 }}
              onClick={() => {
                setUssdStep('root');
                setUssdMessage('');
              }}
            >
              Retour au menu *855#
            </button>
          )}
        </div>
      )}
    </div>
  );
};
