import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Globe2,
  HeartHandshake,
  Layers,
  MapPin,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';
import { ModuleKey, WorkspaceMode } from '../types/nenyo';
import {
  COUNTRY_TERRITORIAL_SCHEMAS,
  MARKETPLACE_10_SPACES,
  TOS_12_DOMAINS,
} from '../data/v5TosData';

interface Props {
  onOpenTerritory: (module?: ModuleKey) => void;
  onOpenMarketplace: () => void;
  onOpenAdmin: () => void;
  onOpenGovHub: () => void;
  onOpenDomain: (workspace: WorkspaceMode, module: ModuleKey) => void;
  liveCollectedFcfa: number;
  liveOrdersCount: number;
  liveProofsCount: number;
  passportsCount: number;
}

export const LandingHomeView: React.FC<Props> = ({
  onOpenTerritory,
  onOpenMarketplace,
  onOpenAdmin,
  onOpenGovHub,
  onOpenDomain,
  liveCollectedFcfa,
  liveOrdersCount,
  liveProofsCount,
  passportsCount,
}) => {
  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {/* 1. HERO IMMERSIF — TERRITORIAL OPERATING SYSTEM (TOS) */}
      <section className="nenyo-hero">
        <img
          src="/images/danyi-hero-plateau.jpg"
          alt="Plateau verdoyant et cascades de la Préfecture de Danyi, Togo"
          className="nenyo-hero-bg"
        />
        <div className="nenyo-hero-overlay" />
        <div className="nenyo-hero-content">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <span
              className="badge"
              style={{
                background: 'rgba(255, 255, 255, 0.16)',
                color: '#FFFFFF',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                backdropFilter: 'blur(6px)',
              }}
            >
              <MapPin size={13} /> Espace Pilote : nenyo.africa/tg/danyi
            </span>
            <span
              className="badge"
              style={{
                background: 'rgba(0, 150, 110, 0.35)',
                color: '#D1FAE5',
                border: '1px solid rgba(110, 231, 183, 0.45)',
              }}
            >
              <ShieldCheck size={13} /> Territorial Operating System (TOS) · 12 Domaines
            </span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(2rem, 4.2vw, 3.2rem)',
              fontWeight: 800,
              lineHeight: 1.08,
              color: '#FFFFFF',
              marginBottom: 14,
            }}
          >
            Connecter les territoires.
            <br />
            Transformer les vies.
          </h1>

          <p
            style={{
              fontSize: '1.03rem',
              color: 'rgba(255, 255, 255, 0.92)',
              maxWidth: 600,
              marginBottom: 24,
              lineHeight: 1.6,
            }}
          >
            NENYO est un <strong>Système d&apos;Exploitation Territorial (TOS)</strong> fédéré,
            modulaire et inclusif. Démarre sur la Préfecture de Danyi (Togo) et s&apos;étend par
            simple configuration aux pays d&apos;Afrique de l&apos;Ouest et du continent.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button
              className="btn btn-primary"
              style={{ padding: '13px 22px', fontSize: '0.94rem' }}
              onClick={() => onOpenTerritory('dashboard')}
            >
              <Compass size={18} /> Explorer Danyi (Pilote)
            </button>
            <button
              className="btn btn-hero-glass"
              style={{ padding: '13px 19px', fontSize: '0.92rem' }}
              onClick={() => onOpenTerritory('infrastructure')}
            >
              <QrCode size={17} /> Passeports Infrastructures ({passportsCount})
            </button>
            <button
              className="btn btn-hero-glass"
              style={{ padding: '13px 19px', fontSize: '0.92rem' }}
              onClick={onOpenMarketplace}
            >
              <ShoppingBag size={17} /> 10 Marchés B2B / B2C
            </button>
          </div>
        </div>
      </section>

      {/* 2. BARRE DES 4 INDICATEURS CLÉS */}
      <section className="grid-4">
        <div className="card" style={{ textAlign: 'center', padding: '20px 16px' }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 13,
              background: 'rgba(91, 45, 142, 0.1)',
              color: '#5B2D8E',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8,
            }}
          >
            <Layers size={21} />
          </div>
          <div className="kpi-value">12 Domaines</div>
          <div style={{ fontWeight: 700, fontSize: '0.88rem', marginTop: 2 }}>
            Architecture TOS Modulaire
          </div>
          <div className="kpi-sub">P0 Pilote → P1 Économie → P2 IA/IoT</div>
        </div>

        <div className="card" style={{ textAlign: 'center', padding: '20px 16px' }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 13,
              background: 'rgba(0, 150, 110, 0.1)',
              color: '#00966E',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8,
            }}
          >
            <MapPin size={21} />
          </div>
          <div className="kpi-value" style={{ color: '#00966E' }}>
            2 · 6 · 49+
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.88rem', marginTop: 2 }}>
            Danyi 1 &amp; 2 · Cantons · Villages
          </div>
          <div className="kpi-sub">{passportsCount} passeports infrastructures QR</div>
        </div>

        <div className="card" style={{ textAlign: 'center', padding: '20px 16px' }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 13,
              background: 'rgba(255, 107, 53, 0.12)',
              color: '#FF6B35',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8,
            }}
          >
            <HeartHandshake size={21} />
          </div>
          <div className="kpi-value" style={{ color: '#FF6B35' }}>
            {(liveCollectedFcfa / 1_000_000).toFixed(1)} M FCFA
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.88rem', marginTop: 2 }}>
            Projets &amp; Preuves 3-Nœuds
          </div>
          <div className="kpi-sub">
            {liveProofsCount} preuves · {liveOrdersCount} cmd · Cycle 8 étapes
          </div>
        </div>

        <div className="card" style={{ textAlign: 'center', padding: '20px 16px' }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 13,
              background: 'rgba(29, 78, 216, 0.1)',
              color: '#1D4ED8',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8,
            }}
          >
            <Globe2 size={21} />
          </div>
          <div className="kpi-value" style={{ color: '#1D4ED8' }}>
            7 Pays Config
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.88rem', marginTop: 2 }}>
            Moteur Territorial Universel
          </div>
          <div className="kpi-sub">Togo · Mali · SN · CI · BJ · GH · NG</div>
        </div>
      </section>

      {/* 3. LES 12 DOMAINES FONCTIONNELS DU TOS NENYO */}
      <section className="card" style={{ padding: 22 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 16,
          }}
        >
          <div>
            <span className="badge badge-violet">Architecture Modulaire · 12 Domaines Cohérents</span>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: 6 }}>
              Un système d&apos;exploitation territorial activable par domaine
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--nenyo-muted)', marginTop: 2 }}>
              Cliquez sur n&apos;importe quel domaine pour ouvrir son module opérationnel.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className="badge badge-emerald">P0 : Socle &amp; Pilote Danyi</span>
            <span className="badge badge-orange">P1 : Économie &amp; Services</span>
            <span className="badge badge-violet">P2 : IA / IoT / Avancé</span>
          </div>
        </div>

        <div className="grid-3">
          {TOS_12_DOMAINS.map((d) => (
            <div
              key={d.code}
              className="card card-interactive"
              onClick={() => onOpenDomain(d.workspace, d.targetModule)}
              style={{
                padding: 16,
                borderTop: `3px solid ${d.accent}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: '0.73rem', fontWeight: 800, color: d.accent, letterSpacing: '0.04em' }}>
                    {d.num}. {d.code}
                  </span>
                  <span
                    className={`badge ${
                      d.priority === 'P0'
                        ? 'badge-emerald'
                        : d.priority === 'P1'
                        ? 'badge-orange'
                        : 'badge-violet'
                    }`}
                  >
                    {d.priority}
                  </span>
                </div>
                <h3 style={{ fontSize: '0.98rem', fontWeight: 800, marginTop: 6 }}>{d.title}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--nenyo-muted)', marginTop: 4, lineHeight: 1.5 }}>
                  {d.summary}
                </p>
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: d.accent, display: 'flex', alignItems: 'center', gap: 5 }}>
                Ouvrir le domaine <ArrowRight size={14} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. HIÉRARCHIE TERRITORIALE DYNAMIQUE MULTI-PAYS (CONFIGURABLE, NON CODÉE EN DUR) */}
      <section className="card" style={{ padding: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <span className="badge badge-emerald">Fondation Panafricaine · Zero Hardcoding</span>
            <h2 style={{ fontSize: '1.32rem', fontWeight: 800, marginTop: 6 }}>
              Moteur Territorial Dynamique : ajouter un pays par configuration
            </h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--nenyo-muted)', marginTop: 2 }}>
              Chaque pays conserve sa propre organisation administrative officielle tout en partageant le
              réseau fédéré NENYO et un compte utilisateur unique multi-affiliations.
            </p>
          </div>
          <button className="btn btn-violet" onClick={() => onOpenTerritory('replicator')}>
            Ouvrir le Réplicateur Pays <ArrowRight size={15} />
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--nenyo-border)', textAlign: 'left' }}>
                <th style={{ padding: '10px 8px' }}>Pays</th>
                <th style={{ padding: '10px 8px' }}>Niveaux Administratifs Configurés</th>
                <th style={{ padding: '10px 8px' }}>Espace Territoire</th>
                <th style={{ padding: '10px 8px' }}>Statut</th>
              </tr>
            </thead>
            <tbody>
              {COUNTRY_TERRITORIAL_SCHEMAS.map((c) => (
                <tr key={c.iso2} style={{ borderBottom: '1px solid var(--nenyo-border)' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 800 }}>
                    {c.flag} {c.country}
                  </td>
                  <td style={{ padding: '10px 8px', color: 'var(--nenyo-text-secondary)' }}>
                    {c.levels.join(' → ')}
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <code className="mono">{c.pilotSlug}</code>
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <span
                      className={`badge ${
                        c.status === 'PILOTE ACTIF'
                          ? 'badge-emerald'
                          : c.status === 'CONFIGURÉ'
                          ? 'badge-violet'
                          : 'badge-orange'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. MOTEUR TRANSACTIONNEL COMMUN : 10 ESPACES SPÉCIALISÉS */}
      <section className="card" style={{ padding: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <span className="badge badge-orange">Domaine 03 · NENYO ECONOMY</span>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: 6 }}>
              Un moteur transactionnel commun, 10 espaces spécialisés
            </h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--nenyo-muted)', marginTop: 2 }}>
              Chaque espace applique sa propre logique métier (panier Escrow, candidature CV, devis,
              calendrier caution, RFQ B2B ou orientation partenaire financier agréé).
            </p>
          </div>
          <button className="btn btn-primary" onClick={onOpenMarketplace}>
            Ouvrir la Marketplace B2B/B2C <ArrowRight size={15} />
          </button>
        </div>

        <div className="grid-4" style={{ gap: 12 }}>
          {MARKETPLACE_10_SPACES.map((sp) => (
            <div
              key={sp.id}
              onClick={onOpenMarketplace}
              className="card-interactive"
              style={{
                padding: 13,
                borderRadius: 13,
                background: 'var(--nenyo-surface-soft)',
                border: '1px solid var(--nenyo-border)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: '0.86rem' }}>{sp.name}</strong>
                <span className="badge badge-violet">{sp.count}</span>
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-muted)', marginTop: 5 }}>
                {sp.logic}
              </div>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#00966E', marginTop: 6 }}>
                Workflow : {sp.workflowType}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. APERÇU PROOF-OF-IMPACT & PRÉFECTURE DE DANYI */}
      <section className="card card-highlight" style={{ padding: 22 }}>
        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div style={{ borderRadius: 18, overflow: 'hidden', border: '1px solid var(--nenyo-border)' }}>
            <img
              src="/images/epp-danyi-wetrope.jpg"
              alt="Construction de l'école primaire EPP Danyi-Wétropé"
              style={{ width: '100%', height: 265, objectFit: 'cover', display: 'block' }}
            />
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="badge badge-emerald">
                <CheckCircle2 size={13} /> Proof-of-Impact SHA-256 + Contrôle Humain 3-Nœuds
              </span>
              <span className="badge badge-violet">Canton Danyi-Elavagnon · Commune Danyi 2</span>
            </div>

            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, lineHeight: 1.2 }}>
              Construction d&apos;une école primaire à Danyi-Wétropé
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--nenyo-text-secondary)' }}>
              Suivi complet sur les <strong>8 étapes du cycle de vie NENYO PROJECT</strong> :
              financement via partenaires de paiement agréés, empreintes SHA-256 des reçus
              (Quincaillerie Wétropé, feuilles d&apos;émargement), GPS{' '}
              <code>6.6421° N, 0.7423° E</code> et validation indépendante par 3 nœuds.
            </p>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '0.92rem' }}>
                <span>7 500 000 FCFA collectés sur 10 000 000 FCFA</span>
                <span style={{ color: '#00966E' }}>75 %</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: '75%' }} />
              </div>
              <div style={{ display: 'flex', gap: 14, fontSize: '0.81rem', color: 'var(--nenyo-muted)', flexWrap: 'wrap' }}>
                <span>
                  <Users size={13} style={{ verticalAlign: 'middle' }} /> 150 donateurs
                </span>
                <span>•</span>
                <span>
                  <Sparkles size={13} style={{ verticalAlign: 'middle' }} /> Passeport QR :{' '}
                  <code>NENYO-INF-TG-DNY-002</code>
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
              <button
                className="btn btn-primary"
                onClick={() => onOpenTerritory('crowdfunding')}
              >
                Vérifier les preuves &amp; Cycle 8 étapes <ArrowRight size={16} />
              </button>
              <button className="btn btn-ghost" onClick={onOpenAdmin}>
                Gouvernance Fédérée
              </button>
              <button className="btn btn-ghost" onClick={onOpenGovHub}>
                Hub Gov X-Road
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
