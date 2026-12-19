import React, { useMemo, useState } from 'react';
import { ShieldCheck, KeyRound, UserCheck, RefreshCw, Fingerprint, Download } from 'lucide-react';
import { CitizenProfile, RbacRole, SovereignInstance } from '../types/nenyo';
import { ROLE_LABELS } from '../data/i18n';
import {
  buildCitizenDid,
  buildW3CVerifiableCredential,
  enrollBiometricPasskey,
  generateDeterministicQrMatrix,
  getOrCreateSovereignKeyPair,
} from '../services/cryptoEngine';
import { downloadTextFile } from '../services/storageEngine';

interface Props {
  instance: SovereignInstance;
  profile: CitizenProfile;
  onUpdateProfile: (p: CitizenProfile) => void;
}

export const CitizenIdentityModule: React.FC<Props> = ({ instance, profile, onUpdateProfile }) => {
  const [email, setEmail] = useState(profile.email);
  const [fullName, setFullName] = useState(profile.fullName);
  const [password, setPassword] = useState('');
  const [captchaA, setCaptchaA] = useState(() => Math.floor(Math.random() * 8) + 2);
  const [captchaB, setCaptchaB] = useState(() => Math.floor(Math.random() * 8) + 2);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  const qrMatrix = useMemo(() => generateDeterministicQrMatrix(profile.did, 21), [profile.did]);

  const refreshCaptcha = () => {
    setCaptchaA(Math.floor(Math.random() * 8) + 2);
    setCaptchaB(Math.floor(Math.random() * 8) + 2);
    setCaptchaAnswer('');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(captchaAnswer) !== captchaA + captchaB) {
      setAuthNotice('Vérification CAPTCHA incorrecte.');
      refreshCaptcha();
      return;
    }
    if (!email.includes('@') || password.length < 6) {
      setAuthNotice('Saisissez un email valide et un mot de passe (6+ caractères).');
      return;
    }
    onUpdateProfile({
      ...profile,
      fullName: fullName.trim() || profile.fullName,
      email: email.trim(),
      did: buildCitizenDid(instance.countryCode, email.trim()),
      authenticated: true,
      authProvider: 'email',
      kycLevel: profile.kycLevel < 2 ? 2 : profile.kycLevel,
      trustScore: Math.min(100, profile.trustScore + 6),
    });
    setPassword('');
    refreshCaptcha();
    setAuthNotice('Session souveraine authentifiée et carte DID mise à jour.');
  };

  const handlePasskeyEnroll = async () => {
    const res = await enrollBiometricPasskey(profile.fullName, profile.did);
    const kp = await getOrCreateSovereignKeyPair();
    onUpdateProfile({
      ...profile,
      passkeyEnrolled: res.ok,
      publicKeyFingerprint: kp.publicKeyFingerprint,
      authenticated: res.ok ? true : profile.authenticated,
      authProvider: res.ok ? 'passkey' : profile.authProvider,
    });
    setAuthNotice(res.detail);
  };

  const handleExportW3cVc = async () => {
    const kp = await getOrCreateSovereignKeyPair();
    const sig = await kp.sign(`${profile.did}|${profile.role}|${profile.trustScore}`);
    const vc = buildW3CVerifiableCredential({
      did: profile.did,
      fullName: profile.fullName,
      role: profile.role,
      kycLevel: profile.kycLevel,
      trustScore: profile.trustScore,
      signature: sig,
      countryCode: instance.countryCode,
    });
    downloadTextFile(
      `nenyo_w3c_credential_${instance.countryCode.toLowerCase()}.jsonld`,
      JSON.stringify(vc, null, 2),
      'application/ld+json'
    );
    setAuthNotice('Justificatif W3C Verifiable Credential (JSON-LD signé ECDSA) exporté.');
  };

  return (
    <div className="grid-2">
      <div className="card card-highlight">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 6 }}>
          <span className="badge badge-emerald">IDENTITÉ SOUVERAINE W3C DID + ECDSA</span>
          <span className="badge badge-orange">KYC Niveau {profile.kycLevel}</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
          <div style={{ background: '#fff', padding: 10, borderRadius: 12, lineHeight: 0 }}>
            <svg width={112} height={112} viewBox="0 0 21 21" aria-label="Citizen DID QR">
              {qrMatrix.map((row, r) =>
                row.map((cell, c) =>
                  cell ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0D0D2B" /> : null
                )
              )}
            </svg>
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <h3 style={{ fontSize: '1.2rem' }}>{profile.fullName}</h3>
            <div style={{ fontSize: '0.84rem', color: '#FF8C61', fontWeight: 700, marginTop: 2 }}>
              {ROLE_LABELS[profile.role].label} • {ROLE_LABELS[profile.role].tier}
            </div>
            <div className="mono" style={{ color: '#6EE7B7', marginTop: 6 }}>{profile.did}</div>
            <div className="mono" style={{ color: '#D8B4FE', marginTop: 3 }}>
              Clé ECDSA P-256 : {profile.publicKeyFingerprint}
            </div>
            <div style={{ marginTop: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <span>Trust Score Communautaire</span>
                <strong>{profile.trustScore} / 100</strong>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${profile.trustScore}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
          <button className="btn btn-emerald" onClick={handlePasskeyEnroll}>
            <Fingerprint size={16} /> {profile.passkeyEnrolled ? 'Passkey Biométrique Active' : 'Activer Passkey (WebAuthn)'}
          </button>
          <button className="btn btn-violet" onClick={handleExportW3cVc}>
            <Download size={16} /> Exporter W3C Verifiable Credential
          </button>
        </div>

        <div style={{ marginTop: 14 }}>
          <label className="field-label">Basculer parmi les 14 rôles RBAC du cahier des charges</label>
          <select
            className="input"
            value={profile.role}
            onChange={(e) => onUpdateProfile({ ...profile, role: e.target.value as RbacRole })}
          >
            {(Object.keys(ROLE_LABELS) as RbacRole[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r].label} ({ROLE_LABELS[r].tier})
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          {([1, 2, 3] as const).map((lvl) => (
            <button
              key={lvl}
              className={`btn ${profile.kycLevel === lvl ? 'btn-emerald' : 'btn-ghost'}`}
              onClick={() => onUpdateProfile({ ...profile, kycLevel: lvl })}
            >
              <UserCheck size={15} /> KYC N{lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <KeyRound size={18} color="#FF6B35" />
          <h3 style={{ fontSize: '1.05rem' }}>Authentification Zero-Trust (OAuth + Email + Passkeys)</h3>
        </div>
        <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>
            <label className="field-label">Nom complet</label>
            <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div>
            <label className="field-label">Adresse email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="field-label">Mot de passe</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 6 caractères" />
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label className="field-label">CAPTCHA anti-bot : {captchaA} + {captchaB} = ?</label>
              <input className="input" value={captchaAnswer} onChange={(e) => setCaptchaAnswer(e.target.value)} placeholder="Résultat" />
            </div>
            <button type="button" className="btn btn-ghost" onClick={refreshCaptcha}>
              <RefreshCw size={16} />
            </button>
          </div>
          <button className="btn btn-primary" type="submit">
            <ShieldCheck size={16} /> S’authentifier &amp; Sceller ma Session
          </button>
        </form>

        {authNotice && (
          <div className="badge badge-emerald" style={{ marginTop: 12 }}>
            {authNotice}
          </div>
        )}
      </div>
    </div>
  );
};
