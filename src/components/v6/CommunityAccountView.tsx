import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  RefreshCw,
  Shield,
  Users,
} from 'lucide-react';
import { ADMINISTRATIVE_UNITS } from '../../data/nenyoCanonicalData';
import {
  flushOfflineQueue,
  getCloudRuntime,
  persistSession,
  signInSupabase,
  signOutAll,
  signUpSupabase,
} from '../../services/supabaseClient';
import {
  AffiliationType,
  AuthSession,
  PaymentIntentRecord,
  TerritorialAffiliation,
} from '../../types/nenyo';

interface Props {
  session: AuthSession;
  paymentIntents: PaymentIntentRecord[];
  onSessionChange: (session: AuthSession) => void;
}

const AFFILIATION_LABELS: Record<AffiliationType, string> = {
  origin: 'Origine',
  residence: 'Résidence',
  work: 'Activité professionnelle',
  investment: 'Investissement',
  civic: 'Engagement associatif',
};

export const CommunityAccountView: React.FC<Props> = ({
  session,
  paymentIntents,
  onSessionChange,
}) => {
  const cloud = getCloudRuntime();
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMsg, setAuthMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const [newAffUnit, setNewAffUnit] = useState('tg-danyi');
  const [newAffType, setNewAffType] = useState<AffiliationType>('origin');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setAuthMsg(null);
    const res = await signInSupabase(email.trim(), password);
    setBusy(false);
    if (res.ok && res.session) {
      onSessionChange(res.session);
      setAuthMsg({ tone: 'ok', text: 'Connexion authentifiée réussie.' });
    } else {
      setAuthMsg({ tone: 'err', text: res.error || 'Connexion impossible.' });
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setAuthMsg(null);
    const res = await signUpSupabase(fullName.trim(), email.trim(), password);
    setBusy(false);
    if (res.ok) {
      setAuthMsg({ tone: 'ok', text: res.message || 'Compte créé.' });
    } else {
      setAuthMsg({ tone: 'err', text: res.error || 'Création impossible.' });
    }
  };

  const handleEnterSandboxCitizen = () => {
    const sandbox: AuthSession = {
      authenticated: true,
      mode: 'local_sandbox',
      userId: 'sandbox-citizen',
      fullName: 'Citoyen (Bac à sable local)',
      email: null,
      role: 'citizen',
      verificationBadge: 'non_verifie',
      affiliations: [
        {
          id: 'aff-init-1',
          unitId: 'tg-danyi',
          unitName: 'Préfecture de Danyi',
          countryIso2: 'TG',
          type: 'origin',
          since: '2026',
        },
      ],
    };
    persistSession(sandbox, null);
    onSessionChange(sandbox);
  };

  const handleSignOut = async () => {
    const anon = await signOutAll();
    onSessionChange(anon);
    setAuthMsg(null);
  };

  const handleAddAffiliation = (e: React.FormEvent) => {
    e.preventDefault();
    const unit = ADMINISTRATIVE_UNITS.find((u) => u.id === newAffUnit);
    if (!unit) return;
    const exists = session.affiliations.some((a) => a.unitId === unit.id && a.type === newAffType);
    if (exists) return;

    const next: AuthSession = {
      ...session,
      affiliations: [
        ...session.affiliations,
        {
          id: `aff-${Date.now().toString(36)}`,
          unitId: unit.id,
          unitName: unit.name,
          countryIso2: unit.countryIso2,
          type: newAffType,
          since: new Date().getFullYear().toString(),
        },
      ],
    };
    persistSession(next);
    onSessionChange(next);
  };

  const handleExportPersonalData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      platform: 'NENYO V6.0 (HorizonXpert)',
      compliance: 'Export personnel RGPD / CNPD',
      profile: {
        fullName: session.fullName,
        email: session.email,
        role: session.role,
        mode: session.mode,
        affiliations: session.affiliations,
      },
      paymentIntents,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nenyo-donnees-personnelles-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSyncOffline = async () => {
    const res = await flushOfflineQueue();
    setSyncMessage(res.message);
  };

  return (
    <div className="v6-stack">
      <div className="v6-page-header">
        <div>
          <span className="v6-eyebrow">Compte, Communauté & Diaspora</span>
          <h1>{session.authenticated ? session.fullName : 'Accéder à votre espace NENYO'}</h1>
          <p className="v6-muted">
            Un seul compte pour suivre plusieurs territoires (origine, résidence, activité, diaspora) sans jamais mélanger identité communautaire et pièce d’identité officielle.
          </p>
        </div>
      </div>

      {!session.authenticated ? (
        <div className="v6-split-section">
          <div className="v6-card">
            <div className="v6-subtabs" style={{ marginBottom: 16 }}>
              <button
                type="button"
                className={`v6-subtab ${authTab === 'signin' ? 'active' : ''}`}
                onClick={() => setAuthTab('signin')}
              >
                <LogIn size={15} /> Se connecter
              </button>
              <button
                type="button"
                className={`v6-subtab ${authTab === 'signup' ? 'active' : ''}`}
                onClick={() => setAuthTab('signup')}
              >
                <Users size={15} /> Créer un compte
              </button>
            </div>

            {!cloud.configured && (
              <div className="v6-notice v6-notice-info" style={{ marginBottom: 14 }}>
                <Lock size={16} />
                <span>
                  Authentification Supabase en attente de configuration serveur (`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`). Aucun compte administrateur ou préfectoral n’est accessible sans validation serveur.
                </span>
              </div>
            )}

            <form className="v6-form" onSubmit={authTab === 'signin' ? handleSignIn : handleSignUp}>
              {authTab === 'signup' && (
                <label className="v6-field">
                  <span>Nom complet</span>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex. Kossi Attah"
                    required
                  />
                </label>
              )}

              <label className="v6-field">
                <span>Adresse e-mail</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@exemple.org"
                  required
                />
              </label>

              <label className="v6-field">
                <span>Mot de passe</span>
                <input
                  type="password"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="8 caractères minimum"
                  required
                />
              </label>

              <button type="submit" className="btn-primary" disabled={busy}>
                {busy ? 'Vérification...' : authTab === 'signin' ? 'Connexion sécurisée' : 'Créer mon compte'}
              </button>

              {authMsg && (
                <div className={`v6-notice ${authMsg.tone === 'ok' ? 'v6-notice-ok' : 'v6-notice-warn'}`}>
                  <span>{authMsg.text}</span>
                </div>
              )}
            </form>
          </div>

          <div className="v6-card">
            <h3>Tester l’espace Citoyen en mode Bac à sable</h3>
            <p className="v6-muted">
              Permet d’essayer les affiliations territoriales multiples, le suivi des opérations et l’export RGPD en local sur cet appareil, avec des droits strictement limités au rôle <strong>Citoyen</strong>.
            </p>
            <button type="button" className="btn-secondary" style={{ marginTop: 14 }} onClick={handleEnterSandboxCitizen}>
              Ouvrir une session Bac à sable (Citoyen)
            </button>

            <div className="v6-divider" />
            <h3>Généalogie & vie privée</h3>
            <p className="v6-muted">
              Sur NENYO, la généalogie familiale est strictement facultative, privée par défaut et totalement indépendante de tout service financier ou d’éligibilité au crédit.
            </p>
          </div>
        </div>
      ) : (
        <div className="v6-split-section">
          <div className="v6-card">
            <div className="v6-card-top">
              <span className="pill pill-violet">
                {session.mode === 'supabase' ? 'Compte Supabase vérifié' : 'Bac à sable local (Citoyen)'}
              </span>
              <button type="button" className="btn-link" onClick={handleSignOut}>
                <LogOut size={14} /> Déconnexion
              </button>
            </div>

            <h3 style={{ marginTop: 10 }}>{session.fullName}</h3>
            <p className="v6-muted">
              Rôle attribué : <strong>{session.role}</strong> · Statut : {session.verificationBadge.replace('_', ' ')}
            </p>

            <div className="v6-divider" />
            <h3>Mes affiliations territoriales ({session.affiliations.length})</h3>
            <div className="v6-places-stack">
              {session.affiliations.map((aff: TerritorialAffiliation) => (
                <div key={aff.id} className="v6-place-row">
                  <div>
                    <strong>
                      <MapPin size={13} style={{ display: 'inline', marginRight: 4 }} />
                      {aff.unitName}
                    </strong>
                    <div className="v6-muted">{AFFILIATION_LABELS[aff.type]} · Depuis {aff.since}</div>
                  </div>
                  <span className="pill pill-slate">{aff.countryIso2}</span>
                </div>
              ))}
            </div>

            <form className="v6-inline-form" onSubmit={handleAddAffiliation}>
              <select value={newAffUnit} onChange={(e) => setNewAffUnit(e.target.value)} aria-label="Territoire">
                {ADMINISTRATIVE_UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
              <select
                value={newAffType}
                onChange={(e) => setNewAffType(e.target.value as AffiliationType)}
                aria-label="Type de lien"
              >
                {Object.entries(AFFILIATION_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn-secondary">
                <Plus size={14} /> Ajouter
              </button>
            </form>
          </div>

          <div className="v6-stack">
            <div className="v6-card">
              <h3>Suivi des opérations & reçus (Non-dépositaire)</h3>
              <p className="v6-muted">
                Tableau de suivi de vos références de paiement partenaires. NENYO ne détient pas de fonds et n’émet pas de monnaie électronique.
              </p>
              {paymentIntents.length === 0 ? (
                <p className="v6-muted" style={{ marginTop: 10 }}>
                  Aucune demande de paiement initiée sur cette session.
                </p>
              ) : (
                <div className="v6-places-stack" style={{ marginTop: 10 }}>
                  {paymentIntents.map((pi) => (
                    <div key={pi.id} className="v6-place-row">
                      <div>
                        <strong>{pi.projectTitle}</strong>
                        <div className="v6-muted">
                          {pi.amount.toLocaleString('fr-FR')} {pi.currency} · {pi.provider}
                        </div>
                      </div>
                      <span className="pill pill-amber">{pi.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="v6-card">
              <h3>Données personnelles & Synchronisation</h3>
              <div className="v6-btn-row">
                <button type="button" className="btn-secondary" onClick={handleExportPersonalData}>
                  <Download size={14} /> Exporter mes données (JSON)
                </button>
                <button type="button" className="btn-secondary" onClick={handleSyncOffline}>
                  <RefreshCw size={14} /> Synchroniser la file hors-ligne
                </button>
              </div>
              {syncMessage && (
                <div className="v6-notice v6-notice-ok" style={{ marginTop: 10 }}>
                  <CheckCircle2 size={15} />
                  <span>{syncMessage}</span>
                </div>
              )}
              <div className="v6-provenance-line" style={{ marginTop: 10 }}>
                <Shield size={13} style={{ display: 'inline', marginRight: 4 }} />
                Conformité IPDCP / CNPD Togo & RGPD : portabilité et rectification garanties.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
