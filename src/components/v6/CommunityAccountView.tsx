import React, { useState } from 'react';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Globe,
  HeartHandshake,
  Landmark,
  LogOut,
  MapPin,
  Plus,
  RefreshCw,
  Shield,
  TreePine,
  User,
  Users,
} from 'lucide-react';
import { flushOfflineQueue, getCloudRuntime, signInSupabase, signOutAll, signUpSupabase } from '../../services/supabaseClient';
import {
  AdministrativeUnit,
  AuthSession,
  CommunityPostRecord,
  CountryConfig,
  DashboardWorkspaceMode,
  EconomyListing,
  FamilyMemberNode,
  MarketRequestRecord,
  PaymentIntentRecord,
  ProjectRecord,
} from '../../types/nenyo';
import { NenyoFamilyView } from './NenyoFamilyView';
import { StatusBadge } from './StatusBadge';

interface CommunityAccountViewProps {
  session: AuthSession;
  onSessionChange: (session: AuthSession) => void;
  units: AdministrativeUnit[];
  countries: CountryConfig[];
  activeUnit: AdministrativeUnit;
  onSelectUnit: (unitId: string) => void;
  onAddCountryAndUnit: (country: CountryConfig, rootUnit: AdministrativeUnit) => void;
  communityPosts: CommunityPostRecord[];
  onCreatePost: (post: CommunityPostRecord) => void;
  familyMembers: FamilyMemberNode[];
  onAddFamilyMember: (member: FamilyMemberNode) => void;
  projects: ProjectRecord[];
  listings: EconomyListing[];
  paymentIntents: PaymentIntentRecord[];
  marketRequests: MarketRequestRecord[];
  initialSubTab?: string;
}

const WORKSPACES: Array<{ id: DashboardWorkspaceMode; label: string; desc: string }> = [
  { id: 'citizen', label: 'Citoyen', desc: 'Profil, affiliations, contributions & favoris' },
  { id: 'diaspora', label: 'Diaspora', desc: 'Territoires d’origine, projets & mentorat' },
  { id: 'entrepreneur', label: 'Entrepreneur', desc: 'Offres publiées, devis & candidatures reçues' },
  { id: 'village_admin', label: 'Admin Village', desc: 'Vitrine locale, besoins prioritaires & projets' },
  { id: 'collectivite', label: 'Commune / Préfecture', desc: 'Supervision sous-territoires & indicateurs' },
  { id: 'association', label: 'Association / ONG', desc: 'Membres, campagnes & lien diaspora' },
  { id: 'platform_admin', label: 'NENYO Replicator', desc: 'Configurer un nouveau pays sans coder' },
];

export const CommunityAccountView: React.FC<CommunityAccountViewProps> = ({
  session,
  onSessionChange,
  units,
  countries,
  activeUnit,
  onSelectUnit,
  onAddCountryAndUnit,
  communityPosts,
  onCreatePost,
  familyMembers,
  onAddFamilyMember,
  projects,
  listings,
  paymentIntents,
  marketRequests,
  initialSubTab,
}) => {
  const [subTab, setSubTab] = useState<string>(initialSubTab || 'account');
  const [workspace, setWorkspace] = useState<DashboardWorkspaceMode>('citizen');

  // Auth Supabase réelle
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Fil diaspora / communauté
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postCat, setPostCat] = useState<CommunityPostRecord['category']>('diaspora');

  // NENYO Replicator — Configurer un nouveau pays sans reconstruire l'application
  const [repCountryName, setRepCountryName] = useState('');
  const [repIso2, setRepIso2] = useState('');
  const [repCurrency, setRepCurrency] = useState('FCFA');
  const [repLevels, setRepLevels] = useState('Région, Province, Commune, Village');
  const [repPilotName, setRepPilotName] = useState('');
  const [repFeedback, setRepFeedback] = useState<string | null>(null);

  const cloud = getCloudRuntime();

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage(null);
    if (authMode === 'signin') {
      const res = await signInSupabase(email.trim(), password);
      if (res.ok && res.session) {
        onSessionChange(res.session);
        setAuthMessage('Connexion Supabase établie.');
      } else {
        setAuthMessage(res.error || 'Échec de connexion.');
      }
    } else {
      const res = await signUpSupabase(fullName.trim(), email.trim(), password);
      setAuthMessage(res.ok ? res.message || 'Compte créé.' : res.error || 'Erreur d’inscription.');
    }
  };

  const handleCreateCountry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repCountryName.trim() || !repIso2.trim() || !repPilotName.trim()) return;
    const iso = repIso2.trim().toUpperCase().slice(0, 2);
    const slug = `${iso.toLowerCase()}/${repPilotName
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')}`;
    const unitId = `${iso.toLowerCase()}-pilot-${Date.now().toString(36).slice(-3)}`;
    const levels = repLevels
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newCountry: CountryConfig = {
      iso2: iso,
      name: repCountryName.trim(),
      flag: '🌍',
      currency: repCurrency.trim() || 'FCFA',
      languages: ['Français', 'English'],
      adminLevels: levels.length > 0 ? levels : ['Région', 'Commune', 'Village'],
      pilotUnitId: unitId,
      pilotSlug: slug,
      pilotName: repPilotName.trim(),
      deploymentStatus: 'configured',
      paymentRails: ['Mobile Money local', 'Carte / Virement Diaspora'],
    };

    const newRootUnit: AdministrativeUnit = {
      id: unitId,
      countryIso2: iso,
      parentId: null,
      levelCode: 'region',
      levelLabel: levels[0] || 'Territoire',
      name: repPilotName.trim(),
      slug,
      lat: 9.0,
      lng: 2.0,
      summary: `Portail configuré dynamiquement via NENYO Replicator (${repCountryName.trim()} — hiérarchie : ${levels.join(' → ')}).`,
      portalConfig: {
        accentColor: '#0F766E',
        motto: `${repPilotName.trim()} — Portail NENYO ${repCountryName.trim()}`,
        emblemLabel: `${iso} · NENYO`,
      },
      provenance: {
        status: 'declared',
        source: 'NENYO Replicator (configuration dynamique sans modification du code)',
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    };

    onAddCountryAndUnit(newCountry, newRootUnit);
    setRepFeedback(`Pays ${newCountry.name} (${iso}) et portail ${newRootUnit.name} créés sans redéploiement !`);
    setRepCountryName('');
    setRepIso2('');
    setRepPilotName('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* BARRE D'ONGLETS COMPTE / FAMILLE / COMMUNAUTÉ */}
      <div className="v6-tabs-row">
        <button
          type="button"
          className={`v6-pill-btn ${subTab === 'account' ? 'active' : ''}`}
          onClick={() => setSubTab('account')}
        >
          <User size={14} /> Mon compte & Espaces
        </button>
        <button
          type="button"
          className={`v6-pill-btn ${subTab === 'family' ? 'active' : ''}`}
          onClick={() => setSubTab('family')}
        >
          <TreePine size={14} /> NENYO FAMILY ({familyMembers.length})
        </button>
        <button
          type="button"
          className={`v6-pill-btn ${subTab === 'community' ? 'active' : ''}`}
          onClick={() => setSubTab('community')}
        >
          <Users size={14} /> Communauté & Diaspora ({communityPosts.length})
        </button>
      </div>

      {/* ONGLET 1 : IDENTITÉ UNIQUE + TABLEAUX DE BORD MULTI-RÔLES */}
      {subTab === 'account' && (
        <>
          <div className="v6-card">
            <div className="v6-row-between">
              <div>
                <div className="v6-kicker">IDENTITÉ UNIQUE · MULTI-AFFILIATIONS & RÔLES CUMULATIFS</div>
                <h2 className="v6-h2">{session.authenticated ? session.fullName : 'Espace personnel NENYO'}</h2>
                <p className="v6-muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
                  Une seule identité personnelle pour cumuler vos rôles (citoyen, diaspora, entrepreneur, responsable
                  associatif ou territorial) selon vos autorisations.
                </p>
              </div>
              {session.authenticated && (
                <button
                  type="button"
                  className="v6-btn v6-btn-ghost"
                  onClick={async () => {
                    const anon = await signOutAll();
                    onSessionChange(anon);
                  }}
                >
                  <LogOut size={14} /> Déconnexion
                </button>
              )}
            </div>

            {!session.authenticated && (
              <form onSubmit={handleAuthSubmit} style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className={`v6-pill-btn ${authMode === 'signin' ? 'active' : ''}`}
                    onClick={() => setAuthMode('signin')}
                  >
                    Connexion
                  </button>
                  <button
                    type="button"
                    className={`v6-pill-btn ${authMode === 'signup' ? 'active' : ''}`}
                    onClick={() => setAuthMode('signup')}
                  >
                    Créer un compte
                  </button>
                </div>
                {authMode === 'signup' && (
                  <input
                    className="v6-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nom complet"
                    required
                  />
                )}
                <div className="v6-grid-2">
                  <input
                    className="v6-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Adresse e-mail"
                    required
                  />
                  <input
                    className="v6-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mot de passe"
                    required
                  />
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button type="submit" className="v6-btn v6-btn-primary">
                    {authMode === 'signin' ? 'Se connecter via Supabase' : 'Créer mon compte Supabase'}
                  </button>
                  <span className="v6-muted" style={{ fontSize: '0.78rem' }}>
                    {cloud.configured ? 'Serveur Supabase NENYO actif' : 'Mode hors-ligne local'}
                  </span>
                </div>
                {authMessage && <div className="v6-info-banner">{authMessage}</div>}
              </form>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                className="v6-btn v6-btn-ghost"
                onClick={async () => {
                  const res = await flushOfflineQueue();
                  setSyncMessage(res.message);
                }}
              >
                <RefreshCw size={14} /> Synchroniser la file hors-ligne
              </button>
              {syncMessage && <span className="v6-muted" style={{ fontSize: '0.8rem' }}>{syncMessage}</span>}
            </div>
          </div>

          {/* SÉLECTEUR DE TABLEAU DE BORD ADAPTATIF (SECTION 8) */}
          <div className="v6-card">
            <h3 className="v6-h3" style={{ marginBottom: 10 }}>
              Tableaux de bord spécialisés (selon votre responsabilité)
            </h3>
            <div className="v6-tabs-row" style={{ marginBottom: 14 }}>
              {WORKSPACES.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  className={`v6-pill-btn ${workspace === w.id ? 'active' : ''}`}
                  onClick={() => setWorkspace(w.id)}
                >
                  {w.label}
                </button>
              ))}
            </div>

            {workspace === 'citizen' && (
              <div className="v6-grid-2">
                <div className="v6-subcard">
                  <strong><MapPin size={14} style={{ display: 'inline' }} /> Territoire actif</strong>
                  <p className="v6-muted" style={{ fontSize: '0.83rem', marginTop: 4 }}>{activeUnit.name}</p>
                </div>
                <div className="v6-subcard">
                  <strong><HeartHandshake size={14} style={{ display: 'inline' }} /> Mes contributions & demandes</strong>
                  <p className="v6-muted" style={{ fontSize: '0.83rem', marginTop: 4 }}>
                    {paymentIntents.length} intention(s) PSP · {marketRequests.length} demande(s) marché
                  </p>
                </div>
              </div>
            )}

            {workspace === 'diaspora' && (
              <div className="v6-subcard">
                <strong><Globe size={14} style={{ display: 'inline' }} /> Espace Diaspora Connect</strong>
                <p className="v6-muted" style={{ fontSize: '0.84rem', marginTop: 6 }}>
                  Suivez en direct les {projects.length} projet(s) de vos villages d’origine, participez aux collectes
                  financières/matérielles, proposez votre mentorat et accédez à votre arbre NENYO FAMILY.
                </p>
              </div>
            )}

            {workspace === 'entrepreneur' && (
              <div className="v6-subcard">
                <strong><Briefcase size={14} style={{ display: 'inline' }} /> Espace Entrepreneur & Vendeur</strong>
                <p className="v6-muted" style={{ fontSize: '0.84rem', marginTop: 6 }}>
                  {listings.length} offre(s) active(s) dans les 10 marchés · {marketRequests.length} devis /
                  candidatures / réservations suivis. Publiez une seule fois pour apparaître dans le village, le pays
                  et le réseau panafricain.
                </p>
              </div>
            )}

            {workspace === 'village_admin' && (
              <div className="v6-subcard">
                <strong><Building2 size={14} style={{ display: 'inline' }} /> Tableau de bord Administrateur de Village</strong>
                <p className="v6-muted" style={{ fontSize: '0.84rem', marginTop: 6 }}>
                  Périmètre courant : <strong>{activeUnit.name}</strong>. Ouvrez l’onglet <em>Explorer</em> puis{' '}
                  <em>Personnaliser & Modules</em> pour éditer la devise, l’histoire, la couleur et les Feature Flags
                  de votre village sans affecter les autres localités.
                </p>
                <button
                  type="button"
                  className="v6-btn v6-btn-primary"
                  style={{ marginTop: 10 }}
                  onClick={() => onSelectUnit(activeUnit.id)}
                >
                  Ouvrir la vitrine de {activeUnit.name} →
                </button>
              </div>
            )}

            {workspace === 'collectivite' && (
              <div className="v6-subcard">
                <strong><Landmark size={14} style={{ display: 'inline' }} /> Tableau de bord Commune / Préfecture</strong>
                <p className="v6-muted" style={{ fontSize: '0.84rem', marginTop: 6 }}>
                  {units.filter((u) => u.countryIso2 === 'TG').length} entités territoriales actives sur le pilote
                  Togo (1 Préfecture, 2 Communes, 6 Cantons, 9+ Villages). Les pouvoirs officiels dépendent des
                  conventions signées avec les collectivités.
                </p>
              </div>
            )}

            {workspace === 'association' && (
              <div className="v6-subcard">
                <strong><Users size={14} style={{ display: 'inline' }} /> Espace Association & Coopérative</strong>
                <p className="v6-muted" style={{ fontSize: '0.84rem', marginTop: 6 }}>
                  Coordonnez vos projets villageois, mobilisez la diaspora et publiez vos événements communautaires sur
                  plusieurs cantons à la fois.
                </p>
              </div>
            )}

            {workspace === 'platform_admin' && (
              <form onSubmit={handleCreateCountry} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="v6-info-banner">
                  <Shield size={15} />
                  <span>
                    <strong>NENYO Replicator (Test #15) :</strong> configurez un nouveau pays africain avec sa propre
                    hiérarchie administrative et sa devise sans reconstruire l’application ({countries.length} pays actifs).
                  </span>
                </div>
                <div className="v6-grid-2">
                  <input
                    className="v6-input"
                    value={repCountryName}
                    onChange={(e) => setRepCountryName(e.target.value)}
                    placeholder="Nom du pays (ex. Cameroun, Kenya...)"
                    required
                  />
                  <input
                    className="v6-input"
                    value={repIso2}
                    onChange={(e) => setRepIso2(e.target.value)}
                    placeholder="Code ISO2 (ex. CM, KE)"
                    maxLength={2}
                    required
                  />
                  <input
                    className="v6-input"
                    value={repCurrency}
                    onChange={(e) => setRepCurrency(e.target.value)}
                    placeholder="Devise (FCFA, KES, MAD...)"
                  />
                  <input
                    className="v6-input"
                    value={repPilotName}
                    onChange={(e) => setRepPilotName(e.target.value)}
                    placeholder="Territoire pilote (ex. Région de l’Ouest)"
                    required
                  />
                </div>
                <input
                  className="v6-input"
                  value={repLevels}
                  onChange={(e) => setRepLevels(e.target.value)}
                  placeholder="Hiérarchie administrative séparée par des virgules"
                />
                <button type="submit" className="v6-btn v6-btn-primary">
                  <Plus size={14} /> Activer ce pays dans NENYO
                </button>
                {repFeedback && (
                  <div className="v6-info-banner">
                    <CheckCircle2 size={15} /> {repFeedback}
                  </div>
                )}
              </form>
            )}
          </div>
        </>
      )}

      {/* ONGLET 2 : NENYO FAMILY */}
      {subTab === 'family' && (
        <NenyoFamilyView
          units={units}
          members={familyMembers}
          onAddMember={onAddFamilyMember}
          onSelectTerritory={onSelectUnit}
        />
      )}

      {/* ONGLET 3 : COMMUNAUTÉ & DIASPORA */}
      {subTab === 'community' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <form
            className="v6-card"
            onSubmit={(e) => {
              e.preventDefault();
              if (!postTitle.trim() || !postBody.trim()) return;
              onCreatePost({
                id: `post-${Date.now().toString(36)}`,
                unitId: activeUnit.id,
                authorName: session.fullName || 'Membre NENYO',
                category: postCat,
                title: postTitle.trim(),
                body: postBody.trim(),
                locality: activeUnit.name,
                createdAt: new Date().toISOString().slice(0, 10),
                provenanceStatus: 'declared',
              });
              setPostTitle('');
              setPostBody('');
            }}
          >
            <h3 className="v6-h3" style={{ marginBottom: 8 }}>
              Publier dans la communauté ({activeUnit.name})
            </h3>
            <div className="v6-grid-2">
              <input
                className="v6-input"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="Titre de votre annonce / initiative..."
                required
              />
              <select
                className="v6-input"
                value={postCat}
                onChange={(e) => setPostCat(e.target.value as CommunityPostRecord['category'])}
              >
                <option value="diaspora">Diaspora</option>
                <option value="entraide">Entraide locale</option>
                <option value="competences">Partage de compétences / Mentorat</option>
                <option value="evenement">Événement communautaire</option>
              </select>
            </div>
            <textarea
              className="v6-input"
              rows={2}
              style={{ marginTop: 8 }}
              value={postBody}
              onChange={(e) => setPostBody(e.target.value)}
              placeholder="Détails de l’initiative ou du besoin..."
              required
            />
            <button type="submit" className="v6-btn v6-btn-primary" style={{ marginTop: 10 }}>
              Publier
            </button>
          </form>

          {communityPosts.map((p) => (
            <div key={p.id} className="v6-card">
              <div className="v6-row-between">
                <span className="v6-badge v6-badge-info">{p.category}</span>
                <StatusBadge status={p.provenanceStatus} />
              </div>
              <h4 style={{ margin: '6px 0 4px' }}>{p.title}</h4>
              <div className="v6-muted" style={{ fontSize: '0.78rem' }}>
                {p.authorName} · {p.locality} · {p.createdAt}
              </div>
              <p className="v6-muted" style={{ fontSize: '0.85rem', marginTop: 6 }}>
                {p.body}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
