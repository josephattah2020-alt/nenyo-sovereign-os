import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Shield,
  Users,
} from 'lucide-react';
import { ADMINISTRATIVE_UNITS } from '../../data/nenyoCanonicalData';
import { enqueueOfflineMutation, listQueueItems } from '../../services/offlineSyncEngine';
import {
  flushOfflineQueue,
  getCloudRuntime,
  persistSession,
  signInSupabase,
  signOutAll,
  signUpSupabase,
} from '../../services/supabaseClient';
import {
  AdministrativeUnit,
  AffiliationType,
  AuthSession,
  CommunityPostRecord,
  GenealogyEntry,
  MarketRequestRecord,
  PaymentIntentRecord,
  TerritorialAffiliation,
} from '../../types/nenyo';
import { StatusBadge } from './StatusBadge';

interface Props {
  initialTab?: string;
  activeUnit: AdministrativeUnit;
  session: AuthSession;
  paymentIntents: PaymentIntentRecord[];
  marketRequests: MarketRequestRecord[];
  communityPosts: CommunityPostRecord[];
  onSessionChange: (session: AuthSession) => void;
  onAddCommunityPost: (post: CommunityPostRecord) => void;
}

const AFFILIATION_LABELS: Record<AffiliationType, string> = {
  origin: 'Origine',
  residence: 'Résidence',
  work: 'Activité professionnelle',
  investment: 'Investissement',
  civic: 'Engagement associatif',
};

const POST_CATEGORY_LABELS: Record<CommunityPostRecord['category'], string> = {
  entraide: 'Entraide',
  diaspora: 'Diaspora',
  evenement: 'Événement',
  competences: 'Compétences',
};

export const CommunityAccountView: React.FC<Props> = ({
  initialTab = 'account',
  activeUnit,
  session,
  paymentIntents,
  marketRequests,
  communityPosts,
  onSessionChange,
  onAddCommunityPost,
}) => {
  const cloud = getCloudRuntime();
  const [viewTab, setViewTab] = useState<'account' | 'community'>(
    initialTab === 'community' ? 'community' : 'account'
  );
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMsg, setAuthMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const [newAffUnit, setNewAffUnit] = useState(activeUnit.id);
  const [newAffType, setNewAffType] = useState<AffiliationType>('origin');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [pendingQueueCount, setPendingQueueCount] = useState<number>(0);

  // Fil communautaire
  const [postCat, setPostCat] = useState<CommunityPostRecord['category']>('entraide');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postFeedback, setPostFeedback] = useState<string | null>(null);

  // Généalogie privée (opt-in strict, désactivée par défaut)
  const [genealogyOptIn, setGenealogyOptIn] = useState<boolean>(false);
  const [genealogyEntries, setGenealogyEntries] = useState<GenealogyEntry[]>([]);
  const [genName, setGenName] = useState('');
  const [genRelation, setGenRelation] = useState('Parent / Aïeul');
  const [genLocality, setGenLocality] = useState(activeUnit.chefLieu || activeUnit.name);

  useEffect(() => {
    setViewTab(initialTab === 'community' ? 'community' : 'account');
  }, [initialTab]);

  useEffect(() => {
    listQueueItems().then((items) => {
      setPendingQueueCount(items.filter((i) => i.status === 'queued').length);
    });
  }, [marketRequests, paymentIntents, communityPosts, syncMessage]);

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

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postBody.trim()) return;

    const queued = await enqueueOfflineMutation('community_posts', 'INSERT', {
      unit_id: activeUnit.id,
      category: postCat,
      title: postTitle.trim(),
      body: postBody.trim(),
      provenance_status: 'declared',
    });

    const newPost: CommunityPostRecord = {
      id: `com-${Date.now().toString(36)}`,
      unitId: activeUnit.id,
      authorName: session.authenticated ? session.fullName : 'Contributeur local',
      category: postCat,
      title: postTitle.trim(),
      body: postBody.trim(),
      locality: activeUnit.name,
      createdAt: new Date().toISOString().slice(0, 10),
      provenanceStatus: 'declared',
    };

    onAddCommunityPost(newPost);
    setPostTitle('');
    setPostBody('');
    setPostFeedback(`Annonce enregistrée (${queued.idempotencyKey.slice(0, 18)}…) en statut Déclaré.`);
  };

  const handleAddGenealogy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!genName.trim()) return;
    setGenealogyEntries((prev) => [
      {
        id: `gen-${Date.now().toString(36)}`,
        fullName: genName.trim(),
        relation: genRelation,
        originLocality: genLocality.trim() || activeUnit.name,
        note: 'Enregistré en local uniquement (privé par défaut).',
        createdAt: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    setGenName('');
  };

  const handleExportPersonalData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      platform: 'NENYO V6.1 (Propriété d’HorizonXpert)',
      compliance: 'Export personnel RGPD / IPDCP-CNPD',
      profile: {
        fullName: session.fullName,
        email: session.email,
        role: session.role,
        mode: session.mode,
        affiliations: session.affiliations,
      },
      paymentIntents,
      marketRequests,
      privateGenealogyOptIn: genealogyOptIn ? genealogyEntries : [],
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
          <h1>{viewTab === 'community' ? `Communauté & Diaspora · ${activeUnit.name}` : session.authenticated ? session.fullName : 'Accéder à votre espace NENYO'}</h1>
          <p className="v6-muted">
            Un seul compte pour suivre plusieurs territoires (origine, résidence, activité, diaspora) sans jamais mélanger identité communautaire et pièce d’identité officielle.
          </p>
        </div>
      </div>

      <div className="v6-subtabs">
        <button
          type="button"
          className={`v6-subtab ${viewTab === 'account' ? 'active' : ''}`}
          onClick={() => setViewTab('account')}
        >
          <Shield size={15} /> Mon espace & demandes
        </button>
        <button
          type="button"
          className={`v6-subtab ${viewTab === 'community' ? 'active' : ''}`}
          onClick={() => setViewTab('community')}
        >
          <MessageSquare size={15} /> Fil Communauté & Diaspora ({communityPosts.length})
        </button>
      </div>

      {viewTab === 'community' ? (
        <div className="v6-split-section">
          <div className="v6-stack">
            {communityPosts.map((post) => (
              <div key={post.id} className="v6-card">
                <div className="v6-card-top">
                  <span className="pill pill-violet">{POST_CATEGORY_LABELS[post.category]}</span>
                  <StatusBadge status={post.provenanceStatus} />
                </div>
                <h3 style={{ marginTop: 10 }}>{post.title}</h3>
                <p className="v6-muted" style={{ marginTop: 4 }}>
                  {post.authorName} · {post.locality} · {post.createdAt}
                </p>
                <p style={{ marginTop: 8 }}>{post.body}</p>
              </div>
            ))}
          </div>

          <form className="v6-card v6-form" onSubmit={handleCreatePost}>
            <h3>Publier dans le fil territorial</h3>
            <p className="v6-muted">
              Partagez une initiative d’entraide, un appel à compétences diaspora ou un événement local sur {activeUnit.name}.
            </p>
            <label className="v6-field">
              <span>Catégorie</span>
              <select value={postCat} onChange={(e) => setPostCat(e.target.value as CommunityPostRecord['category'])}>
                <option value="entraide">Entraide locale</option>
                <option value="diaspora">Mobilisation Diaspora</option>
                <option value="competences">Appel à compétences</option>
                <option value="evenement">Événement territorial</option>
              </select>
            </label>
            <label className="v6-field">
              <span>Titre</span>
              <input type="text" value={postTitle} onChange={(e) => setPostTitle(e.target.value)} placeholder="Ex. Collecte de manuels scolaires pour Danyi" required />
            </label>
            <label className="v6-field">
              <span>Message</span>
              <textarea rows={3} value={postBody} onChange={(e) => setPostBody(e.target.value)} required />
            </label>
            <button type="submit" className="btn-primary">
              <Send size={15} /> Publier (statut Déclaré)
            </button>
            {postFeedback && (
              <div className="v6-notice v6-notice-ok">
                <CheckCircle2 size={15} />
                <span>{postFeedback}</span>
              </div>
            )}
          </form>
        </div>
      ) : !session.authenticated ? (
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
              Permet d’essayer les affiliations territoriales multiples, la généalogie privée opt-in, le suivi des demandes et l’export RGPD en local sur cet appareil, avec des droits strictement limités au rôle <strong>Citoyen</strong>.
            </p>
            <button type="button" className="btn-secondary" style={{ marginTop: 14 }} onClick={handleEnterSandboxCitizen}>
              Ouvrir une session Bac à sable (Citoyen)
            </button>

            <div className="v6-divider" />
            <h3>File hors-ligne locale ({pendingQueueCount})</h3>
            <p className="v6-muted">
              Vos signalements, propositions de projets et demandes de devis enregistrés sur cet appareil sont conservés en sécurité dans IndexedDB jusqu’à synchronisation.
            </p>
          </div>
        </div>
      ) : (
        <div className="v6-split-section">
          <div className="v6-stack">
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

            {/* GÉNÉALOGIE PRIVÉE STRICTEMENT OPT-IN */}
            <div className="v6-card">
              <div className="v6-card-top">
                <h3>Généalogie familiale (Privée · Opt-in)</h3>
                <button
                  type="button"
                  className={`v6-filter-pill ${genealogyOptIn ? 'active' : ''}`}
                  onClick={() => setGenealogyOptIn((v) => !v)}
                >
                  {genealogyOptIn ? 'Activée (privée)' : 'Désactivée'}
                </button>
              </div>
              <p className="v6-muted" style={{ marginTop: 6 }}>
                Strictement facultative, privée par défaut et totalement isolée de tout service financier ou d’éligibilité au crédit.
              </p>

              {genealogyOptIn && (
                <div style={{ marginTop: 12 }}>
                  <form className="v6-form" onSubmit={handleAddGenealogy}>
                    <label className="v6-field">
                      <span>Nom / Prénom du parent</span>
                      <input type="text" value={genName} onChange={(e) => setGenName(e.target.value)} required />
                    </label>
                    <label className="v6-field">
                      <span>Lien familial</span>
                      <select value={genRelation} onChange={(e) => setGenRelation(e.target.value)}>
                        <option value="Parent / Aïeul">Parent / Aïeul</option>
                        <option value="Fratrie">Fratrie</option>
                        <option value="Descendant">Descendant</option>
                      </select>
                    </label>
                    <label className="v6-field">
                      <span>Village / Canton d’origine</span>
                      <input type="text" value={genLocality} onChange={(e) => setGenLocality(e.target.value)} />
                    </label>
                    <button type="submit" className="btn-secondary">
                      <Plus size={14} /> Ajouter en privé
                    </button>
                  </form>

                  {genealogyEntries.length > 0 && (
                    <div className="v6-places-stack" style={{ marginTop: 12 }}>
                      {genealogyEntries.map((g) => (
                        <div key={g.id} className="v6-place-row">
                          <div>
                            <strong>{g.fullName}</strong>
                            <div className="v6-muted">{g.relation} · {g.originLocality}</div>
                          </div>
                          <span className="pill pill-slate">Privé</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="v6-stack">
            <div className="v6-card">
              <h3>Mes demandes Marché & Services ({marketRequests.length})</h3>
              {marketRequests.length === 0 ? (
                <p className="v6-muted" style={{ marginTop: 8 }}>
                  Aucune demande de devis, réservation ou candidature soumise sur cette session.
                </p>
              ) : (
                <div className="v6-places-stack" style={{ marginTop: 10 }}>
                  {marketRequests.map((req) => (
                    <div key={req.id} className="v6-place-row">
                      <div>
                        <strong>{req.listingTitle}</strong>
                        <div className="v6-muted">{req.providerName} · {req.workflowLabel}</div>
                      </div>
                      <span className="pill pill-violet">En file</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="v6-card">
              <h3>Suivi des intentions de contribution ({paymentIntents.length})</h3>
              <p className="v6-muted">
                NENYO ne détient aucun dépôt et n’émet pas de monnaie électronique.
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
              <h3>Données personnelles & Synchronisation ({pendingQueueCount} en file)</h3>
              <div className="v6-btn-row" style={{ marginTop: 10 }}>
                <button type="button" className="btn-secondary" onClick={handleExportPersonalData}>
                  <Download size={14} /> Exporter mes données (JSON)
                </button>
                <button type="button" className="btn-secondary" onClick={handleSyncOffline}>
                  <RefreshCw size={14} /> Synchroniser ({pendingQueueCount})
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
