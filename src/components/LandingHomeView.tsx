import React from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Globe2,
  HeartHandshake,
  Landmark,
  LineChart,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trees,
  Users,
} from 'lucide-react';
import { ModuleKey } from '../types/nenyo';

interface Props {
  onOpenTerritory: (module?: ModuleKey) => void;
  onOpenMarketplace: () => void;
  onOpenAdmin: () => void;
  onOpenGovHub: () => void;
  liveCollectedFcfa: number;
  liveOrdersCount: number;
  liveProofsCount: number;
}

export const LandingHomeView: React.FC<Props> = ({
  onOpenTerritory,
  onOpenMarketplace,
  onOpenAdmin,
  onOpenGovHub,
  liveCollectedFcfa,
  liveOrdersCount,
  liveProofsCount,
}) => {
  const pillars: Array<{
    title: string;
    desc: string;
    cta: string;
    color: string;
    bg: string;
    icon: React.ReactNode;
    action: () => void;
  }> = [
    {
      title: 'Vitrine Territoriale',
      desc: 'Chaque Préfecture, Commune, Canton et Village dispose de sa vitrine souveraine hiérarchisée (ltree) — pilote actif sur la Préfecture de Danyi.',
      cta: 'Explorer Danyi',
      color: '#5B2D8E',
      bg: 'rgba(91, 45, 142, 0.1)',
      icon: <Landmark size={22} />,
      action: () => onOpenTerritory('dashboard'),
    },
    {
      title: 'Crowdfunding Transparent',
      desc: 'Financez écoles, forages et infrastructures avec Escrow à partie double et preuves géolocalisées co-signées par 3 nœuds (NENYO · UL · Préfecture).',
      cta: 'Voir les preuves',
      color: '#00966E',
      bg: 'rgba(0, 150, 110, 0.11)',
      icon: <HeartHandshake size={22} />,
      action: () => onOpenTerritory('crowdfunding'),
    },
    {
      title: 'Marketplace B2B / B2C',
      desc: 'Plateforme commerciale internationale : MOQ 3 paliers, Trade Assurance Escrow, appels d’offres RFQ, Seller Center KYB & logistique Danyi–Export.',
      cta: 'Accéder au marché',
      color: '#FF6B35',
      bg: 'rgba(255, 107, 53, 0.12)',
      icon: <ShoppingBag size={22} />,
      action: onOpenMarketplace,
    },
    {
      title: 'Généalogie & Trust Score',
      desc: 'Reliez la diaspora aux familles et cantons d’origine. Le Trust Score généalogique réduit le taux de microcrédit solidaire jusqu’à 1 %.',
      cta: 'Mon arbre & score',
      color: '#7C4A2D',
      bg: 'rgba(124, 74, 45, 0.11)',
      icon: <Trees size={22} />,
      action: () => onOpenTerritory('identity'),
    },
    {
      title: 'Observatoire Territorial IA',
      desc: 'Indicateurs ODD agrégés de bas en haut, Yield Oracle agricole (café, cacao, avocat, gingembre) et tableaux de bord Préfet, Ministre & Bailleurs.',
      cta: 'Ouvrir l’observatoire',
      color: '#1D4ED8',
      bg: 'rgba(29, 78, 216, 0.1)',
      icon: <LineChart size={22} />,
      action: () => onOpenTerritory('observatory_ai'),
    },
    {
      title: 'E-Gouvernement & Hub X-Road',
      desc: 'Actes civils, signalements SIG, budget participatif et connecteurs officiels vers 12 écosystèmes publics (Togo, UEMOA, PAPSS, ZLECAf).',
      cta: 'Connecteurs X-Road',
      color: '#B45309',
      bg: 'rgba(180, 83, 9, 0.11)',
      icon: <Building2 size={22} />,
      action: onOpenGovHub,
    },
  ];

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {/* 1. HERO IMMERSIF AUTHENTIQUE */}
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
              <MapPin size={13} /> Pilote Actif : Préfecture de Danyi · Région des Plateaux, Togo
            </span>
            <span
              className="badge"
              style={{
                background: 'rgba(0, 150, 110, 0.35)',
                color: '#D1FAE5',
                border: '1px solid rgba(110, 231, 183, 0.45)',
              }}
            >
              <ShieldCheck size={13} /> Proof-of-Impact SHA-256 · CNPD
            </span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(2rem, 4.2vw, 3.25rem)',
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
              fontSize: '1.05rem',
              color: 'rgba(255, 255, 255, 0.9)',
              maxWidth: 560,
              marginBottom: 24,
              lineHeight: 1.6,
            }}
          >
            NENYO est l&apos;infrastructure numérique territoriale souveraine qui fédère citoyens,
            diaspora, coopératives, mairies et institutions publiques — du village de Danyi
            jusqu&apos;à l&apos;échelle continentale africaine.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button
              className="btn btn-primary"
              style={{ padding: '13px 22px', fontSize: '0.95rem' }}
              onClick={() => onOpenTerritory('dashboard')}
            >
              <Compass size={18} /> Découvrir la Préfecture de Danyi
            </button>
            <button
              className="btn btn-hero-glass"
              style={{ padding: '13px 20px', fontSize: '0.95rem' }}
              onClick={onOpenMarketplace}
            >
              <ShoppingBag size={18} /> Marketplace B2B / Export
            </button>
            <button
              className="btn btn-hero-glass"
              style={{ padding: '13px 18px', fontSize: '0.92rem' }}
              onClick={onOpenAdmin}
            >
              <ShieldCheck size={17} /> Espaces Administration
            </button>
          </div>
        </div>
      </section>

      {/* 2. BARRE DES 4 INDICATEURS D'IMPACT */}
      <section className="grid-4">
        <div className="card" style={{ textAlign: 'center', padding: '22px 18px' }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              background: 'rgba(91, 45, 142, 0.1)',
              color: '#5B2D8E',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10,
            }}
          >
            <HeartHandshake size={22} />
          </div>
          <div className="kpi-value">
            {(liveCollectedFcfa / 1_000_000).toFixed(1)} M FCFA
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginTop: 2 }}>
            Fonds fléchés & tracés
          </div>
          <div className="kpi-sub">Escrow partie double · VAN 320 M FCFA</div>
        </div>

        <div className="card" style={{ textAlign: 'center', padding: '22px 18px' }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              background: 'rgba(0, 150, 110, 0.1)',
              color: '#00966E',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10,
            }}
          >
            <MapPin size={22} />
          </div>
          <div className="kpi-value" style={{ color: '#00966E' }}>
            2 · 6 · 49+
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginTop: 2 }}>
            Communes · Cantons · Villages
          </div>
          <div className="kpi-sub">Danyi-Apéyémé & Danyi-Elavagnon</div>
        </div>

        <div className="card" style={{ textAlign: 'center', padding: '22px 18px' }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              background: 'rgba(255, 107, 53, 0.12)',
              color: '#FF6B35',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10,
            }}
          >
            <Sparkles size={22} />
          </div>
          <div className="kpi-value" style={{ color: '#FF6B35' }}>
            10.8× SROI
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginTop: 2 }}>
            Impact social & TRI 38,5 %
          </div>
          <div className="kpi-sub">
            {liveProofsCount} preuves vérifiées · {liveOrdersCount} cmd B2B
          </div>
        </div>

        <div className="card" style={{ textAlign: 'center', padding: '22px 18px' }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              background: 'rgba(29, 78, 216, 0.1)',
              color: '#1D4ED8',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10,
            }}
          >
            <Globe2 size={22} />
          </div>
          <div className="kpi-value" style={{ color: '#1D4ED8' }}>
            12 Portails
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginTop: 2 }}>
            Interopérabilité X-Road
          </div>
          <div className="kpi-sub">Togo · UEMOA · Mali · PAPSS · ZLECAf</div>
        </div>
      </section>

      {/* 3. VITRINE TERRITOIRE PILOTE : PRÉFECTURE DE DANYI */}
      <section className="card" style={{ padding: 22 }}>
        <div className="nenyo-territory-banner" style={{ marginBottom: 18 }}>
          <img
            src="/images/region-plateaux.jpg"
            alt="Cascades et reliefs de la Région des Plateaux — Préfecture de Danyi"
            className="nenyo-hero-bg"
          />
          <div className="nenyo-territory-banner-overlay" />
          <div style={{ position: 'relative', zIndex: 2 }}>
            <span
              className="badge"
              style={{
                background: 'rgba(255, 255, 255, 0.92)',
                color: '#0D0D2B',
                marginBottom: 10,
              }}
            >
              <MapPin size={13} color="#5B2D8E" /> Région des Plateaux · Togo
            </span>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', fontWeight: 800, color: '#FFFFFF' }}>
              Préfecture de Danyi
            </h2>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 18,
                marginTop: 8,
                fontSize: '0.86rem',
                color: 'rgba(255, 255, 255, 0.9)',
              }}
            >
              <span>
                <strong>Chef-lieu :</strong> Danyi-Apéyémé
              </span>
              <span>
                <strong>Communes :</strong> Danyi 1 (Apéyémé) &amp; Danyi 2 (Elavagnon)
              </span>
              <span>
                <strong>Cantons :</strong> Atigba · Yikpa · Kakpa · Elavagnon · Ahlon · Kpéto-Evita
              </span>
            </div>
          </div>

          <div
            style={{
              position: 'relative',
              zIndex: 2,
              background: 'rgba(13, 13, 43, 0.65)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: 14,
              padding: '10px 14px',
              textAlign: 'right',
            }}
          >
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#FFFFFF' }}>24°C</div>
            <div style={{ fontSize: '0.76rem', color: '#E2E8F0' }}>
              Plateau d&apos;altitude (~800 m) · Climat frais
            </div>
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div>
            <div
              style={{
                fontSize: '0.78rem',
                fontWeight: 800,
                color: '#5B2D8E',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: 6,
              }}
            >
              Architecture Territoriale Progressive (Danyi → Plateaux → Togo → Mali → Afrique)
            </div>
            <p style={{ fontSize: '0.94rem', color: 'var(--nenyo-text-secondary)', marginBottom: 14 }}>
              Perché sur un plateau verdoyant réputé pour son café arabica/robusta, son cacao, ses
              avocats, son gingembre et le monastère de Dzogbégan, Danyi est le territoire pilote
              complet de NENYO. Chaque entité (commune, canton, village) dispose de son chemin{' '}
              <code>ltree</code> souverain prêt à être répliqué sur les 39 préfectures du Togo,
              les 19 régions du Mali et l&apos;ensemble du continent.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                className="btn btn-violet"
                onClick={() => onOpenTerritory('dashboard')}
              >
                Ouvrir la fiche complète &amp; Arbre ltree <ArrowRight size={16} />
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => onOpenTerritory('replicator')}
              >
                Voir le Réplicateur Continental
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--nenyo-border)' }}>
              <img
                src="/images/region-plateaux.jpg"
                alt="Cascades du plateau de Danyi"
                style={{ width: '100%', height: 105, objectFit: 'cover', display: 'block' }}
              />
              <div style={{ padding: '7px 9px', fontSize: '0.76rem', fontWeight: 700 }}>
                Cascades &amp; Reliefs
              </div>
            </div>
            <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--nenyo-border)' }}>
              <img
                src="/images/danyi-village.jpg"
                alt="Village de Danyi"
                style={{ width: '100%', height: 105, objectFit: 'cover', display: 'block' }}
              />
              <div style={{ padding: '7px 9px', fontSize: '0.76rem', fontWeight: 700 }}>
                49+ Villages &amp; Cantons
              </div>
            </div>
            <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--nenyo-border)' }}>
              <img
                src="/images/danyi-marche.jpg"
                alt="Marché local de Danyi"
                style={{ width: '100%', height: 105, objectFit: 'cover', display: 'block' }}
              />
              <div style={{ padding: '7px 9px', fontSize: '0.76rem', fontWeight: 700 }}>
                Coopératives &amp; Marchés
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. LES 6 PILIERS DE L'ÉCOSYSTÈME NENYO */}
      <section>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 14,
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>
              Un écosystème complet — pas un simple site vitrine
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--nenyo-muted)' }}>
              Chaque module est opérationnel, connecté à l&apos;ossature territoriale et prêt pour
              la base PostgreSQL souveraine.
            </p>
          </div>
        </div>

        <div className="grid-3">
          {pillars.map((p) => (
            <div
              key={p.title}
              className="card card-interactive"
              onClick={p.action}
              style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}
            >
              <div>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 13,
                    background: p.bg,
                    color: p.color,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 12,
                  }}
                >
                  {p.icon}
                </div>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 6, color: p.color }}>
                  {p.title}
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--nenyo-muted)', lineHeight: 1.55 }}>
                  {p.desc}
                </p>
              </div>
              <div>
                <button
                  className="btn"
                  style={{
                    background: p.color,
                    color: '#FFFFFF',
                    width: '100%',
                    padding: '9px 14px',
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    p.action();
                  }}
                >
                  {p.cta} <ArrowRight size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. APERÇU PROOF-OF-IMPACT EN VEDETTE : EPP DANYI-WÉTROPÉ */}
      <section className="card card-highlight" style={{ padding: 24 }}>
        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div style={{ borderRadius: 18, overflow: 'hidden', border: '1px solid var(--nenyo-border)' }}>
            <img
              src="/images/epp-danyi-wetrope.jpg"
              alt="Construction de l'école primaire EPP Danyi-Wétropé"
              style={{ width: '100%', height: 270, objectFit: 'cover', display: 'block' }}
            />
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="badge badge-emerald">
                <CheckCircle2 size={13} /> Preuves vérifiées SHA-256
              </span>
              <span className="badge badge-violet">Canton Danyi-Elavagnon · Danyi 2</span>
            </div>

            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, lineHeight: 1.2 }}>
              Construction d&apos;une école primaire à Danyi-Wétropé
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--nenyo-text-secondary)' }}>
              Chaque franc collecté est verrouillé en Escrow et débloqué uniquement après
              vérification cryptographique des reçus (Quincaillerie Wétropé, feuilles
              d&apos;émargement des ouvriers, coordonnées GPS <code>6.6421° N, 0.7423° E</code>) et
              co-signature 3 nœuds (NENYO · Université de Lomé · Préfecture de Danyi).
            </p>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '0.92rem' }}>
                <span>7 500 000 FCFA collectés sur 10 000 000 FCFA</span>
                <span style={{ color: '#00966E' }}>75 %</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: '75%' }} />
              </div>
              <div style={{ display: 'flex', gap: 16, fontSize: '0.82rem', color: 'var(--nenyo-muted)' }}>
                <span>
                  <Users size={13} style={{ verticalAlign: 'middle' }} /> 150 donateurs (diaspora &amp; local)
                </span>
                <span>•</span>
                <span>3 preuves terrain ancrées</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
              <button
                className="btn btn-primary"
                onClick={() => onOpenTerritory('crowdfunding')}
              >
                Vérifier les preuves &amp; Contribuer <ArrowRight size={16} />
              </button>
              <button className="btn btn-ghost" onClick={onOpenAdmin}>
                Console Comité Escrow 3-Nœuds
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
