import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Bot,
  Lightbulb,
  TrendingUp,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronRight,
  Compass,
  ShieldCheck,
  FolderKanban,
  FileText,
  GraduationCap,
  HeartPulse,
  Globe,
  Mic,
  Quote,
  Landmark,
  Layers,
  MapPin,
  Palette,
  Plus,
  QrCode,
  Radio,
  Share2,
  ShieldAlert,
  ShoppingBag,
  Sliders,
  Sprout,
  TreePine,
  Wrench,
} from 'lucide-react';
import {
  getAncestors,
  getDirectChildren,
  getResolvedPortalConfig,
  INFRASTRUCTURE_ASSETS,
  matchesTerritoryScope,
  PUBLIC_SERVICES_CATALOG,
} from '../../data/nenyoCanonicalData';
import { enqueueOperation } from '../../services/offlineSyncEngine';
import { prepareFieldEvidenceFile } from '../../services/supabaseClient';
import {
  AdministrativeUnit,
  AuthSession,
  CitizenReportRecord,
  EconomyListing,
  ProjectRecord,
  TerritorialEventRecord,
  TerritorialFeatureFlags,
  TerritorialMediaRecord,
  TerritorialPortalConfig,
  TerritorialAlertRecord,
  TerritorialNeedRecord,
  TerritorialResourceRecord,
} from '../../types/nenyo';
import { NenyoInvestAndNeedsPanel } from './NenyoInvestAndNeedsPanel';
import { QrPassportSvg } from './QrPassportSvg';
import { TerritorialBackOfficePanel } from './TerritorialBackOfficePanel';
import { StatusBadge } from './StatusBadge';
import { TerritorialShowcaseCMS } from './TerritorialShowcaseCMS';

interface TerritoryExplorerViewProps {
  units: AdministrativeUnit[];
  activeUnit: AdministrativeUnit;
  onSelectUnit: (unitId: string) => void;
  onOpenTerritoryPicker?: () => void;
  onBackToHome?: () => void;
  onUpdatePortalConfig: (unitId: string, patch: TerritorialPortalConfig) => void;
  onAddSubdivision: (unit: AdministrativeUnit) => void;
  projects: ProjectRecord[];
  listings: EconomyListing[];
  events: TerritorialEventRecord[];
  mediaItems: TerritorialMediaRecord[];
  resources: TerritorialResourceRecord[];
  needs: TerritorialNeedRecord[];
  alerts: TerritorialAlertRecord[];
  onAddNeed: (need: TerritorialNeedRecord) => void;
  onAddEvent: (event: TerritorialEventRecord) => void;
  onAddMedia: (media: TerritorialMediaRecord) => void;
  onRsvpEvent: (eventId: string) => void;
  initialSubTab?: string;
  liteMode: boolean;
  session: AuthSession;
  reports: CitizenReportRecord[];
  onReportCreated: (report: CitizenReportRecord) => void;
  onOpenProjectSection: () => void;
  onOpenEconomySection: () => void;
  onOpenFamilySection: () => void;
}

const FLAG_LABELS: Array<{ key: keyof TerritorialFeatureFlags; label: string }> = [
  { key: 'crowdfunding', label: 'Projets & Crowdfunding' },
  { key: 'marketplace', label: 'Économie & Marchés' },
  { key: 'infrastructures', label: 'Infrastructures & QR' },
  { key: 'publicServices', label: 'Services publics' },
  { key: 'events', label: 'Événements' },
  { key: 'media', label: 'Médias & WebRadio' },
  { key: 'resources', label: 'Ressources territoriales' },
  { key: 'family', label: 'Familles & Généalogie' },
  { key: 'community', label: 'Communauté & Diaspora' },
];

const ACCENT_PRESETS = ['#5B21B6', '#0F766E', '#EA580C', '#1D4ED8', '#B45309', '#047857', '#BE123C'];

export const TerritoryExplorerView: React.FC<TerritoryExplorerViewProps> = ({
  units,
  activeUnit,
  onSelectUnit,
  onOpenTerritoryPicker,
  onBackToHome,
  onUpdatePortalConfig,
  onAddSubdivision,
  projects,
  listings,
  events,
  mediaItems,
  resources,
  needs,
  alerts,
  onAddNeed,
  onAddEvent,
  onAddMedia,
  onRsvpEvent,
  initialSubTab,
  liteMode,
  session,
  reports,
  onReportCreated,
  onOpenProjectSection,
  onOpenEconomySection,
  onOpenFamilySection,
}) => {
  const [subTab, setSubTab] = useState<string>(initialSubTab || 'overview');
  const [quickUnitQuery, setQuickUnitQuery] = useState('');
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [addVillageOpen, setAddVillageOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Personnalisation vitrine locale
  const resolved = useMemo(() => getResolvedPortalConfig(units, activeUnit.id), [units, activeUnit.id]);
  const [draftAccent, setDraftAccent] = useState(resolved.accentColor);
  const [draftMotto, setDraftMotto] = useState(resolved.motto);
  const [draftHistory, setDraftHistory] = useState(resolved.history);

  // Ajout localité / village
  const [newLocName, setNewLocName] = useState('');
  const [newLocLevel, setNewLocLevel] = useState('Village');
  const [newLocSummary, setNewLocSummary] = useState('');

  // Signalement citoyen avancé
  const [reportCategory, setReportCategory] = useState('Point d’eau / Forage');
  const [reportLocality, setReportLocality] = useState(activeUnit.name);
  const [reportDescription, setReportDescription] = useState('');
  const [reportAssetQr, setReportAssetQr] = useState('');
  const [reportUrgent, setReportUrgent] = useState(false);
  const [reportAnonymous, setReportAnonymous] = useState(false);
  const [reportGps, setReportGps] = useState('');
  const [gpsStatus, setGpsStatus] = useState('');
  const [reportPhotoDataUrl, setReportPhotoDataUrl] = useState('');
  const [reportSha256, setReportSha256] = useState('');
  const [reportPhotoInfo, setReportPhotoInfo] = useState('');
  const [reportFeedback, setReportFeedback] = useState<string | null>(null);
  const [qrModalAssetId, setQrModalAssetId] = useState<string | null>(null);

  // Création événement / média rapide
  const [newEvtTitle, setNewEvtTitle] = useState('');
  const [newEvtDate, setNewEvtDate] = useState('');
  const [newMediaTitle, setNewMediaTitle] = useState('');
  const [newMediaSummary, setNewMediaSummary] = useState('');

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (initialSubTab) setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    setDraftAccent(resolved.accentColor);
    setDraftMotto(resolved.motto);
    setDraftHistory(resolved.history);
    setReportLocality(activeUnit.name);
  }, [activeUnit.id, resolved.accentColor, resolved.motto, resolved.history, activeUnit.name]);

  const ancestors = useMemo(() => getAncestors(units, activeUnit.id), [units, activeUnit.id]);
  const directChildren = useMemo(() => getDirectChildren(units, activeUnit.id), [units, activeUnit.id]);
  const [portalViewMode, setPortalViewMode] = useState<'showcase' | 'advanced'>('showcase');
  const parentUnit = useMemo(
    () => (ancestors.length > 0 ? ancestors[ancestors.length - 1] : null),
    [ancestors]
  );
  const quickSearchMatches = useMemo(() => {
    const q = quickUnitQuery.trim().toLowerCase();
    if (!q) return [];
    return units
      .filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.levelLabel.toLowerCase().includes(q) ||
          u.slug.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [units, quickUnitQuery]);

  // Agrégation dynamique multi-territoriale (zéro duplication !)
  const scopedProjects = useMemo(
    () => projects.filter((p) => matchesTerritoryScope(units, activeUnit.id, p.unitId, p.relatedUnitIds)),
    [units, activeUnit.id, projects]
  );
  const scopedListings = useMemo(
    () => listings.filter((l) => matchesTerritoryScope(units, activeUnit.id, l.unitId, l.relatedUnitIds)),
    [units, activeUnit.id, listings]
  );
  const scopedNeeds = useMemo(
    () => needs.filter((n) => matchesTerritoryScope(units, activeUnit.id, n.unitId, n.relatedUnitIds)),
    [units, activeUnit.id, needs]
  );
  const scopedAlerts = useMemo(
    () =>
      alerts.filter(
        (a) =>
          matchesTerritoryScope(units, activeUnit.id, a.unitId) ||
          ancestors.some((anc) => anc.id === a.unitId)
      ),
    [units, activeUnit.id, alerts, ancestors]
  );
  const scopedAssets = useMemo(
    () => INFRASTRUCTURE_ASSETS.filter((a) => matchesTerritoryScope(units, activeUnit.id, a.unitId, a.relatedUnitIds)),
    [units, activeUnit.id]
  );
  const scopedServices = useMemo(
    () => PUBLIC_SERVICES_CATALOG.filter((s) => matchesTerritoryScope(units, activeUnit.id, s.unitId, s.relatedUnitIds)),
    [units, activeUnit.id]
  );
  const scopedEvents = useMemo(
    () => events.filter((ev) => matchesTerritoryScope(units, activeUnit.id, ev.unitId, ev.relatedUnitIds)),
    [units, activeUnit.id, events]
  );
  const scopedMedia = useMemo(
    () => mediaItems.filter((m) => matchesTerritoryScope(units, activeUnit.id, m.unitId, m.relatedUnitIds)),
    [units, activeUnit.id, mediaItems]
  );
  const scopedResources = useMemo(
    () => resources.filter((r) => matchesTerritoryScope(units, activeUnit.id, r.unitId, r.relatedUnitIds)),
    [units, activeUnit.id, resources]
  );
  const scopedReports = useMemo(
    () => reports.filter((r) => matchesTerritoryScope(units, activeUnit.id, r.unitId)),
    [units, activeUnit.id, reports]
  );

  // Carte Leaflet dynamique sur le territoire actif + ses subdivisions & infrastructures
  useEffect(() => {
    if (subTab !== 'overview' || liteMode || !mapContainerRef.current) return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
    const map = L.map(mapContainerRef.current, { scrollWheelZoom: false }).setView(
      [activeUnit.lat, activeUnit.lng],
      activeUnit.levelCode === 'village' ? 14 : activeUnit.levelCode === 'canton' ? 13 : 11
    );
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    L.circleMarker([activeUnit.lat, activeUnit.lng], {
      radius: 9,
      color: resolved.accentColor,
      fillColor: resolved.accentColor,
      fillOpacity: 0.85,
    })
      .addTo(map)
      .bindPopup(`<strong>${activeUnit.name}</strong><br/>${activeUnit.levelLabel}`);

    directChildren.forEach((child) => {
      L.circleMarker([child.lat, child.lng], {
        radius: 6,
        color: '#EA580C',
        fillColor: '#FB923C',
        fillOpacity: 0.85,
      })
        .addTo(map)
        .bindPopup(`<strong>${child.name}</strong><br/>${child.levelLabel}`);
    });

    scopedAssets.forEach((a) => {
      L.circleMarker([a.lat, a.lng], {
        radius: 5,
        color: a.condition === 'operational' ? '#15803D' : '#D97706',
        fillColor: a.condition === 'operational' ? '#22C55E' : '#F59E0B',
        fillOpacity: 0.9,
      })
        .addTo(map)
        .bindPopup(`<strong>${a.name}</strong><br/>QR : ${a.qrCode}`);
    });

    mapInstanceRef.current = map;
    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [subTab, liteMode, activeUnit, directChildren, scopedAssets, resolved.accentColor]);

  const portalShareUrl = `${window.location.origin}/site/${activeUnit.slug}`;

  const handleCopyPortalUrl = () => {
    navigator.clipboard?.writeText(portalShareUrl).catch(() => {});
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleSavePortalCustomization = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePortalConfig(activeUnit.id, {
      accentColor: draftAccent,
      motto: draftMotto.trim(),
      history: draftHistory.trim(),
    });
    setCustomizerOpen(false);
  };

  const handleToggleFlag = (key: keyof TerritorialFeatureFlags) => {
    onUpdatePortalConfig(activeUnit.id, {
      featureFlags: {
        ...activeUnit.portalConfig?.featureFlags,
        [key]: !resolved.featureFlags[key],
      },
    });
  };

  const handleCreateSubdivision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocName.trim()) return;
    const slugPart = newLocName
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-');
    const newUnit: AdministrativeUnit = {
      id: `${activeUnit.countryIso2.toLowerCase()}-${slugPart}-${Date.now().toString(36).slice(-3)}`,
      countryIso2: activeUnit.countryIso2,
      parentId: activeUnit.id,
      levelCode: newLocLevel.toLowerCase().includes('canton') ? 'canton' : 'village',
      levelLabel: newLocLevel,
      name: newLocName.trim(),
      slug: `${activeUnit.slug}/${slugPart}`,
      lat: activeUnit.lat + (Math.random() - 0.5) * 0.02,
      lng: activeUnit.lng + (Math.random() - 0.5) * 0.02,
      summary: newLocSummary.trim() || `Espace numérique territorial rattaché à ${activeUnit.name}.`,
      portalConfig: {
        accentColor: resolved.accentColor,
        motto: `${newLocName.trim()} — Portail communautaire NENYO`,
        emblemLabel: newLocName.trim().slice(0, 10).toUpperCase(),
      },
      provenance: {
        status: 'declared',
        source: `Créé par ${session.fullName} (en attente de validation territoriale)`,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    };
    onAddSubdivision(newUnit);
    setNewLocName('');
    setNewLocSummary('');
    setAddVillageOpen(false);
    onSelectUnit(newUnit.id);
  };

  const handleCaptureGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Géolocalisation non supportée par ce navigateur.');
      return;
    }
    setGpsStatus('Acquisition GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(5)}° N, ${pos.coords.longitude.toFixed(5)}° E (±${Math.round(
          pos.coords.accuracy
        )}m)`;
        setReportGps(coords);
        setGpsStatus('Position GPS vérifiée.');
      },
      () => setGpsStatus('Impossible d’obtenir le GPS (autorisation refusée).'),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleEvidencePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReportPhotoInfo('Compression 2G/3G & calcul SHA-256...');
    const res = await prepareFieldEvidenceFile(file);
    setReportPhotoDataUrl(res.dataUrl);
    setReportSha256(res.sha256Hex);
    setReportPhotoInfo(`Compressée (${res.sizeKb} Ko) · SHA-256 : ${res.sha256Hex.slice(0, 14)}…`);
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDescription.trim()) return;
    const trackingCode = `SIG-${Date.now().toString(36).toUpperCase()}`;
    const queued = await enqueueOperation('civic_reports', 'INSERT', {
      unit_id: activeUnit.id,
      locality: reportLocality.trim(),
      category: reportCategory,
      is_urgent: reportUrgent,
      is_anonymous: reportAnonymous,
      tracking_code: trackingCode,
      description: reportDescription.trim(),
      asset_qr_code: reportAssetQr || null,
      gps_coords: reportGps || null,
      sha256_hash: reportSha256 || null,
    });
    const rec: CitizenReportRecord = {
      id: queued.id,
      idempotencyKey: queued.idempotencyKey,
      unitId: activeUnit.id,
      locality: reportLocality.trim() || activeUnit.name,
      category: reportCategory,
      isUrgent: reportUrgent,
      isAnonymous: reportAnonymous,
      trackingCode,
      description: reportDescription.trim(),
      assetQrCode: reportAssetQr || undefined,
      gpsCoords: reportGps || undefined,
      photoDataUrl: reportPhotoDataUrl || undefined,
      sha256Hash: reportSha256 || undefined,
      createdAt: new Date().toISOString().slice(0, 10),
      syncStatus: 'queued',
      provenanceStatus: 'pending_verification',
    };
    onReportCreated(rec);
    setReportDescription('');
    setReportAssetQr('');
    setReportGps('');
    setReportPhotoDataUrl('');
    setReportSha256('');
    setReportPhotoInfo('');
    setReportFeedback(`Signalement ${trackingCode} enregistré (file hors-ligne sécurisée, statut : En attente de vérification).`);
  };

  const qrAsset = qrModalAssetId ? INFRASTRUCTURE_ASSETS.find((a) => a.id === qrModalAssetId) : null;

  const levelEditorial = useMemo(() => {
    const code = activeUnit.levelCode;
    if (code === 'prefecture') {
      return {
        authorityRole: 'Mot de l’Autorité Préfectorale',
        authorityBadge: 'Portail Officiel Préfectoral',
        authorityQuote:
          `Bienvenue sur le portail numérique officiel de la ${activeUnit.name}. Cet espace fédère nos communes, cantons et villages autour de la transparence des projets, de l’attractivité économique et du lien permanent avec notre diaspora.`,
        primaryCta: { label: 'Proposer un Projet Préfectoral', action: 'projects' as const },
        secondaryCta: { label: 'Demander un Document / Service', action: 'services' as const },
      };
    }
    if (code === 'commune') {
      return {
        authorityRole: 'Mot de la Mairie & du Conseil Municipal',
        authorityBadge: 'Portail Officiel Communal',
        authorityQuote:
          `La ${activeUnit.name} met le numérique au service de chaque citoyen : suivi public des chantiers, démarches de proximité, valorisation de nos cantons et accueil des investisseurs locaux et internationaux.`,
        primaryCta: { label: 'Proposer un Projet Communal', action: 'projects' as const },
        secondaryCta: { label: 'Services Mairie & État Civil', action: 'services' as const },
      };
    }
    if (code === 'canton') {
      return {
        authorityRole: 'Mot de la Chefferie Cantonale',
        authorityBadge: 'Portail Cantonal & Traditionnel',
        authorityQuote:
          `Au cœur du ${activeUnit.name}, nos villages unissent traditions, agriculture et solidarité. Chaque initiative publiée ici est traçable et ouverte à la mobilisation de nos ressortissants partout dans le monde.`,
        primaryCta: { label: 'Soutenir les Projets du Canton', action: 'projects' as const },
        secondaryCta: { label: 'Coopératives & Produits Locaux', action: 'economy' as const },
      };
    }
    if (code === 'village') {
      return {
        authorityRole: 'Mot du Chef de Village & du CVD',
        authorityBadge: 'Vitrine Officielle de Localité',
        authorityQuote:
          `Unis pour le développement de ${activeUnit.name} : suivez nos cagnottes transparentes avec preuves terrain, découvrez nos producteurs locaux et restez reliés à vos familles et à notre communauté.`,
        primaryCta: { label: 'Contribuer aux Projets du Village', action: 'projects' as const },
        secondaryCta: { label: 'Marketplace du Village (B2C/B2B)', action: 'economy' as const },
      };
    }
    return {
      authorityRole: `Vision & Gouvernance — ${activeUnit.name}`,
      authorityBadge: `Portail Territorial · ${activeUnit.levelLabel}`,
      authorityQuote:
        `${activeUnit.name} fédère ses territoires rattachés au sein de l’infrastructure souveraine NENYO : données vérifiées, opportunités d’investissement, marchés B2B et transparence des projets.`,
      primaryCta: { label: 'Dossier Investisseur & Projets', action: 'invest' as const },
      secondaryCta: { label: 'Marchés & Économie (8 Marketplaces)', action: 'economy' as const },
    };
  }, [activeUnit]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* BARRE DE RETOUR + SÉLECTEUR RAPIDE 4 NIVEAUX + FIL D'ARIANE */}
      <div className="v6-card" style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="v6-row-between">
          <button
            type="button"
            className="v6-btn v6-btn-ghost"
            style={{ padding: '6px 11px', fontSize: '0.8rem' }}
            onClick={() => {
              if (ancestors.length > 1) {
                onSelectUnit(ancestors[ancestors.length - 2].id);
              } else if (onBackToHome) {
                onBackToHome();
              } else {
                window.history.back();
              }
            }}
          >
            <ArrowLeft size={14} />
            {ancestors.length > 1 ? `Retour : ${ancestors[ancestors.length - 2].name}` : 'Retour Accueil'}
          </button>
          {onOpenTerritoryPicker && (
            <button
              type="button"
              className="v6-btn v6-btn-primary"
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={onOpenTerritoryPicker}
            >
              <Layers size={14} /> Arbre continental (8 niveaux)
            </button>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: '0.82rem' }}>
          <span className="v6-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Globe size={13} /> Afrique · {activeUnit.countryIso2}
          </span>
          {ancestors.map((node, idx) => (
            <React.Fragment key={node.id}>
              <ChevronRight size={13} className="v6-muted" />
              <button
                type="button"
                className="v6-link-btn"
                style={{
                  fontWeight: idx === ancestors.length - 1 ? 700 : 500,
                  color: idx === ancestors.length - 1 ? resolved.accentColor : undefined,
                }}
                onClick={() => onSelectUnit(node.id)}
              >
                {node.name}
              </button>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* SÉLECTEUR DE MODE DU PORTAIL AUTONOME */}
      <div className="v13-portal-mode-bar">
        <button
          type="button"
          className={`v13-mode-btn ${portalViewMode === 'showcase' ? 'active' : ''}`}
          onClick={() => setPortalViewMode('showcase')}
        >
          Vitrine officielle & Administration
        </button>
        <button
          type="button"
          className={`v13-mode-btn ${portalViewMode === 'advanced' ? 'active' : ''}`}
          onClick={() => setPortalViewMode('advanced')}
        >
          Outils terrain (Carte, Guichets & Projets)
        </button>
      </div>

      {portalViewMode === 'showcase' && (
        <TerritorialShowcaseCMS
          unit={activeUnit}
          childrenCount={directChildren.length}
          directChildren={directChildren}
          onSelectUnit={onSelectUnit}
        />
      )}

      {portalViewMode === 'advanced' && (
        <>

      {/* BANNIÈRE VITRINE INSTITUTIONNELLE PANORAMIQUE V8.0 */}
      <section className="v8-portal-banner" style={{ background: `linear-gradient(135deg, ${resolved.accentColor} 0%, #0D0D2B 100%)` }}>
        {!liteMode && (
          <img
            src={resolved.bannerUrl || '/images/danyi-hero-plateau.jpg'}
            alt={`Vitrine officielle — ${activeUnit.name}`}
            className="v8-portal-banner-img"
          />
        )}
        <div className="v8-portal-banner-scrim" />
        <div className="v8-portal-banner-content">
          <div className="v6-row-between" style={{ alignItems: 'flex-start', gap: 12 }}>
            <div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
                <span
                  style={{
                    background: '#FFFFFF',
                    color: '#0D0D2B',
                    padding: '4px 11px',
                    borderRadius: 999,
                    fontSize: '0.74rem',
                    fontWeight: 800,
                  }}
                >
                  <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
                  {ancestors.length > 1 ? ancestors[ancestors.length - 2].name : activeUnit.levelLabel}
                </span>
                <span
                  style={{
                    background: 'rgba(255,255,255,0.18)',
                    backdropFilter: 'blur(6px)',
                    padding: '4px 10px',
                    borderRadius: 999,
                    fontSize: '0.73rem',
                    fontWeight: 700,
                  }}
                >
                  {activeUnit.levelLabel}{activeUnit.isTraditional ? ' · Traditionnel' : ''} · #/site/{activeUnit.slug}
                </span>
              </div>
              <h1 style={{ fontSize: 'clamp(1.55rem, 3.8vw, 2.2rem)', fontWeight: 800, margin: '2px 0 6px', color: '#FFFFFF' }}>
                {activeUnit.name}
              </h1>
              <p style={{ fontSize: '0.92rem', color: 'rgba(255,255,255,0.92)', maxWidth: 680 }}>
                {resolved.motto}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="v6-btn"
                style={{ background: '#FF6B35', color: '#FFFFFF', border: 'none', boxShadow: '0 4px 14px rgba(255,107,53,0.4)' }}
                onClick={() => setSubTab('invest')}
              >
                <TrendingUp size={14} /> Investir ici
              </button>
              <button
                type="button"
                className="v6-btn"
                style={{ background: 'rgba(255,255,255,0.18)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.38)' }}
                onClick={handleCopyPortalUrl}
              >
                <Share2 size={14} /> {copiedUrl ? 'Lien copié !' : 'Partager'}
              </button>
              <button
                type="button"
                className="v6-btn"
                style={{ background: '#FFFFFF', color: '#0D0D2B', border: 'none' }}
                onClick={() => setCustomizerOpen((v) => !v)}
              >
                <Sliders size={14} /> Personnaliser
              </button>
            </div>
          </div>

          <div className="v8-banner-meta-strip">
            {activeUnit.chefLieu && (
              <span className="v8-banner-meta-item">
                <Landmark size={14} /> Chef-lieu : <strong>{activeUnit.chefLieu}</strong>
              </span>
            )}
            {activeUnit.areaKm2 && (
              <span className="v8-banner-meta-item">
                <Compass size={14} /> Superficie : <strong>{activeUnit.areaKm2.toLocaleString('fr-FR')} km²</strong>
              </span>
            )}
            <span className="v8-banner-meta-item">
              <Layers size={14} /> Subdivisions : <strong>{directChildren.length}</strong>
            </span>
            <span className="v8-banner-meta-item">
              <FolderKanban size={14} /> Projets actifs : <strong>{scopedProjects.length}</strong>
            </span>
          </div>
        </div>
      </section>

      {/* BANDEAU NENYO ALERTS EN DIRECT */}
      {scopedAlerts.length > 0 && (
        <div
          className="v6-info-banner"
          style={{
            borderColor: 'rgba(234, 88, 12, 0.35)',
            background: 'rgba(234, 88, 12, 0.08)',
          }}
        >
          <Bell size={16} style={{ color: '#EA580C', flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: '0.82rem' }}>
            <strong style={{ color: '#C2410C' }}>NENYO Alerts · {scopedAlerts[0].title} :</strong>{' '}
            {scopedAlerts[0].message}{' '}
            <span className="v6-muted">({scopedAlerts[0].source} · {scopedAlerts[0].publishedAt})</span>
          </div>
        </div>
      )}

      {/* BLOC GOUVERNANCE, FILIÈRES STRATÉGIQUES & ATOUTS INVESTISSEURS */}
      {(activeUnit.governanceBody || (activeUnit.keySectors && activeUnit.keySectors.length > 0)) && subTab === 'overview' && (
        <div className="v6-card" style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: `3px solid ${resolved.accentColor}` }}>
          <div className="v6-row-between">
            <div>
              <div className="v6-kicker">IDENTITÉ INSTITUTIONNELLE & POTENTIEL ÉCONOMIQUE</div>
              <strong style={{ fontSize: '0.94rem' }}>{activeUnit.governanceBody || `${activeUnit.levelLabel} · ${activeUnit.name}`}</strong>
            </div>
            <button type="button" className="v6-btn v6-btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => setSubTab('invest')}>
              <TrendingUp size={13} /> Ouvrir NENYO INVEST
            </button>
          </div>
          {activeUnit.keySectors && activeUnit.keySectors.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {activeUnit.keySectors.map((sec) => (
                <span key={sec} className="v6-badge v6-badge-info">{sec}</span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* STUDIO DE PERSONNALISATION GRAPHIQUE & FEATURE FLAGS PAR TERRITOIRE */}
      {customizerOpen && (
        <div className="v6-card" style={{ border: `2px solid ${resolved.accentColor}` }}>
          <div className="v6-row-between" style={{ marginBottom: 10 }}>
            <h3 className="v6-h3" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Palette size={16} /> Studio de vitrine & Feature Flags — {activeUnit.name}
            </h3>
            <span className="v6-badge v6-badge-info">Héritage parent → enfant actif</span>
          </div>
          <form onSubmit={handleSavePortalCustomization} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label className="v6-label">Couleur d’identité du portail</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                {ACCENT_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setDraftAccent(hex)}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: hex,
                      border: draftAccent === hex ? '3px solid #0F172A' : '2px solid #fff',
                      cursor: 'pointer',
                    }}
                    aria-label={hex}
                  />
                ))}
                <input
                  type="color"
                  value={draftAccent}
                  onChange={(e) => setDraftAccent(e.target.value)}
                  style={{ width: 34, height: 28, border: 'none', background: 'transparent' }}
                />
              </div>
            </div>
            <div>
              <label className="v6-label">Devise / Slogan de la vitrine</label>
              <input className="v6-input" value={draftMotto} onChange={(e) => setDraftMotto(e.target.value)} />
            </div>
            <div>
              <label className="v6-label">Histoire & identité locale</label>
              <textarea
                className="v6-input"
                rows={2}
                value={draftHistory}
                onChange={(e) => setDraftHistory(e.target.value)}
              />
            </div>
            <div>
              <label className="v6-label">Modules activés sur le portail de {activeUnit.name} (Feature Flags)</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {FLAG_LABELS.map((f) => {
                  const enabled = resolved.featureFlags[f.key];
                  return (
                    <button
                      key={f.key}
                      type="button"
                      className={`v6-pill-btn ${enabled ? 'active' : ''}`}
                      onClick={() => handleToggleFlag(f.key)}
                    >
                      {enabled ? '✓ ' : '✕ '}
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="v6-btn v6-btn-primary">
                Appliquer à cette vitrine
              </button>
              <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setCustomizerOpen(false)}>
                Fermer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ACCÈS RAPIDE V9.0 : 55 VILLAGES & 2 VILLES DE DANYI + 13 COMMUNES DAGL */}
      <div className="v9-quick-finder">
        <div className="v9-quick-finder-row">
          <input
            type="search"
            value={quickUnitQuery}
            onChange={(e) => setQuickUnitQuery(e.target.value)}
            placeholder="Rechercher un des 55 villages ou 2 villes de Danyi, un canton, ou une des 13 communes du DAGL..."
            aria-label="Recherche rapide de territoire"
          />
          <button type="button" className="v6-btn secondary" onClick={() => onSelectUnit('tg-danyi')}>
            Préfecture de Danyi
          </button>
          <button type="button" className="v6-btn secondary" onClick={() => onSelectUnit('tg-danyi-ville-apeyeme')}>
            Ville d’Apéyémé
          </button>
          <button type="button" className="v6-btn secondary" onClick={() => onSelectUnit('tg-dagl')}>
            DAGL (13 communes)
          </button>
        </div>
        {quickSearchMatches.length > 0 && (
          <div className="v9-quick-results">
            {quickSearchMatches.map((u) => (
              <button
                key={u.id}
                type="button"
                className="v9-unit-chip"
                onClick={() => {
                  onSelectUnit(u.id);
                  setQuickUnitQuery('');
                }}
              >
                <strong>{u.name}</strong>
                <span>{u.levelLabel}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* BARRE D'ONGLETS INSTITUTIONNELLE DU PORTAIL TERRITORIAL */}
      <div className="v8-portal-nav" role="tablist" aria-label="Sections de la vitrine territoriale">
        <button
          type="button"
          className={`v8-portal-tab ${subTab === 'overview' ? 'active' : ''}`}
          onClick={() => setSubTab('overview')}
        >
          <Compass size={14} /> Vitrine & Carte
        </button>
        <button
          type="button"
          className={`v8-portal-tab ${subTab === 'backoffice' ? 'active' : ''}`}
          onClick={() => setSubTab('backoffice')}
        >
          <ShieldCheck size={14} /> Back-Office Délégué (22 Modules)
        </button>
        <button
          type="button"
          className={`v8-portal-tab ${subTab === 'invest' ? 'active' : ''}`}
          onClick={() => setSubTab('invest')}
        >
          <TrendingUp size={14} /> Investir ({scopedProjects.length})
        </button>
        <button
          type="button"
          className={`v8-portal-tab ${subTab === 'needs' ? 'active' : ''}`}
          onClick={() => setSubTab('needs')}
        >
          <Lightbulb size={14} /> Besoins ({scopedNeeds.length})
        </button>
        <button
          type="button"
          className={`v8-portal-tab ${subTab === 'copilot' ? 'active' : ''}`}
          onClick={() => setSubTab('copilot')}
        >
          <Bot size={14} /> Copilote IA
        </button>
        <button
          type="button"
          className={`v8-portal-tab ${subTab === 'subdivisions' ? 'active' : ''}`}
          onClick={() => setSubTab('subdivisions')}
        >
          <Layers size={14} /> Subdivisions ({directChildren.length})
        </button>
        {resolved.featureFlags.crowdfunding && (
          <button
            type="button"
            className={`v8-portal-tab ${subTab === 'projects' ? 'active' : ''}`}
            onClick={() => setSubTab('projects')}
          >
            <FolderKanban size={14} /> Projets & Crowdfunding ({scopedProjects.length})
          </button>
        )}
        {resolved.featureFlags.marketplace && (
          <button
            type="button"
            className={`v8-portal-tab ${subTab === 'economy' ? 'active' : ''}`}
            onClick={() => setSubTab('economy')}
          >
            <ShoppingBag size={14} /> Économie ({scopedListings.length})
          </button>
        )}
        {resolved.featureFlags.infrastructures && (
          <button
            type="button"
            className={`v8-portal-tab ${subTab === 'infrastructures' ? 'active' : ''}`}
            onClick={() => setSubTab('infrastructures')}
          >
            <Wrench size={14} /> Infrastructures & QR ({scopedAssets.length})
          </button>
        )}
        {resolved.featureFlags.publicServices && (
          <button
            type="button"
            className={`v8-portal-tab ${subTab === 'services' ? 'active' : ''}`}
            onClick={() => setSubTab('services')}
          >
            <Landmark size={14} /> Services publics ({scopedServices.length})
          </button>
        )}
        {(resolved.featureFlags.media || resolved.featureFlags.events || resolved.featureFlags.resources) && (
          <button
            type="button"
            className={`v8-portal-tab ${subTab === 'transversal' ? 'active' : ''}`}
            onClick={() => setSubTab('transversal')}
          >
            <Radio size={14} /> Médias, Événements & Ressources
          </button>
        )}
        <button
          type="button"
          className={`v8-portal-tab ${subTab === 'report' ? 'active' : ''}`}
          onClick={() => setSubTab('report')}
        >
          <ShieldAlert size={14} /> Signaler ({scopedReports.length})
        </button>
      </div>

      {(subTab === 'invest' || subTab === 'needs' || subTab === 'copilot') && (
        <NenyoInvestAndNeedsPanel
          mode={subTab}
          activeUnit={activeUnit}
          units={units}
          directChildren={directChildren}
          scopedProjects={scopedProjects}
          scopedListings={scopedListings}
          scopedNeeds={scopedNeeds}
          scopedAlerts={scopedAlerts}
          scopedResources={scopedResources}
          session={session}
          onAddNeed={onAddNeed}
          onOpenProjectSection={onOpenProjectSection}
          onSelectUnit={onSelectUnit}
        />
      )}

      {/* ONGLET 1 : VITRINE PRESTIGE DU SOUS-SITE (V8.3) */}
      {subTab === 'backoffice' && (
        <TerritorialBackOfficePanel
          unit={activeUnit}
          parentUnit={parentUnit}
          childUnits={directChildren}
          scopedProjects={scopedProjects}
          scopedAlerts={scopedAlerts}
          scopedMedia={scopedMedia}
          onSelectUnit={onSelectUnit}
        />
      )}

      {/* ARCHITECTURE PORTAIL TERRITORIAL AUTONOME — 8 ESPACES OPÉRATIONNELS + GESTION */}
      {subTab === 'overview' && (
        <section className="v91-portal-blueprint">
          <div className="v91-blueprint-head">
            <div>
              <span className="v91-kicker">PORTAIL AUTONOME FÉDÉRÉ · {activeUnit.levelLabel.toUpperCase()}</span>
              <h3>PORTAIL DE {activeUnit.name.toUpperCase()}</h3>
              <p>
                {ancestors.map((a) => a.name).join(' · ') || 'Réseau NENYO'} · Territoire · Services · Économie · Projets · Communautés · Données
              </p>
            </div>
            <button type="button" className="v91-admin-pill" onClick={() => setSubTab('backoffice')}>
              ⚙️ Espace de gestion du territoire (Back-Office)
            </button>
          </div>
          <div className="v91-8grid">
            <button type="button" className="v91-tile" onClick={() => setSubTab('backoffice')}>
              <strong>🏛️ Institutionnel</strong>
              <span>Organisation, élus, autorités, compétences</span>
            </button>
            <button type="button" className="v91-tile" onClick={() => setSubTab('subdivisions')}>
              <strong>🗺️ Territoire</strong>
              <span>Cartographie, géographie, {directChildren.length} localité(s)</span>
            </button>
            <button type="button" className="v91-tile" onClick={() => setSubTab('services')}>
              <strong>🏢 Services</strong>
              <span>Demandes, démarches, réclamations ({scopedServices.length})</span>
            </button>
            <button type="button" className="v91-tile" onClick={() => setSubTab('economy')}>
              <strong>💼 Économie</strong>
              <span>Entreprises, 12 marketplaces, emploi ({scopedListings.length})</span>
            </button>
            <button type="button" className="v91-tile" onClick={() => setSubTab('projects')}>
              <strong>🤝 Développement</strong>
              <span>Projets, partenaires, financements ({scopedProjects.length})</span>
            </button>
            <button type="button" className="v91-tile" onClick={() => setSubTab('transversal')}>
              <strong>👥 Population</strong>
              <span>Communautés, associations, familles & généalogie</span>
            </button>
            <button type="button" className="v91-tile" onClick={() => setSubTab('transversal')}>
              <strong>📰 Information</strong>
              <span>Actualités, médias, WebRadio, événements ({scopedMedia.length + scopedEvents.length})</span>
            </button>
            <button type="button" className="v91-tile" onClick={() => setSubTab('invest')}>
              <strong>📊 Observatoire</strong>
              <span>Statistiques, indicateurs, rapports & opportunités</span>
            </button>
          </div>
        </section>
      )}

      {subTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* 1. BARRE D'ACTIONS CITOYENNES & INSTITUTIONNELLES ADAPTÉE AU NIVEAU */}
          <div className="v83-action-hero-row">
            <button
              type="button"
              className="v83-big-cta v83-big-cta-orange"
              onClick={() =>
                levelEditorial.primaryCta.action === 'projects'
                  ? onOpenProjectSection()
                  : setSubTab(levelEditorial.primaryCta.action)
              }
            >
              <FolderKanban size={20} />
              <div>
                <div className="v83-big-cta-title">{levelEditorial.primaryCta.label}</div>
                <div className="v83-big-cta-sub">Suivi transparent · Preuves SHA-256</div>
              </div>
              <ChevronRight size={18} style={{ marginLeft: 'auto' }} />
            </button>
            <button
              type="button"
              className="v83-big-cta v83-big-cta-purple"
              onClick={() =>
                levelEditorial.secondaryCta.action === 'economy'
                  ? onOpenEconomySection()
                  : setSubTab(levelEditorial.secondaryCta.action)
              }
            >
              {levelEditorial.secondaryCta.action === 'services' ? <FileText size={20} /> : <ShoppingBag size={20} />}
              <div>
                <div className="v83-big-cta-title">{levelEditorial.secondaryCta.label}</div>
                <div className="v83-big-cta-sub">
                  {levelEditorial.secondaryCta.action === 'services'
                    ? 'État civil, rendez-vous & démarches'
                    : 'Produits locaux, gros B2B & export'}
                </div>
              </div>
              <ChevronRight size={18} style={{ marginLeft: 'auto' }} />
            </button>
          </div>

          {/* 2. ANNUAIRE RAPIDE 4 ICÔNES PRESTIGE */}
          <div className="v83-directory-strip">
            <button type="button" className="v83-dir-tile" onClick={() => setSubTab('infrastructures')}>
              <span className="v83-dir-icon" style={{ background: 'rgba(91,45,142,0.12)', color: '#5B2D8E' }}>
                <GraduationCap size={20} />
              </span>
              <strong>Écoles & Savoir</strong>
              <span>Équipements & projets</span>
            </button>
            <button type="button" className="v83-dir-tile" onClick={() => setSubTab('services')}>
              <span className="v83-dir-icon" style={{ background: 'rgba(220,38,38,0.12)', color: '#DC2626' }}>
                <HeartPulse size={20} />
              </span>
              <strong>Santé & Soins</strong>
              <span>USP, dispensaires & urgences</span>
            </button>
            <button type="button" className="v83-dir-tile" onClick={() => setSubTab('services')}>
              <span className="v83-dir-icon" style={{ background: 'rgba(2,132,199,0.12)', color: '#0284C7' }}>
                <Landmark size={20} />
              </span>
              <strong>Mairie & Services</strong>
              <span>Démarches & annuaire</span>
            </button>
            <button type="button" className="v83-dir-tile" onClick={() => onOpenEconomySection()}>
              <span className="v83-dir-icon" style={{ background: 'rgba(0,150,110,0.12)', color: '#00966E' }}>
                <ShoppingBag size={20} />
              </span>
              <strong>Coopératives & Marché</strong>
              <span>8 Marketplaces · B2B</span>
            </button>
          </div>

          {/* 3. MOT DE L'AUTORITÉ LOCALE + QR CODE OFFICIEL DE LA VITRINE */}
          <div className="v83-authority-grid">
            <div className="v6-card v83-authority-card" style={{ borderLeft: `5px solid ${resolved.accentColor}` }}>
              <div className="v6-row-between" style={{ marginBottom: 8 }}>
                <span className="v6-kicker" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Quote size={14} /> {levelEditorial.authorityRole}
                </span>
                <span className="v6-badge v6-badge-info">{levelEditorial.authorityBadge}</span>
              </div>
              <p className="v83-authority-quote">« {levelEditorial.authorityQuote} »</p>
              <div className="v6-row-between" style={{ marginTop: 10, flexWrap: 'wrap', gap: 8 }}>
                <span className="v6-muted" style={{ fontSize: '0.78rem' }}>
                  Espace officiel personnalisable par l’administrateur territorial de {activeUnit.name}
                </span>
                <button
                  type="button"
                  className="v6-link-btn"
                  style={{ fontSize: '0.78rem' }}
                  onClick={() => setCustomizerOpen(true)}
                >
                  <Sliders size={12} /> Éditer cette vitrine
                </button>
              </div>
            </div>

            <div className="v6-card v83-qr-showcase">
              <QrPassportSvg code={`https://nenyo.africa/site/${activeUnit.slug}`} size={92} />
              <div style={{ flex: 1 }}>
                <div className="v6-kicker" style={{ margin: 0 }}>PASSEPORT QR OFFICIEL</div>
                <strong style={{ fontSize: '0.9rem', display: 'block', margin: '2px 0' }}>{activeUnit.name}</strong>
                <p className="v6-muted" style={{ fontSize: '0.76rem', lineHeight: 1.45 }}>
                  Imprimable sur panneaux de village, courriers officiels et affiches diaspora pour accéder directement à ce portail.
                </p>
                <button
                  type="button"
                  className="v6-link-btn"
                  style={{ fontSize: '0.76rem', marginTop: 4 }}
                  onClick={handleCopyPortalUrl}
                >
                  <Share2 size={12} /> {copiedUrl ? 'Lien copié !' : `Copier #/site/${activeUnit.slug}`}
                </button>
              </div>
            </div>
          </div>

          {/* 4. CAGNOTTES & PROJETS EN COURS SUR CE TERRITOIRE */}
          {scopedProjects.length > 0 && (
            <div className="v6-card">
              <div className="v6-row-between" style={{ marginBottom: 12 }}>
                <div>
                  <div className="v6-kicker" style={{ margin: 0 }}>DÉVELOPPEMENT & TRANSPARENCE</div>
                  <h3 className="v6-h3">Projets & Cagnottes en cours — {activeUnit.name}</h3>
                </div>
                <button type="button" className="v6-link-btn" onClick={onOpenProjectSection}>
                  Voir tous les projets ({scopedProjects.length}) →
                </button>
              </div>
              <div className="v6-grid-2">
                {scopedProjects.slice(0, 2).map((prj) => (
                  <div key={prj.id} className="v83-magazine-card">
                    {!liteMode && (
                      <div className="v83-magazine-img-wrap">
                        <img
                          src={prj.imageUrl || '/images/chantier-danyi-wetrope.jpg'}
                          alt={prj.title}
                          loading="lazy"
                        />
                        <span className="v83-magazine-tag">{prj.sector}</span>
                      </div>
                    )}
                    <div className="v83-magazine-body">
                      <div className="v6-row-between" style={{ gap: 6 }}>
                        <StatusBadge status={prj.provenance.status} />
                        <span className="v6-muted" style={{ fontSize: '0.75rem' }}>{prj.locality}</span>
                      </div>
                      <strong style={{ fontSize: '0.96rem', lineHeight: 1.35 }}>{prj.title}</strong>
                      <p className="v6-muted" style={{ fontSize: '0.8rem', lineHeight: 1.45 }}>{prj.summary}</p>
                      <div className="v6-row-between" style={{ fontSize: '0.78rem', marginTop: 4 }}>
                        <span>Objectif : <strong>{prj.targetAmount.toLocaleString('fr-FR')} {prj.currency}</strong></span>
                        <span>{prj.proofs.length} preuve(s) SHA-256</span>
                      </div>
                      <button
                        type="button"
                        className="v6-btn"
                        style={{ background: '#FF6B35', color: '#FFFFFF', border: 'none', marginTop: 6 }}
                        onClick={onOpenProjectSection}
                      >
                        Contribuer & Voir les preuves
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. MARKETPLACE DU TERRITOIRE + WEBRADIO / ACTUALITÉS */}
          <div className="v8-portal-split">
            <div className="v6-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="v6-row-between">
                <div>
                  <div className="v6-kicker" style={{ margin: 0 }}>ÉCONOMIE LOCALE & EXPORT B2B</div>
                  <h3 className="v6-h3">Marketplace de {activeUnit.name}</h3>
                </div>
                <button type="button" className="v6-link-btn" onClick={onOpenEconomySection}>
                  Tout voir ({scopedListings.length}) →
                </button>
              </div>
              {scopedListings.length === 0 ? (
                <p className="v6-muted" style={{ fontSize: '0.84rem' }}>
                  Aucune offre encore publiée sur ce territoire. Publiez le premier produit ou service local.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {scopedListings.slice(0, 3).map((item) => (
                    <div key={item.id} className="v83-mini-market-row">
                      {!liteMode && (
                        <img
                          src={item.imageUrl || '/images/danyi-marche.jpg'}
                          alt={item.title}
                          className="v83-mini-thumb"
                          loading="lazy"
                        />
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{ fontSize: '0.86rem', display: 'block' }}>{item.title}</strong>
                        <span className="v6-muted" style={{ fontSize: '0.76rem' }}>
                          {item.providerName} · <strong>{item.priceLabel}</strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        className="v6-btn v6-btn-primary"
                        style={{ padding: '6px 10px', fontSize: '0.76rem' }}
                        onClick={onOpenEconomySection}
                      >
                        Ouvrir
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="v6-card v83-webradio-card">
              <div className="v6-row-between">
                <div>
                  <div className="v6-kicker" style={{ margin: 0, color: '#FDE68A' }}>RADIOREPORTER & VOIX LOCALE</div>
                  <h3 className="v6-h3" style={{ color: '#FFFFFF' }}>WebRadio & Actualités — {activeUnit.name}</h3>
                </div>
                <span className="v83-live-pill">
                  <Mic size={12} /> Antenne locale
                </span>
              </div>
              <p style={{ fontSize: '0.83rem', color: 'rgba(255,255,255,0.88)', lineHeight: 1.5, margin: '6px 0 10px' }}>
                {scopedMedia[0]
                  ? `${scopedMedia[0].title} — ${scopedMedia[0].summary}`
                  : `Suivez les bulletins communautaires, reportages terrain des ambassadeurs et l’agenda des événements de ${activeUnit.name}.`}
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 'auto' }}>
                <button
                  type="button"
                  className="v6-btn"
                  style={{ background: '#FFFFFF', color: '#0D0D2B', border: 'none' }}
                  onClick={() => setSubTab('transversal')}
                >
                  <Radio size={14} /> Écouter & Lire ({scopedMedia.length + scopedEvents.length})
                </button>
                <button
                  type="button"
                  className="v6-btn"
                  style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.35)' }}
                  onClick={() => setSubTab('report')}
                >
                  <Camera size={14} /> Envoyer un reportage
                </button>
              </div>
            </div>
          </div>

          {/* 6. EXPLORER LES PORTAILS RATTACHÉS EN CARTES PHOTO PRESTIGE */}
          {directChildren.length > 0 && (
            <div className="v6-card">
              <div className="v6-row-between" style={{ marginBottom: 12 }}>
                <div>
                  <div className="v6-kicker" style={{ margin: 0 }}>ARBORESCENCE TERRITORIALE SOUVERAINE</div>
                  <h3 className="v6-h3">
                    Sous-sites officiels rattachés à {activeUnit.name} ({directChildren.length})
                  </h3>
                </div>
                <button type="button" className="v6-link-btn" onClick={() => setAddVillageOpen((v) => !v)}>
                  <Plus size={14} /> Ajouter une localité
                </button>
              </div>
              <div className="v83-subsites-grid">
                {directChildren.map((child, idx) => {
                  const childCfg = getResolvedPortalConfig(units, child.id);
                  const childProjCount = projects.filter((p) =>
                    matchesTerritoryScope(units, child.id, p.unitId, p.relatedUnitIds)
                  ).length;
                  const childListCount = listings.filter((l) =>
                    matchesTerritoryScope(units, child.id, l.unitId, l.relatedUnitIds)
                  ).length;
                  const fallbackImgs = [
                    '/images/danyi-hero-plateau.jpg',
                    '/images/danyi-village.jpg',
                    '/images/danyi-marche.jpg',
                    '/images/region-plateaux.jpg',
                  ];
                  const thumb = childCfg.bannerUrl || fallbackImgs[idx % fallbackImgs.length];
                  return (
                    <button
                      key={child.id}
                      type="button"
                      className="v83-subsite-card"
                      onClick={() => onSelectUnit(child.id)}
                    >
                      {!liteMode && (
                        <div className="v83-subsite-cover">
                          <img src={thumb} alt={child.name} loading="lazy" />
                          <span
                            className="v83-subsite-level"
                            style={{ background: childCfg.accentColor }}
                          >
                            {child.levelLabel}
                          </span>
                        </div>
                      )}
                      <div className="v83-subsite-body">
                        <div className="v6-row-between">
                          <strong style={{ fontSize: '0.94rem' }}>{child.name}</strong>
                          <ChevronRight size={15} className="v6-muted" />
                        </div>
                        <p className="v6-muted" style={{ fontSize: '0.78rem', lineHeight: 1.4 }}>
                          {childCfg.motto}
                        </p>
                        <div className="v83-subsite-stats">
                          <span>{childProjCount} projet(s)</span>
                          <span>·</span>
                          <span>{childListCount} offre(s)</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {addVillageOpen && (
            <form className="v6-card" onSubmit={handleCreateSubdivision}>
              <h3 className="v6-h3" style={{ marginBottom: 8 }}>
                Créer un nouveau portail rattaché à {activeUnit.name}
              </h3>
              <div className="v6-grid-2">
                <div>
                  <label className="v6-label">Nom du village / canton / quartier *</label>
                  <input
                    className="v6-input"
                    value={newLocName}
                    onChange={(e) => setNewLocName(e.target.value)}
                    placeholder="Ex. Danyi-N’Digbé ou Quartier Marché"
                    required
                  />
                </div>
                <div>
                  <label className="v6-label">Type de subdivision</label>
                  <select className="v6-input" value={newLocLevel} onChange={(e) => setNewLocLevel(e.target.value)}>
                    <option value="Village">Village</option>
                    <option value="Ville">Ville</option>
                    <option value="Canton">Canton</option>
                    <option value="Quartier">Quartier / Hameau</option>
                  </select>
                </div>
              </div>
              <label className="v6-label" style={{ marginTop: 8 }}>
                Présentation rapide
              </label>
              <input
                className="v6-input"
                value={newLocSummary}
                onChange={(e) => setNewLocSummary(e.target.value)}
                placeholder="Activités locales, histoire, besoins prioritaires..."
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <button type="submit" className="v6-btn v6-btn-primary">
                  Créer et ouvrir la vitrine
                </button>
                <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setAddVillageOpen(false)}>
                  Annuler
                </button>
              </div>
            </form>
          )}

          {/* 7. À PROPOS, GALERIE PHOTO, CHIFFRES CLÉS & CARTE INTERACTIVE */}
          <div className="v8-portal-split">
            <div className="v6-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="v6-row-between">
                <span className="v6-kicker" style={{ margin: 0 }}>IDENTITÉ, HISTOIRE & GALERIE</span>
                <StatusBadge status={activeUnit.provenance.status} title={activeUnit.provenance.source} />
              </div>
              <p style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>{activeUnit.summary}</p>
              {resolved.history && (
                <p className="v6-muted" style={{ fontSize: '0.83rem', lineHeight: 1.55 }}>{resolved.history}</p>
              )}
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <strong>Langues parlées :</strong> {resolved.languagesSpoken.join(', ')}
              </div>
              {!liteMode && (
                <div className="v8-gallery-grid">
                  {[
                    { src: resolved.bannerUrl || '/images/danyi-hero-plateau.jpg', caption: activeUnit.name },
                    { src: '/images/danyi-village.jpg', caption: 'Villages & patrimoine' },
                    { src: '/images/danyi-marche.jpg', caption: 'Vie économique locale' },
                  ].map((img) => (
                    <div key={img.caption} className="v8-gallery-item">
                      <img src={img.src} alt={img.caption} loading="lazy" />
                      <div className="v8-gallery-caption">{img.caption}</div>
                    </div>
                  ))}
                </div>
              )}
              {resolved.featureFlags.family && (
                <button type="button" className="v6-btn v6-btn-ghost" onClick={onOpenFamilySection}>
                  <TreePine size={15} /> Ouvrir NENYO FAMILY (Familles & origines)
                </button>
              )}
            </div>

            <div className="v6-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="v6-row-between">
                <span className="v6-kicker" style={{ margin: 0 }}>CARTE INTERACTIVE & CHIFFRES CLÉS</span>
                <span className="v6-muted" style={{ fontSize: '0.74rem' }}>
                  {activeUnit.lat.toFixed(4)}° N, {activeUnit.lng.toFixed(4)}° E
                </span>
              </div>
              <div className="v8-kpi-grid">
                <div className="v8-kpi-tile">
                  <div className="v8-kpi-icon" style={{ background: 'rgba(91,45,142,0.12)', color: '#5B2D8E' }}>
                    <Layers size={18} />
                  </div>
                  <div>
                    <div className="v8-kpi-val">{directChildren.length}</div>
                    <div className="v8-kpi-lbl">Subdivisions</div>
                  </div>
                </div>
                <div className="v8-kpi-tile">
                  <div className="v8-kpi-icon" style={{ background: 'rgba(0,150,110,0.12)', color: '#00966E' }}>
                    <FolderKanban size={18} />
                  </div>
                  <div>
                    <div className="v8-kpi-val">{scopedProjects.length}</div>
                    <div className="v8-kpi-lbl">Projets actifs</div>
                  </div>
                </div>
                <div className="v8-kpi-tile">
                  <div className="v8-kpi-icon" style={{ background: 'rgba(255,107,53,0.14)', color: '#EA580C' }}>
                    <ShoppingBag size={18} />
                  </div>
                  <div>
                    <div className="v8-kpi-val">{scopedListings.length}</div>
                    <div className="v8-kpi-lbl">Offres marchés</div>
                  </div>
                </div>
                <div className="v8-kpi-tile">
                  <div className="v8-kpi-icon" style={{ background: 'rgba(2,132,199,0.12)', color: '#0284C7' }}>
                    <Lightbulb size={18} />
                  </div>
                  <div>
                    <div className="v8-kpi-val">{scopedNeeds.length}</div>
                    <div className="v8-kpi-lbl">Besoins ouverts</div>
                  </div>
                </div>
              </div>
              {liteMode ? (
                <div className="v6-info-banner">
                  Mode Faible Débit actif : carte Leaflet masquée pour économiser les données mobiles.
                </div>
              ) : (
                <div ref={mapContainerRef} style={{ height: 240, borderRadius: 12, overflow: 'hidden' }} />
              )}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : SUBDIVISIONS COMPLÈTES */}
      {subTab === 'subdivisions' && (
        <div className="v6-card">
          <div className="v6-row-between" style={{ marginBottom: 12 }}>
            <div>
              <h3 className="v6-h3">Subdivisions rattachées à {activeUnit.name}</h3>
              <p className="v6-muted" style={{ fontSize: '0.83rem' }}>
                Cliquez sur une commune, un canton ou un village pour ouvrir son portail dédié.
              </p>
            </div>
            <button type="button" className="v6-btn v6-btn-primary" onClick={() => setAddVillageOpen(true)}>
              <Plus size={14} /> Nouvelle localité
            </button>
          </div>
          {directChildren.length === 0 ? (
            <div className="v6-info-banner">
              Vous êtes au niveau localité/village ({activeUnit.name}). Vous pouvez ajouter un quartier/hameau ou
              remonter dans le fil d’Ariane ci-dessus.
            </div>
          ) : (
            <div className="v6-grid-2">
              {directChildren.map((child) => (
                <div key={child.id} className="v6-subcard">
                  <div className="v6-row-between">
                    <strong>{child.name}</strong>
                    <StatusBadge status={child.provenance.status} />
                  </div>
                  <p className="v6-muted" style={{ fontSize: '0.83rem', margin: '6px 0' }}>
                    {child.summary}
                  </p>
                  <div className="v6-row-between" style={{ marginTop: 8 }}>
                    <span className="v6-muted" style={{ fontSize: '0.75rem' }}>
                      #/site/{child.slug}
                    </span>
                    <button type="button" className="v6-btn v6-btn-primary" onClick={() => onSelectUnit(child.id)}>
                      Ouvrir la vitrine →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ONGLET 3 : PROJETS & CROWDFUNDING DU TERRITOIRE / VILLAGE */}
      {subTab === 'projects' && (
        <div className="v6-card">
          <div className="v6-row-between" style={{ marginBottom: 12 }}>
            <div>
              <h3 className="v6-h3">Projets & Crowdfunding — {activeUnit.name}</h3>
              <p className="v6-muted" style={{ fontSize: '0.83rem' }}>
                Affichage multi-territorial automatique : inclut les projets de {activeUnit.name} et de ses
                subdivisions.
              </p>
            </div>
            <button type="button" className="v6-btn v6-btn-primary" onClick={onOpenProjectSection}>
              Contribuer / Proposer un projet →
            </button>
          </div>
          {scopedProjects.length === 0 ? (
            <div className="v6-info-banner">
              Aucun projet n’est encore publié pour {activeUnit.name}. Utilisez l’onglet Projets pour lancer une
              campagne villageoise.
            </div>
          ) : (
            <div className="v6-grid-2">
              {scopedProjects.map((p) => {
                const pct = p.targetAmount > 0 ? Math.min(100, Math.round((p.mobilizedAmount / p.targetAmount) * 100)) : 0;
                return (
                  <div key={p.id} className="v6-subcard">
                    <div className="v6-row-between">
                      <span className="v6-kicker">{p.sector}</span>
                      <StatusBadge status={p.provenance.status} />
                    </div>
                    <h4 style={{ margin: '6px 0 4px', fontSize: '1rem' }}>{p.title}</h4>
                    <div className="v6-muted" style={{ fontSize: '0.8rem', marginBottom: 6 }}>
                      <MapPin size={12} style={{ display: 'inline' }} /> {p.locality} · {p.carrier}
                    </div>
                    <p className="v6-muted" style={{ fontSize: '0.83rem' }}>
                      {p.summary}
                    </p>
                    <div style={{ marginTop: 10 }}>
                      <div className="v6-row-between" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                        <span>Encaissé PSP : {p.mobilizedAmount.toLocaleString('fr-FR')} {p.currency}</span>
                        <span>Objectif : {p.targetAmount.toLocaleString('fr-FR')} {p.currency} ({pct}%)</span>
                      </div>
                      <div style={{ height: 7, background: '#E2E8F0', borderRadius: 999, marginTop: 5, overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: resolved.accentColor }} />
                      </div>
                    </div>
                    <button
                      type="button"
                      className="v6-btn v6-btn-ghost"
                      style={{ marginTop: 10, width: '100%' }}
                      onClick={onOpenProjectSection}
                    >
                      Voir les preuves, donateurs & contribuer →
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ONGLET 4 : ÉCONOMIE LOCALE DU TERRITOIRE */}
      {subTab === 'economy' && (
        <div className="v6-card">
          <div className="v6-row-between" style={{ marginBottom: 12 }}>
            <div>
              <h3 className="v6-h3">Acteurs économiques & offres — {activeUnit.name}</h3>
              <p className="v6-muted" style={{ fontSize: '0.83rem' }}>
                Producteurs, artisans, prestataires et opportunités reliés à ce territoire.
              </p>
            </div>
            <button type="button" className="v6-btn v6-btn-primary" onClick={onOpenEconomySection}>
              Ouvrir les 10 Marchés →
            </button>
          </div>
          {scopedListings.length === 0 ? (
            <div className="v6-info-banner">Aucune offre publiée pour ce périmètre pour le moment.</div>
          ) : (
            <div className="v6-grid-2">
              {scopedListings.map((l) => (
                <div key={l.id} className="v6-subcard">
                  <div className="v6-row-between">
                    <span className="v6-badge v6-badge-info">{l.category}</span>
                    <strong>{l.priceLabel}</strong>
                  </div>
                  <h4 style={{ margin: '6px 0 4px' }}>{l.title}</h4>
                  <div className="v6-muted" style={{ fontSize: '0.8rem' }}>
                    {l.providerName} · {l.locality}
                  </div>
                  <p className="v6-muted" style={{ fontSize: '0.83rem', marginTop: 6 }}>
                    {l.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ONGLET 5 : INFRASTRUCTURES & PASSEPORTS QR */}
      {subTab === 'infrastructures' && (
        <div className="v6-card">
          <h3 className="v6-h3" style={{ marginBottom: 12 }}>
            Inventaire des infrastructures & Passeports QR — {activeUnit.name}
          </h3>
          {scopedAssets.length === 0 ? (
            <div className="v6-info-banner">Aucune infrastructure référencée sur ce sous-territoire.</div>
          ) : (
            <div className="v6-grid-2">
              {scopedAssets.map((a) => (
                <div key={a.id} className="v6-subcard">
                  <div className="v6-row-between">
                    <strong>{a.name}</strong>
                    <StatusBadge status={a.provenance.status} />
                  </div>
                  <div className="v6-meta-row" style={{ marginTop: 4 }}>
                    <span>{a.locality}</span>
                    <span>• QR : {a.qrCode}</span>
                  </div>
                  <div className="v6-row-between" style={{ marginTop: 10 }}>
                    <span
                      className={`v6-badge ${
                        a.condition === 'operational' ? 'v6-badge-ok' : 'v6-badge-warn'
                      }`}
                    >
                      {a.condition === 'operational' ? 'Opérationnel' : 'Maintenance requise'}
                    </span>
                    <button
                      type="button"
                      className="v6-btn v6-btn-ghost"
                      onClick={() => setQrModalAssetId(a.id)}
                    >
                      <QrCode size={14} /> Passeport QR
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ONGLET 6 : SERVICES PUBLICS */}
      {subTab === 'services' && (
        <div className="v6-card">
          <h3 className="v6-h3" style={{ marginBottom: 12 }}>
            Services publics & établissements — {activeUnit.name}
          </h3>
          {scopedServices.length === 0 ? (
            <div className="v6-info-banner">Aucun service public référencé directement dans ce village (consultez la commune).</div>
          ) : (
            <div className="v6-grid-2">
              {scopedServices.map((s) => (
                <div key={s.id} className="v6-subcard">
                  <div className="v6-row-between">
                    <strong>
                      <Building2 size={14} style={{ display: 'inline' }} /> {s.name}
                    </strong>
                    <StatusBadge status={s.provenance.status} />
                  </div>
                  <div className="v6-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>
                    {s.locality} · {s.hours}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                    {s.servicesOffered.map((srv) => (
                      <span key={srv} className="v6-badge v6-badge-neutral">
                        {srv}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ONGLET 7 : MÉDIAS, ÉVÉNEMENTS & RESSOURCES TERRITORIALES (TRANSVERSAL) */}
      {subTab === 'transversal' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {resolved.featureFlags.events && (
            <div className="v6-card">
              <h3 className="v6-h3" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <Calendar size={15} /> NENYO EVENTS — Agenda communautaire ({scopedEvents.length})
              </h3>
              <div className="v6-grid-2">
                {scopedEvents.map((ev) => (
                  <div key={ev.id} className="v6-subcard">
                    <div className="v6-row-between">
                      <strong>{ev.title}</strong>
                      <span className="v6-badge v6-badge-info">{ev.category}</span>
                    </div>
                    <div className="v6-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>
                      {ev.dateLabel} · {ev.location}
                    </div>
                    <p className="v6-muted" style={{ fontSize: '0.83rem', marginTop: 6 }}>
                      {ev.summary}
                    </p>
                    <div className="v6-row-between" style={{ marginTop: 8 }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>{ev.attendeesCount} inscrit(s)</span>
                      <button type="button" className="v6-btn v6-btn-ghost" onClick={() => onRsvpEvent(ev.id)}>
                        Je participe
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <form
                style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newEvtTitle.trim()) return;
                  onAddEvent({
                    id: `evt-${Date.now().toString(36)}`,
                    unitId: activeUnit.id,
                    title: newEvtTitle.trim(),
                    category: 'reunion',
                    dateLabel: newEvtDate.trim() || 'À confirmer',
                    location: activeUnit.name,
                    organizer: session.fullName,
                    summary: `Événement publié sur la vitrine de ${activeUnit.name}.`,
                    attendeesCount: 1,
                    provenanceStatus: 'declared',
                  });
                  setNewEvtTitle('');
                  setNewEvtDate('');
                }}
              >
                <input
                  className="v6-input"
                  style={{ flex: 2, minWidth: 180 }}
                  value={newEvtTitle}
                  onChange={(e) => setNewEvtTitle(e.target.value)}
                  placeholder="Publier un événement local..."
                />
                <input
                  className="v6-input"
                  style={{ flex: 1, minWidth: 130 }}
                  value={newEvtDate}
                  onChange={(e) => setNewEvtDate(e.target.value)}
                  placeholder="Date / heure"
                />
                <button type="submit" className="v6-btn v6-btn-primary">
                  Publier
                </button>
              </form>
            </div>
          )}

          {resolved.featureFlags.media && (
            <div className="v6-card">
              <h3 className="v6-h3" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <Radio size={15} /> NENYO MEDIA — WebRadio, actualités & archives ({scopedMedia.length})
              </h3>
              <div className="v6-grid-2">
                {scopedMedia.map((m) => (
                  <div key={m.id} className="v6-subcard">
                    <div className="v6-row-between">
                      <span className="v6-badge v6-badge-info">{m.mediaType.toUpperCase()}</span>
                      <span className="v6-badge v6-badge-neutral">{m.editorialSource}</span>
                    </div>
                    <h4 style={{ margin: '6px 0 4px' }}>{m.title}</h4>
                    <div className="v6-muted" style={{ fontSize: '0.78rem' }}>
                      {m.authorOrStation} · {m.durationOrReadTime}
                    </div>
                    <p className="v6-muted" style={{ fontSize: '0.83rem', marginTop: 6 }}>
                      {m.summary}
                    </p>
                  </div>
                ))}
              </div>
              <form
                style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newMediaTitle.trim()) return;
                  onAddMedia({
                    id: `med-${Date.now().toString(36)}`,
                    unitId: activeUnit.id,
                    title: newMediaTitle.trim(),
                    mediaType: 'article',
                    editorialSource: 'communautaire',
                    authorOrStation: session.fullName,
                    publishedAt: new Date().toISOString().slice(0, 10),
                    durationOrReadTime: 'Contribution locale',
                    summary: newMediaSummary.trim() || `Publication communautaire sur ${activeUnit.name}.`,
                  });
                  setNewMediaTitle('');
                  setNewMediaSummary('');
                }}
              >
                <input
                  className="v6-input"
                  style={{ flex: 1, minWidth: 180 }}
                  value={newMediaTitle}
                  onChange={(e) => setNewMediaTitle(e.target.value)}
                  placeholder="Titre d’une actualité / archive locale..."
                />
                <input
                  className="v6-input"
                  style={{ flex: 2, minWidth: 200 }}
                  value={newMediaSummary}
                  onChange={(e) => setNewMediaSummary(e.target.value)}
                  placeholder="Résumé court..."
                />
                <button type="submit" className="v6-btn v6-btn-primary">
                  Publier
                </button>
              </form>
            </div>
          )}

          {resolved.featureFlags.resources && (
            <div className="v6-card">
              <h3 className="v6-h3" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <Sprout size={15} /> NENYO RESOURCES — Ressources naturelles & patrimoine ({scopedResources.length})
              </h3>
              <div className="v6-grid-2">
                {scopedResources.map((r) => (
                  <div key={r.id} className="v6-subcard">
                    <div className="v6-row-between">
                      <strong>{r.name}</strong>
                      <StatusBadge status={r.provenance.status} />
                    </div>
                    <div className="v6-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>
                      {r.locality} · {r.resourceType}
                    </div>
                    <p className="v6-muted" style={{ fontSize: '0.83rem', marginTop: 6 }}>
                      {r.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ONGLET 8 : SIGNALEMENT CITOYEN AVANCÉ (GPS + SHA-256 + ANONYMAT + URGENCE) */}
      {subTab === 'report' && (
        <div className="v6-card">
          <h3 className="v6-h3" style={{ marginBottom: 6 }}>
            Signalement citoyen géolocalisé — {activeUnit.name}
          </h3>
          <p className="v6-muted" style={{ fontSize: '0.84rem', marginBottom: 12 }}>
            Preuve photo compressée 2G/3G avec empreinte cryptographique SHA-256, coordonnées GPS, suivi par code UUID
            et anonymat optionnel.
          </p>
          <form onSubmit={handleSubmitReport} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="v6-grid-2">
              <div>
                <label className="v6-label">Catégorie</label>
                <select className="v6-input" value={reportCategory} onChange={(e) => setReportCategory(e.target.value)}>
                  <option>Point d’eau / Forage</option>
                  <option>Route / Piste dégradée</option>
                  <option>École / Centre de santé</option>
                  <option>Éclairage public / Énergie</option>
                  <option>Insalubrité / Inondation</option>
                  <option>Alerte sécurité / Incident grave</option>
                </select>
              </div>
              <div>
                <label className="v6-label">Localité précise</label>
                <input
                  className="v6-input"
                  value={reportLocality}
                  onChange={(e) => setReportLocality(e.target.value)}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem' }}>
                <input type="checkbox" checked={reportUrgent} onChange={(e) => setReportUrgent(e.target.checked)} />
                <AlertTriangle size={14} color="#DC2626" /> Signalement prioritaire / urgence
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem' }}>
                <input type="checkbox" checked={reportAnonymous} onChange={(e) => setReportAnonymous(e.target.checked)} />
                Signalement anonyme (suivi par code UUID uniquement)
              </label>
            </div>
            <textarea
              className="v6-input"
              rows={3}
              value={reportDescription}
              onChange={(e) => setReportDescription(e.target.value)}
              placeholder="Décrivez précisément le constat terrain..."
              required
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" className="v6-btn v6-btn-ghost" onClick={handleCaptureGps}>
                <MapPin size={14} /> Capturer GPS
              </button>
              <label className="v6-btn v6-btn-ghost" style={{ cursor: 'pointer' }}>
                <Camera size={14} /> Photo + SHA-256
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleEvidencePhoto} />
              </label>
              <input
                className="v6-input"
                style={{ maxWidth: 220 }}
                value={reportAssetQr}
                onChange={(e) => setReportAssetQr(e.target.value)}
                placeholder="Code QR équipement (optionnel)"
              />
            </div>
            {(gpsStatus || reportGps || reportPhotoInfo) && (
              <div className="v6-info-banner">
                {reportGps && <span>GPS : {reportGps} </span>}
                {gpsStatus && !reportGps && <span>{gpsStatus} </span>}
                {reportPhotoInfo && <span>· {reportPhotoInfo}</span>}
              </div>
            )}
            <button type="submit" className="v6-btn v6-btn-primary">
              Enregistrer le signalement
            </button>
          </form>
          {reportFeedback && (
            <div className="v6-info-banner" style={{ marginTop: 10 }}>
              <CheckCircle2 size={15} /> {reportFeedback}
            </div>
          )}
        </div>
      )}

      {/* MODALE PASSEPORT QR */}
      {qrAsset && (
        <div className="v6-modal-backdrop" onClick={() => setQrModalAssetId(null)}>
          <div className="v6-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 380, textAlign: 'center' }}>
            <h3 className="v6-h3">{qrAsset.name}</h3>
            <p className="v6-muted" style={{ fontSize: '0.82rem', margin: '4px 0 12px' }}>
              Passeport Infrastructure NENYO · {qrAsset.locality}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', margin: '10px 0' }}>
              <QrPassportSvg code={qrAsset.qrCode} size={172} />
            </div>
            <div style={{ fontWeight: 700, fontFamily: 'monospace', marginBottom: 12 }}>{qrAsset.qrCode}</div>
            <button type="button" className="v6-btn v6-btn-primary" onClick={() => setQrModalAssetId(null)}>
              Fermer
            </button>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
