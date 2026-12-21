import React from 'react';
import { BookOpen, Cookie, FileText, HelpCircle, Lock, ShieldCheck, X, type LucideIcon } from 'lucide-react';

export type LegalModalTab = 'faq' | 'privacy' | 'terms' | 'cookies' | 'kyc' | 'legal';

interface LegalFaqModalProps {
  openTab: LegalModalTab | null;
  onSelectTab: (tab: LegalModalTab) => void;
  onClose: () => void;
}

const TABS: Array<{ id: LegalModalTab; label: string; Icon: LucideIcon }> = [
  { id: 'faq', label: 'FAQ', Icon: HelpCircle },
  { id: 'privacy', label: 'Confidentialité', Icon: Lock },
  { id: 'terms', label: 'CGU', Icon: FileText },
  { id: 'cookies', label: 'Cookies & PWA', Icon: Cookie },
  { id: 'kyc', label: 'Charte KYC', Icon: ShieldCheck },
  { id: 'legal', label: 'Mentions légales', Icon: BookOpen },
];

const FAQ_ITEMS = [
  {
    q: 'Qu’est-ce que NENYO ?',
    a: 'NENYO est une infrastructure numérique territoriale panafricaine conçue et détenue par HorizonXpert. Elle relie 8 échelles territoriales (du continent au village) à 12 marketplaces B2B/B2C, des projets locaux traçables, des outils communautaires (diaspora, tontines, généalogie NENYO Family) et un observatoire de gouvernance.',
  },
  {
    q: 'Comment fonctionne le sourcing B2B et la demande de devis (RFQ) ?',
    a: 'Dans chacune des 12 marketplaces (Agri, Produits, Équipements, Services, Immobilier, Location, Emploi, Tourisme, Formation, Opportunités, Logistique, Événements), vous pouvez consulter le MOQ, les paliers dégressifs et cliquer sur « Demander un devis (RFQ) » pour ouvrir une négociation directe avec le fournisseur vérifié.',
  },
  {
    q: 'Comment installer l’application mobile NENYO (PWA) ?',
    a: 'Sur Android (Chrome) ou ordinateur, appuyez sur « Installer » dans la bannière d’installation. Sur iPhone/iPad (Safari), appuyez sur Partager puis « Sur l’écran d’accueil ». L’application fonctionne rapidement et conserve un cache hors-ligne des écrans essentiels.',
  },
  {
    q: 'Comment une commune, une coopérative ou un vendeur peut-il rejoindre NENYO ?',
    a: 'Créez votre compte dans l’onglet Compte, sélectionnez votre profil (Citoyen, Producteur, Vendeur, ONG, Institution, Diaspora…) et soumettez une demande de vérification KYC ou de délégation territoriale pour administrer votre espace.',
  },
  {
    q: 'Quelles langues sont prises en charge ?',
    a: 'L’interface officielle supporte 5 langues internationales et africaines : Français, Anglais, Portugais, Espagnol et Arabe (avec mise en page RTL). L’intégration des langues locales (Éwé, Kabyè) sera activée après validation de la traduction dédiée.',
  },
];

export const LegalFaqModal: React.FC<LegalFaqModalProps> = ({ openTab, onSelectTab, onClose }) => {
  if (!openTab) return null;

  return (
    <div
      className="v6-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Centre d'aide, FAQ et politiques NENYO"
      onClick={onClose}
    >
      <div
        className="v6-modal"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 680, width: '94vw', maxHeight: '86vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--ns-border, #e2e8f0)' }}>
          <div>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#3730a3' }}>
              Centre d’aide &amp; Conformité · HorizonXpert
            </div>
            <h3 style={{ margin: '2px 0 0', fontSize: '1.05rem', fontWeight: 800 }}>
              FAQ, Politiques &amp; Informations légales
            </h3>
          </div>
          <button type="button" className="v6-icon-btn" onClick={onClose} aria-label="Fermer">
            <X size={18} />
          </button>
        </div>

        <div className="ns-hchip-rail" style={{ padding: '10px 16px', borderBottom: '1px solid var(--ns-border, #e2e8f0)' }}>
          {TABS.map(({ id, label, Icon }) => {
            const active = openTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 99,
                  fontSize: '0.78rem',
                  fontWeight: active ? 700 : 500,
                  border: active ? '1px solid #3730a3' : '1px solid #cbd5e1',
                  background: active ? '#eef2ff' : '#fff',
                  color: active ? '#3730a3' : '#334155',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  cursor: 'pointer',
                }}
              >
                <Icon size={14} /> {label}
              </button>
            );
          })}
        </div>

        <div style={{ padding: '18px 20px', overflowY: 'auto', fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--ns-text, #1e293b)' }}>
          {openTab === 'faq' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {FAQ_ITEMS.map((item) => (
                <div key={item.q} style={{ padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                  <strong style={{ display: 'block', marginBottom: 4, color: '#0f172a' }}>{item.q}</strong>
                  <span style={{ color: '#475569' }}>{item.a}</span>
                </div>
              ))}
            </div>
          )}

          {openTab === 'privacy' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h4 style={{ margin: 0, color: '#0f172a' }}>Politique de confidentialité &amp; Protection des données</h4>
              <p style={{ margin: 0 }}>NENYO limite la collecte aux données strictement nécessaires au fonctionnement de votre compte, de vos demandes RFQ, de vos participations aux projets et de la modération territoriale.</p>
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                <li>Les tables sensibles sont protégées par des règles d’accès par ligne (Row Level Security).</li>
                <li>Les données privées (téléphones, adresses, invitations familiales) ne sont jamais publiées ni revendues à des tiers.</li>
                <li>Vous pouvez demander l’export ou la suppression de votre compte depuis l’espace Compte / Support.</li>
              </ul>
            </div>
          )}

          {openTab === 'terms' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h4 style={{ margin: 0, color: '#0f172a' }}>Conditions générales d’utilisation (CGU)</h4>
              <p style={{ margin: 0 }}>L’accès aux portails territoriaux publics et aux catalogues est libre. Les transactions commerciales, appels d’offres RFQ, financements participatifs et publications officielles requièrent un compte authentifié et le respect des lois en vigueur dans chaque pays couvert.</p>
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                <li>Les acheteurs et vendeurs demeurent responsables de l’exactitude de leurs fiches produits, prix, MOQ et preuves de livraison.</li>
                <li>Toute usurpation d’identité administrative ou fraude commerciale entraîne la suspension immédiate du compte.</li>
                <li>HorizonXpert se réserve le droit de faire évoluer les fonctionnalités pour garantir la sécurité et la disponibilité du service.</li>
              </ul>
            </div>
          )}

          {openTab === 'cookies' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h4 style={{ margin: 0, color: '#0f172a' }}>Politique de cookies, stockage local &amp; PWA</h4>
              <p style={{ margin: 0 }}>NENYO n’utilise aucun traceur publicitaire tiers intrusif. La plateforme s’appuie uniquement sur :</p>
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                <li>Le stockage technique de session pour maintenir votre connexion sécurisée.</li>
                <li>Le Service Worker PWA pour accélérer le chargement et assurer la continuité de lecture en réseau faible.</li>
                <li>Vos préférences d’affichage (thème clair/sombre, langue choisie, territoire actif).</li>
              </ul>
            </div>
          )}

          {openTab === 'kyc' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h4 style={{ margin: 0, color: '#0f172a' }}>Charte de modération, vérification KYC &amp; confiance</h4>
              <p style={{ margin: 0 }}>Le badge « Vérifié » distingue les coopératives, fournisseurs, institutions et porteurs de projets ayant validé des paliers de contrôle (téléphone, identité, justificatif d’activité ou validation territoriale).</p>
              <p style={{ margin: 0 }}>Les décisions d’approbation et de délégation territoriale sont journalisées dans le registre d’audit de gouvernance afin de garantir la transparence vis-à-vis des citoyens et de la diaspora.</p>
            </div>
          )}

          {openTab === 'legal' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h4 style={{ margin: 0, color: '#0f172a' }}>Mentions légales</h4>
              <p style={{ margin: 0 }}><strong>Éditeur &amp; Propriétaire exclusif :</strong> HorizonXpert — Infrastructure numérique territoriale panafricaine NENYO.</p>
              <p style={{ margin: 0 }}><strong>Propriété intellectuelle :</strong> La marque NENYO, son logo, son architecture logicielle, ses bases de données structurées et ses contenus originaux sont la propriété exclusive d’HorizonXpert. Toute reproduction non autorisée est interdite.</p>
              <p style={{ margin: 0 }}><strong>Dernière mise à jour :</strong> Décembre 2026 (version v35.4.0).</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
