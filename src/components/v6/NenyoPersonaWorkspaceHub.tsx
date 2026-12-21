import { EntitlementsGatePanel } from './EntitlementsGatePanel';
import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  CheckSquare,
  Globe2,
  GraduationCap,
  Landmark,
  Layers,
  Megaphone,
  Radio,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Truck,
  Users,
} from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { persistToSupabaseTable } from '../../services/supabaseClient';
import { DataOriginBadge, DataOriginState } from './DataOriginBadge';

type PersonaKey =
  | 'citizen'
  | 'diaspora'
  | 'seller'
  | 'producer'
  | 'carrier'
  | 'ngo'
  | 'institution'
  | 'investor'
  | 'auditor'
  | 'media'
  | 'advertiser'
  | 'researcher'
  | 'admin_delegate'
  | 'visitor';

interface PersonaConfig {
  key: PersonaKey;
  label: string;
  planBadge: 'Gratuit' | 'Pro' | 'Institution' | 'Entreprise';
  summary: string;
  kpis: { label: string; value: string }[];
  quickActions: string[];
  workflowQueue: string[];
  permissionRule: string;
}

const PERSONA_CACHE_KEY = 'nenyo_v32_active_persona';

const PERSONAS: PersonaConfig[] = [
  {
    key: 'citizen',
    label: 'Citoyen / Résident',
    planBadge: 'Gratuit',
    summary: 'Démarches locales, signalements, consultations, tontines et suivi des services de proximité.',
    kpis: [
      { label: 'Démarches actives', value: '2' },
      { label: 'Consultations ouvertes', value: '3' },
      { label: 'Alertes locales', value: '1' },
    ],
    quickActions: ['Déposer un signalement', 'Voter un budget participatif', 'Rejoindre une tontine'],
    workflowQueue: ['Réponse mairie attendue — Éclairage public', 'Vote ouvert — Forage villageois'],
    permissionRule: 'Accès strictement personnel et citoyen ; aucune permission éditoriale ou admin.',
  },
  {
    key: 'diaspora',
    label: 'Membre de diaspora',
    planBadge: 'Gratuit',
    summary: 'Territoires d’origine suivis, arbre familial privé, projets, associations et impact vérifiable.',
    kpis: [
      { label: 'Territoires suivis', value: '2' },
      { label: 'Projets soutenus', value: '1' },
      { label: 'Membres famille liés', value: '4' },
    ],
    quickActions: ['Ouvrir mon arbre privé', 'Demander une introduction', 'Contribuer à un projet'],
    workflowQueue: ['Rapport de jalon J4 disponible', 'Invitation familiale en attente'],
    permissionRule: 'Rattachement territorial volontaire ; données familiales privées par défaut.',
  },
  {
    key: 'seller',
    label: 'Vendeur / Commerçant',
    planBadge: 'Pro',
    summary: 'Boutique, catalogue SKU, commandes, réponses RFQ, factures proforma et suivi SAV.',
    kpis: [
      { label: 'RFQ à traiter', value: '5' },
      { label: 'Commandes actives', value: '12' },
      { label: 'Score KYC', value: '88/100' },
    ],
    quickActions: ['Répondre à une RFQ', 'Émettre une proforma', 'Mettre à jour le stock'],
    workflowQueue: ['Devis PRO-2026 expirant dans 24h', 'Expédition à confirmer avec preuve'],
    permissionRule: 'Gestion limitée à sa propre boutique et à ses commandes attribuées.',
  },
  {
    key: 'producer',
    label: 'Producteur / Coopérative',
    planBadge: 'Pro',
    summary: 'Parcelles, saisons, récoltes, lots disponibles, qualité et contrats d’achat groupé.',
    kpis: [
      { label: 'Lots déclarés', value: '6' },
      { label: 'Volume dispo (t)', value: '18,4' },
      { label: 'Acheteurs vérifiés', value: '9' },
    ],
    quickActions: ['Déclarer une récolte', 'Publier un lot', 'Planifier la collecte'],
    workflowQueue: ['Contrôle humidité cacao lot #22', 'Contrat groupé coopérative à signer'],
    permissionRule: 'Visibilité commerciale contrôlée sur les volumes publiés uniquement.',
  },
  {
    key: 'carrier',
    label: 'Transporteur / Logisticien',
    planBadge: 'Pro',
    summary: 'Flotte, capacités, devis de fret, tournées multi-étapes et preuves de livraison (POD).',
    kpis: [
      { label: 'Missions actives', value: '4' },
      { label: 'Taux à l’heure', value: '94 %' },
      { label: 'POD validés', value: '27' },
    ],
    quickActions: ['Accepter une expédition', 'Valider une étape', 'Déclarer un incident'],
    workflowQueue: ['Corridor Lomé–Kpalimé en transit', 'Code POD requis pour clôture'],
    permissionRule: 'Accès uniquement aux expéditions assignées à la flotte autorisée.',
  },
  {
    key: 'ngo',
    label: 'ONG / Association',
    planBadge: 'Institution',
    summary: 'Programmes, bénéficiaires sous consentement, campagnes, bénévoles et rapports d’impact.',
    kpis: [
      { label: 'Programmes actifs', value: '3' },
      { label: 'Bénévoles', value: '46' },
      { label: 'Preuves vérifiées', value: '14' },
    ],
    quickActions: ['Publier un bilan', 'Ouvrir un appel à bénévoles', 'Importer des preuves'],
    workflowQueue: ['Revue budgétaire trimestrielle', 'Attestation de chantier à joindre'],
    permissionRule: 'Séparation stricte entre données bénéficiaires privées et rapports publics.',
  },
  {
    key: 'institution',
    label: 'Institution / Collectivité',
    planBadge: 'Institution',
    summary: 'Services publics, budgets publiables, consultations, indicateurs et délégations bornées.',
    kpis: [
      { label: 'Dossiers ouverts', value: '19' },
      { label: 'Délégations actives', value: '3' },
      { label: 'Taux de réponse', value: '91 %' },
    ],
    quickActions: ['Valider un dossier', 'Publier un communiqué', 'Déléguer un périmètre'],
    workflowQueue: ['Budget communal soumis à publication', 'Validation d’un projet eau potable'],
    permissionRule: 'Gouvernance strictement limitée à la circonscription de son mandat.',
  },
  {
    key: 'investor',
    label: 'Investisseur / Bailleur',
    planBadge: 'Entreprise',
    summary: 'Portefeuille de projets, due diligence, risques, jalons, décaissements et preuves d’impact.',
    kpis: [
      { label: 'Dossiers suivis', value: '7' },
      { label: 'Jalons validés', value: '82 %' },
      { label: 'Alertes risque', value: '1' },
    ],
    quickActions: ['Ouvrir la due diligence', 'Valider un jalon', 'Exporter le reporting'],
    workflowQueue: ['Revue financière J3 — Agro-transformation', 'Note d’impact annuelle prête'],
    permissionRule: 'Lecture approfondie sur les projets engagés uniquement.',
  },
  {
    key: 'auditor',
    label: 'Auditeur / Validateur',
    planBadge: 'Institution',
    summary: 'File d’examen indépendant, rapprochements comptables, preuves et rapports d’anomalies.',
    kpis: [
      { label: 'Dossiers en file', value: '8' },
      { label: 'Anomalies détectées', value: '2' },
      { label: 'Taux vérifié', value: '89 %' },
    ],
    quickActions: ['Examiner une preuve', 'Marquer une anomalie', 'Publier une observation'],
    workflowQueue: ['Rapprochement double-entrée lot #41', 'Contrôle factures chantier école'],
    permissionRule: 'Droits de lecture et d’observation indépendants, sans droit de paiement.',
  },
  {
    key: 'media',
    label: 'Média / Éditeur / Radio-TV',
    planBadge: 'Pro',
    summary: 'Calendrier éditorial, WebTV/WebRadio, droits d’usage, diffusion et modération.',
    kpis: [
      { label: 'Émissions planifiées', value: '6' },
      { label: 'Auditeurs actifs', value: '3 420' },
      { label: 'Contenus publiés', value: '48' },
    ],
    quickActions: ['Programmer une émission', 'Publier un reportage', 'Modérer les commentaires'],
    workflowQueue: ['Direct WebRadio vendredi 18h', 'Vérification droits photo patrimoine'],
    permissionRule: 'Édition et diffusion sur les chaînes médias autorisées uniquement.',
  },
  {
    key: 'advertiser',
    label: 'Annonceur / Agence',
    planBadge: 'Pro',
    summary: 'Création de campagnes éthiques, réservations d’emplacements, budget, CTR et factures.',
    kpis: [
      { label: 'Campagnes actives', value: '2' },
      { label: 'CTR moyen', value: '5,0 %' },
      { label: 'Budget en cours', value: '1,25 M' },
    ],
    quickActions: ['Créer un brouillon', 'Consulter les emplacements', 'Télécharger les stats'],
    workflowQueue: ['Campagne Forum Agro en revue éthique', 'Facture mensuelle prête'],
    permissionRule: 'Badge Publicité / Sponsorisé obligatoire ; zéro accès aux données privées.',
  },
  {
    key: 'researcher',
    label: 'Chercheur / Université',
    planBadge: 'Institution',
    summary: 'Jeux de données documentés, méthodologies, exports anonymisés et publications sourcées.',
    kpis: [
      { label: 'Datasets autorisés', value: '11' },
      { label: 'Indicateurs sourcés', value: '34' },
      { label: 'Exports récents', value: '5' },
    ],
    quickActions: ['Consulter le dictionnaire', 'Exporter un jeu CSV', 'Déposer une étude'],
    workflowQueue: ['Mise à jour série démographique RGPH', 'Validation méthode d’estimation'],
    permissionRule: 'Données agrégées et anonymisées uniquement ; aucune donnée individuelle.',
  },
  {
    key: 'admin_delegate',
    label: 'Administrateur délégué',
    planBadge: 'Institution',
    summary: 'Administration bornée d’un périmètre territorial avec journal d’audit complet.',
    kpis: [
      { label: 'Périmètre délégué', value: '1' },
      { label: 'Échéance mandat', value: '2027-06' },
      { label: 'Actions journalisées', value: '124' },
    ],
    quickActions: ['Modérer un contenu', 'Mettre à jour un bloc', 'Consulter le journal'],
    workflowQueue: ['2 publications locales en attente', 'Audit trimestriel de délégation'],
    permissionRule: 'Aucune escalade vers le niveau parent ni suppression hors mandat.',
  },
  {
    key: 'visitor',
    label: 'Touriste / Visiteur',
    planBadge: 'Gratuit',
    summary: 'Découverte des territoires, circuits écotouristiques, événements culturels et achats locaux en invité.',
    kpis: [
      { label: 'Circuits suivis', value: '3' },
      { label: 'Événements locaux', value: '5' },
      { label: 'Favoris enregistrés', value: '4' },
    ],
    quickActions: ['Explorer un village', 'Réserver un circuit', 'Acheter un produit local'],
    workflowQueue: ['Guide des sites de Danyi disponible hors-ligne', 'Agenda culturel régional mis à jour'],
    permissionRule: 'Consultation publique complète et achat limité sans inscription obligatoire.',
  },
];

const PERSONA_ICONS: Record<PersonaKey, React.ReactNode> = {
  citizen: <Users size={14} />,
  diaspora: <Globe2 size={14} />,
  seller: <ShoppingBag size={14} />,
  producer: <Sprout size={14} />,
  carrier: <Truck size={14} />,
  ngo: <Landmark size={14} />,
  institution: <Building2 size={14} />,
  investor: <Briefcase size={14} />,
  auditor: <ShieldCheck size={14} />,
  media: <Radio size={14} />,
  advertiser: <Megaphone size={14} />,
  researcher: <GraduationCap size={14} />,
  admin_delegate: <Layers size={14} />,
  visitor: <Globe2 size={14} />,
};

export const NenyoPersonaWorkspaceHub: React.FC<{ territoryId?: string; territoryName?: string }> = ({
  territoryId = 'tg-danyi',
  territoryName = 'Danyi',
}) => {
  const [selectedKey, setSelectedKey] = useState<PersonaKey>(() => {
    const cached = readLocalCache<PersonaKey>(PERSONA_CACHE_KEY);
    return PERSONAS.some((p) => p.key === cached) ? (cached as PersonaKey) : 'citizen';
  });
  const [origin, setOrigin] = useState<DataOriginState>('demo_seed');

  const activePersona = useMemo(
    () => PERSONAS.find((p) => p.key === selectedKey) || PERSONAS[0],
    [selectedKey]
  );

  const switchPersona = async (nextKey: PersonaKey) => {
    setSelectedKey(nextKey);
    writeLocalCache(PERSONA_CACHE_KEY, nextKey);
    const payload = {
      active_persona: nextKey,
      territory_scope: territoryId,
      plan_tier: 'free',
      updated_at: new Date().toISOString(),
    };
    const res = await persistToSupabaseTable('nenyo_persona_preferences', payload, 'POST');
    if (res.ok) setOrigin('server_live');
    else {
      void enqueueOfflineMutation('nenyo_persona_preferences', 'INSERT', payload);
      setOrigin('local_saved');
    }
  };

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <div>
          <div className="v6-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Layers size={13} /> ESPACES PRIVÉS PAR PROFIL — LOT D ({PERSONAS.length} PERSONAS)
          </div>
          <h3 className="v6-h3">Contexte actif isolé · Territoire : {territoryName}</h3>
        </div>
        <DataOriginBadge state={origin} />
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        {PERSONAS.map((p) => {
          const active = p.key === selectedKey;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => void switchPersona(p.key)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 10px',
                borderRadius: 999,
                fontSize: '0.72rem',
                fontWeight: active ? 700 : 500,
                border: active ? '1px solid #0f766e' : '1px solid #cbd5e1',
                background: active ? '#0f766e' : '#ffffff',
                color: active ? '#ffffff' : '#334155',
                cursor: 'pointer',
              }}
            >
              {PERSONA_ICONS[p.key]}
              {p.label}
            </button>
          );
        })}
      </div>

      <div style={{ padding: 12, borderRadius: 12, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '0.92rem' }}>{activePersona.label}</strong>
              <span style={{ fontSize: '0.66rem', fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: '#e0f2fe', color: '#0369a1' }}>
                Plan {activePersona.planBadge}
              </span>
            </div>
            <p style={{ fontSize: '0.76rem', color: '#475569', margin: '4px 0 0' }}>{activePersona.summary}</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8, marginBottom: 10 }}>
          {activePersona.kpis.map((kpi) => (
            <div key={kpi.label} style={{ padding: 9, borderRadius: 9, background: '#fff', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{kpi.label}</div>
              <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{kpi.value}</strong>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginBottom: 8 }}>
          <div style={{ padding: 9, borderRadius: 9, background: '#fff', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.71rem', fontWeight: 700, color: '#334155', marginBottom: 5 }}>Actions rapides</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {activePersona.quickActions.map((a) => (
                <span key={a} style={{ fontSize: '0.69rem', padding: '3px 8px', borderRadius: 6, background: '#f1f5f9', color: '#1e293b' }}>
                  {a}
                </span>
              ))}
            </div>
          </div>

          <div style={{ padding: 9, borderRadius: 9, background: '#fff', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.71rem', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 5 }}>
              <CheckSquare size={12} /> Flux de travail prioritaire
            </div>
            <ul style={{ margin: 0, paddingLeft: 16, fontSize: '0.71rem', color: '#475569' }}>
              {activePersona.workflowQueue.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div style={{ padding: '7px 9px', borderRadius: 8, background: '#ecfdf5', border: '1px solid #a7f3d0', fontSize: '0.71rem', color: '#065f46', display: 'flex', alignItems: 'center', gap: 6 }}>
          <ShieldCheck size={13} />
          <span><strong>Isolation des permissions :</strong> {activePersona.permissionRule}</span>
        </div>
      </div>
      <EntitlementsGatePanel personaKey={selectedKey} />
    </div>
  );
};
