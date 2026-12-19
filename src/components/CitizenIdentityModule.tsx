import React, { useMemo, useState } from 'react';
import { ShieldCheck, KeyRound, UserCheck, RefreshCw, Fingerprint, Download, Trophy, Lock } from 'lucide-react';
import { CitizenProfile, CnpdConsentState, RbacRole, SovereignInstance, VillageChallenge } from '../types/nenyo';
import { ROLE_LABELS } from '../data/i18n';
import { SPECIALIZED_TRUST_INDICATORS } from '../data/v5TosData';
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
  challenges: VillageChallenge[];
  onUpdateProfile: (p: CitizenProfile) => void;
}

export const CitizenIdentityModule: React.FC<Props> = ({ instance, profile, challenges, onUpdateProfile }) => {
  const [affiliationsList, setAffiliationsList] = useState<Array<{ id: string; territory: string; type: 'Origine' | 'Résidence' | 'Diaspora' | 'Suivi'; visibility: 'Public' | 'Communauté' | 'Privé' }>>([
    { id: 'aff-1', territory: 'Togo › Plateaux › Préfecture de Danyi › Canton Atigba', type: 'Origine', visibility: 'Communauté' },
    { id: 'aff-2', territory: 'Togo › Maritime › Lomé', type: 'Résidence', visibility: 'Privé' },
    { id: 'aff-3', territory: 'Mali › Région de Sikasso (Coopération)', type: 'Suivi', visibility: 'Public' },
  ]);
  const [newAffTerritory, setNewAffTerritory] = useState('');
  const [newAffType, setNewAffType] = useState<'Origine' | 'Résidence' | 'Diaspora' | 'Suivi'>('Diaspora');
  const [newAffVis, setNewAffVis] = useState<'Public' | 'Communauté' | 'Privé'>('Communauté');

  const handleExportPersonalData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      standard: 'NENYO Privacy-by-Design (RGPD / IPDCP-CNPD Togo)',
      profile,
      affiliations: affiliationsList,
    };
    downloadTextFile(`nenyo-mes-donnees-${profile.did.slice(-8)}.json`, JSON.stringify(payload, null, 2), 'application/json');
  };

  const [email, setEmail] = useState(profile.email);
  const [fullName, setFullName] = useState(profile.fullName);
  const [password, setPassword] = useState('');
  const [captchaA, setCaptchaA] = useState(() => Math.floor(Math.random() * 8) + 2);
  const [captchaB, setCaptchaB] = useState(() => Math.floor(Math.random() * 8) + 2);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  const [cnpd, setCnpd] = useState<CnpdConsentState>({
    analytics: false,
    biometrics: true,
    diasporaDirectory: true,
    retentionDays: 1095,
    lastUpdated: '2026-05-19',
  });

  const breakdown = profile.trustBreakdown || {
    genealogyTreePoints: 18,
    villageAnchorPoints: 26,
    cantonChiefValidationPoints: 44,
  };

  const qrMatrix = useMemo(() => generateDeterministicQrMatrix(profile.did, 21), [profile.did]);

  const refreshCaptcha = () => {
    setCaptchaA(Math.floor(Math.random() * 8) + 2);
    setCaptchaB(Math.floor(Math.random() * 8) + 2);
    setCaptchaAnswer('');
  };

  const updateBreakdown = (field: keyof typeof breakdown, value: number) => {
    const next = { ...breakdown, [field]: value };
    const total = next.genealogyTreePoints + next.villageAnchorPoints + next.cantonChiefValidationPoints;
    onUpdateProfile({ ...profile, trustBreakdown: next, trustScore: total });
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

  const handleExportCnpd = () => {
    downloadTextFile(
      `nenyo_cnpd_export_${instance.countryCode.toLowerCase()}.json`,
      JSON.stringify({ profile, cnpd, legalBasis: 'Loi n° 2019-014 (IPDCP / CNPD Togo)', exportedAt: new Date().toISOString() }, null, 2),
      'application/json'
    );
    setAuthNotice('Portabilité CNPD Togo : archive complète de vos données personnelles téléchargée.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Conformité Juridique & NENYO TRUST Spécialisé (V5.0 TOS) */}
      <div className="card card-highlight" style={{ padding: '16px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <div>
            <span className="badge badge-emerald">NENYO ID &amp; NENYO TRUST — Architecture Conforme</span>
            <h3 style={{ marginTop: 6, fontSize: '1.05rem', fontWeight: 800 }}>
              Compte Global Multi-Affiliations &amp; 4 Indicateurs de Confiance Indépendants
            </h3>
          </div>
          <span className="badge badge-orange">Carte communautaire ≠ Pièce d&apos;identité d&apos;État</span>
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--nenyo-muted)', marginBottom: 12 }}>
          Votre carte NENYO atteste votre appartenance territoriale et vos affiliations (pays de résidence,
          pays/canton d&apos;origine, diaspora) sans jamais se substituer à une pièce d&apos;identité nationale.
          Les indicateurs ci-dessous sont séparés par domaine afin d&apos;éviter tout score social unique discriminant.
        </p>
        <div className="grid-4" style={{ gap: 10 }}>
          {SPECIALIZED_TRUST_INDICATORS.map((m) => (
            <div
              key={m.id}
              style={{
                padding: 12,
                borderRadius: 12,
                background: 'var(--nenyo-surface)',
                border: '1px solid var(--nenyo-border)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--nenyo-violet-deep)' }}>{m.domain}</span>
                <strong style={{ fontSize: '0.95rem', color: 'var(--nenyo-emerald)' }}>{m.score}/100</strong>
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem', marginTop: 4 }}>{m.label}</div>
              <div style={{ fontSize: '0.74rem', color: 'var(--nenyo-emerald)', marginTop: 2 }}>{m.status}</div>
              <div style={{ fontSize: '0.71rem', color: 'var(--nenyo-muted)', marginTop: 4, lineHeight: 1.35 }}>
                {m.scopeNote}
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* UX-006 / UX-018 : Affiliations Territoriales Multiples & Export RGPD/CNPD (Livrable B Scénarios 2 & 10) */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 12, alignItems: 'center' }}>
          <div>
            <span className="badge badge-violet">UX-006 &amp; UX-018 · Compte Global Multi-Affiliations</span>
            <h3 style={{ marginTop: 6, fontSize: '1.05rem', fontWeight: 800 }}>
              Mes Territoires de Rattachement (sans créer plusieurs comptes)
            </h3>
          </div>
          <button className="btn btn-ghost" style={{ padding: '7px 12px', fontSize: '0.8rem' }} onClick={handleExportPersonalData}>
            <Download size={14} /> Exporter mes données (RGPD / CNPD)
          </button>
        </div>

        <div style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
          {affiliationsList.map((af) => (
            <div
              key={af.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
                padding: '9px 12px',
                borderRadius: 10,
                background: 'var(--nenyo-surface-soft)',
                border: '1px solid var(--nenyo-border)',
                fontSize: '0.83rem',
              }}
            >
              <div>
                <strong>{af.territory}</strong>{' '}
                <span className="badge badge-emerald" style={{ marginLeft: 6 }}>{af.type}</span>{' '}
                <span className="badge badge-violet" style={{ marginLeft: 4 }}>Visibilité : {af.visibility}</span>
              </div>
              <button
                className="btn btn-ghost"
                style={{ padding: '4px 9px', fontSize: '0.75rem' }}
                onClick={() => setAffiliationsList((prev) => prev.filter((x) => x.id !== af.id))}
              >
                Retirer
              </button>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 8 }}>
          <input
            className="input"
            placeholder="Ajouter un territoire (ex : Togo › Danyi › Canton Yikpa ou France › Paris)"
            value={newAffTerritory}
            onChange={(e) => setNewAffTerritory(e.target.value)}
          />
          <select className="input" value={newAffType} onChange={(e) => setNewAffType(e.target.value as typeof newAffType)}>
            <option value="Origine">Origine</option>
            <option value="Résidence">Résidence</option>
            <option value="Diaspora">Diaspora</option>
            <option value="Suivi">Suivi</option>
          </select>
          <select className="input" value={newAffVis} onChange={(e) => setNewAffVis(e.target.value as typeof newAffVis)}>
            <option value="Public">Public</option>
            <option value="Communauté">Communauté</option>
            <option value="Privé">Privé</option>
          </select>
          <button
            className="btn btn-violet"
            onClick={() => {
              if (!newAffTerritory.trim()) return;
              setAffiliationsList((prev) => [
                ...prev,
                { id: `aff-${Date.now()}`, territory: newAffTerritory.trim(), type: newAffType, visibility: newAffVis },
              ]);
              setNewAffTerritory('');
            }}
          >
            + Affilier
          </button>
        </div>
      </div>

      <div className="grid-2">
        <div className="card card-highlight">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 6 }}>
            <span className="badge badge-emerald">IDENTITÉ W3C DID + ABAC ltree</span>
            <span className="badge badge-orange">KYC Niveau {profile.kycLevel}</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
            <div style={{ background: '#fff', padding: 10, borderRadius: 12, lineHeight: 0 }}>
              <svg width={108} height={108} viewBox="0 0 21 21" aria-label="Citizen DID QR">
                {qrMatrix.map((row, r) =>
                  row.map((cell, c) =>
                    cell ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0D0D2B" /> : null
                  )
                )}
              </svg>
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <h3 style={{ fontSize: '1.18rem' }}>{profile.fullName}</h3>
              <div style={{ fontSize: '0.84rem', color: 'var(--nenyo-orange)', fontWeight: 700, marginTop: 2 }}>
                {ROLE_LABELS[profile.role].label} • {ROLE_LABELS[profile.role].tier}
              </div>
              <div className="mono" style={{ color: 'var(--nenyo-emerald)', marginTop: 5, fontSize: '0.74rem' }}>{profile.did}</div>
              <div className="mono" style={{ color: 'var(--nenyo-violet-deep)', marginTop: 3, fontSize: '0.72rem' }}>
                Scope ABAC ltree : {profile.scopeLtree || ROLE_LABELS[profile.role].defaultScope}
              </div>
              <div style={{ marginTop: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span>Trust Score Généalogique</span>
                  <strong>{profile.trustScore} / 100</strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${profile.trustScore}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Calculateur Trust Score Généalogique (20 + 30 + 50 = 100) */}
          <div style={{ marginTop: 12, padding: 10, borderRadius: 10, background: 'rgba(13,13,43,0.68)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--nenyo-emerald)' }}>
              Pondération Trust Score Généalogique (pilote le taux de micro-crédit 1 % / 1,5 % / 2 %)
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                <span>Arbre généalogique validé (max 20 pts)</span>
                <strong>{breakdown.genealogyTreePoints}/20</strong>
              </div>
              <input type="range" min={0} max={20} value={breakdown.genealogyTreePoints} onChange={(e) => updateBreakdown('genealogyTreePoints', Number(e.target.value))} style={{ width: '100%', accentColor: '#6EE7B7' }} />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                <span>Ancrage villageois vérifié (max 30 pts)</span>
                <strong>{breakdown.villageAnchorPoints}/30</strong>
              </div>
              <input type="range" min={0} max={30} value={breakdown.villageAnchorPoints} onChange={(e) => updateBreakdown('villageAnchorPoints', Number(e.target.value))} style={{ width: '100%', accentColor: '#FF8C61' }} />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                <span>Validation Chef de Canton (max 50 pts)</span>
                <strong>{breakdown.cantonChiefValidationPoints}/50</strong>
              </div>
              <input type="range" min={0} max={50} value={breakdown.cantonChiefValidationPoints} onChange={(e) => updateBreakdown('cantonChiefValidationPoints', Number(e.target.value))} style={{ width: '100%', accentColor: '#8E2DE2' }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-emerald" onClick={handlePasskeyEnroll}>
              <Fingerprint size={16} /> {profile.passkeyEnrolled ? 'Passkey Active' : 'Activer Passkey (WebAuthn)'}
            </button>
            <button className="btn btn-violet" onClick={handleExportW3cVc}>
              <Download size={16} /> Exporter W3C VC
            </button>
          </div>

          <div style={{ marginTop: 12 }}>
            <label className="field-label">Basculer parmi les 18 rôles RBAC + ABAC (scopés par ltree)</label>
            <select
              className="input"
              value={profile.role}
              onChange={(e) => {
                const nextRole = e.target.value as RbacRole;
                onUpdateProfile({
                  ...profile,
                  role: nextRole,
                  scopeLtree: ROLE_LABELS[nextRole].defaultScope,
                });
              }}
            >
              {(Object.keys(ROLE_LABELS) as RbacRole[]).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r].label} ({ROLE_LABELS[r].tier}) — {ROLE_LABELS[r].defaultScope}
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Authentification Zero-Trust */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <KeyRound size={18} color="#FF6B35" />
              <h3 style={{ fontSize: '1.05rem' }}>Authentification Zero-Trust (OAuth + Email + Passkeys)</h3>
            </div>
            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="grid-2">
                <div>
                  <label className="field-label">Nom complet</label>
                  <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">Adresse email</label>
                  <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>
              <div className="grid-2">
                <div>
                  <label className="field-label">Mot de passe</label>
                  <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6+ caractères" />
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
                  <div style={{ flex: 1 }}>
                    <label className="field-label">CAPTCHA : {captchaA} + {captchaB} = ?</label>
                    <input className="input" value={captchaAnswer} onChange={(e) => setCaptchaAnswer(e.target.value)} placeholder="Résultat" />
                  </div>
                  <button type="button" className="btn btn-ghost" onClick={refreshCaptcha}>
                    <RefreshCw size={16} />
                  </button>
                </div>
              </div>
              <button className="btn btn-primary" type="submit">
                <ShieldCheck size={16} /> S’authentifier &amp; Sceller ma Session
              </button>
            </form>
            {authNotice && (
              <div className="badge badge-emerald" style={{ marginTop: 10 }}>
                {authNotice}
              </div>
            )}
          </div>

          {/* Conformité CNPD Togo (Loi n° 2019-014) */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Lock size={18} color="#6EE7B7" />
                <h3 style={{ fontSize: '1.02rem' }}>Conformité IPDCP / CNPD Togo (Loi n° 2019-014)</h3>
              </div>
              <span className="badge badge-emerald">Souveraineté Cellule {instance.countryCode}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.8rem' }}>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Consentement biométrie Passkey (local uniquement)</span>
                <input type="checkbox" checked={cnpd.biometrics} onChange={(e) => setCnpd({ ...cnpd, biometrics: e.target.checked })} />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Visibilité dans l’Annuaire Diaspora &amp; Territoire</span>
                <input type="checkbox" checked={cnpd.diasporaDirectory} onChange={(e) => setCnpd({ ...cnpd, diasporaDirectory: e.target.checked })} />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Télémétrie analytique anonymisée ZLECAf</span>
                <input type="checkbox" checked={cnpd.analytics} onChange={(e) => setCnpd({ ...cnpd, analytics: e.target.checked })} />
              </label>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <button className="btn btn-violet" style={{ fontSize: '0.78rem' }} onClick={handleExportCnpd}>
                <Download size={14} /> Droit d’Accès &amp; Portabilité (JSON)
              </button>
              <span style={{ fontSize: '0.74rem', color: 'var(--nenyo-muted)', alignSelf: 'center' }}>
                Rétention légale : {cnpd.retentionDays} jours • Chiffrement AES-256-GCM
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Gamification & Challenges des 6 Cantons de la Préfecture de Danyi */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Trophy size={20} color="#FF8C61" />
          <h3 style={{ fontSize: '1.08rem' }}>Gamification &amp; Challenges Civiques — Classement des 6 Cantons de Danyi</h3>
        </div>
        <div className="grid-3">
          {challenges.map((ch, idx) => (
            <div key={ch.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(13,13,43,0.68)', border: idx === 0 ? '1px solid #FF8C61' : '1px solid var(--nenyo-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-orange">#{idx + 1} • {ch.points} pts</span>
                <span style={{ fontSize: '0.74rem', color: 'var(--nenyo-emerald)', fontWeight: 700 }}>{ch.transparencyRate} % transparence</span>
              </div>
              <strong style={{ display: 'block', marginTop: 8 }}>{ch.canton}</strong>
              <div style={{ fontSize: '0.75rem', color: 'var(--nenyo-muted)' }}>{ch.commune} • {ch.resolvedReports} alertes résolues</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-violet-deep)', marginTop: 6, fontWeight: 600 }}>{ch.badge}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
