import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  Crosshair,
  MapPin,
  QrCode,
  Send,
  WifiOff,
  Wrench,
  X,
} from 'lucide-react';
import {
  ADMINISTRATIVE_UNITS,
  COMMUNITY_PLACES,
  INFRASTRUCTURE_ASSETS,
  PUBLIC_SERVICES_CATALOG,
} from '../../data/nenyoCanonicalData';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { prepareFieldEvidenceFile } from '../../services/supabaseClient';
import { AdministrativeUnit, CitizenReportRecord, InfrastructureAsset } from '../../types/nenyo';
import { QrPassportSvg } from './QrPassportSvg';
import { StatusBadge } from './StatusBadge';

interface Props {
  activeUnit: AdministrativeUnit;
  initialSubTab?: string;
  liteMode: boolean;
  reports: CitizenReportRecord[];
  onSelectUnit: (unitId: string) => void;
  onReportCreated: (report: CitizenReportRecord) => void;
}

const SERVICE_CAT_LABELS: Record<string, string> = {
  administration: 'Administration',
  etat_civil: 'État civil & Mairie',
  sante: 'Santé',
  education: 'Éducation',
  securite: 'Sécurité',
};

export const TerritoryExplorerView: React.FC<Props> = ({
  activeUnit,
  initialSubTab = 'overview',
  liteMode,
  reports,
  onSelectUnit,
  onReportCreated,
}) => {
  const resolveTab = (t?: string): 'overview' | 'services' | 'infrastructures' | 'report' => {
    if (t === 'infrastructures' || t === 'services' || t === 'report') return t;
    return 'overview';
  };

  const [subTab, setSubTab] = useState<'overview' | 'services' | 'infrastructures' | 'report'>(
    resolveTab(initialSubTab)
  );
  const [selectedPassport, setSelectedPassport] = useState<InfrastructureAsset | null>(null);
  const [reportLocality, setReportLocality] = useState(activeUnit.chefLieu || activeUnit.name);
  const [reportCategory, setReportCategory] = useState('Eau / Forage');
  const [reportAssetQr, setReportAssetQr] = useState('');
  const [reportDesc, setReportDesc] = useState('');
  const [reportGps, setReportGps] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoHash, setPhotoHash] = useState<string | null>(null);
  const [photoSizeKb, setPhotoSizeKb] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    setSubTab(resolveTab(initialSubTab));
  }, [initialSubTab]);

  useEffect(() => {
    setReportLocality(activeUnit.chefLieu || activeUnit.name);
  }, [activeUnit]);

  useEffect(() => {
    if (subTab !== 'overview' || liteMode || !mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [activeUnit.lat, activeUnit.lng],
      zoom: activeUnit.countryIso2 === 'TG' ? 11 : 9,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    const places = COMMUNITY_PLACES.filter(
      (p) => p.unitId === activeUnit.id || (activeUnit.parentId && p.unitId === activeUnit.parentId)
    );

    places.forEach((plc) => {
      L.circleMarker([plc.lat, plc.lng], {
        radius: 8,
        fillColor: '#5B2D8E',
        color: '#FFFFFF',
        weight: 2,
        fillOpacity: 0.92,
      })
        .addTo(map)
        .bindPopup(`<strong>${plc.name}</strong><br/>${plc.description}`);
    });

    const infras = INFRASTRUCTURE_ASSETS.filter(
      (i) => i.unitId === activeUnit.id || (activeUnit.parentId && i.unitId === activeUnit.parentId)
    );
    infras.forEach((inf) => {
      L.circleMarker([inf.lat, inf.lng], {
        radius: 6,
        fillColor: inf.condition === 'operational' ? '#00966E' : '#FF6B35',
        color: '#FFFFFF',
        weight: 2,
        fillOpacity: 0.92,
      })
        .addTo(map)
        .bindPopup(`<strong>${inf.name}</strong><br/>Code : ${inf.qrCode}`);
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [activeUnit, subTab, liteMode]);

  const unitPlaces = COMMUNITY_PLACES.filter(
    (p) => p.unitId === activeUnit.id || (activeUnit.parentId && p.unitId === activeUnit.parentId)
  );
  const unitInfras = INFRASTRUCTURE_ASSETS.filter(
    (i) => i.unitId === activeUnit.id || (activeUnit.parentId && i.unitId === activeUnit.parentId)
  );
  const unitServices = PUBLIC_SERVICES_CATALOG.filter(
    (s) =>
      s.unitId === activeUnit.id ||
      (activeUnit.parentId && s.unitId === activeUnit.parentId) ||
      (activeUnit.id === 'tg-danyi' && (s.unitId === 'tg-danyi-1' || s.unitId === 'tg-danyi-2'))
  );

  const handleCaptureGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setReportGps(`${activeUnit.lat.toFixed(4)}, ${activeUnit.lng.toFixed(4)} (repère territoire)`);
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setReportGps(`${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)} (±${Math.round(pos.coords.accuracy)} m)`);
        setGpsLoading(false);
      },
      () => {
        setReportGps(`${activeUnit.lat.toFixed(4)}, ${activeUnit.lng.toFixed(4)} (GPS refusé — repère unité)`);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const prepared = await prepareFieldEvidenceFile(file);
    setPhotoPreview(prepared.dataUrl);
    setPhotoHash(prepared.sha256Hex);
    setPhotoSizeKb(prepared.sizeKb);
  };

  const handleReportFromAsset = (asset: InfrastructureAsset) => {
    setSelectedPassport(null);
    setReportLocality(asset.locality);
    setReportAssetQr(asset.qrCode);
    setReportGps(`${asset.lat.toFixed(4)}, ${asset.lng.toFixed(4)}`);
    setReportCategory(
      asset.category === 'eau'
        ? 'Eau / Forage'
        : asset.category === 'education'
        ? 'École / Éducation'
        : asset.category === 'sante'
        ? 'Centre de santé'
        : 'Route / Piste rurale'
    );
    setReportDesc(`Signalement lié au Passeport ${asset.qrCode} (${asset.name}) : `);
    setSubTab('report');
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDesc.trim()) return;

    const queued = await enqueueOfflineMutation('civic_reports', 'INSERT', {
      unit_id: activeUnit.id,
      locality: reportLocality,
      category: reportCategory,
      asset_qr_code: reportAssetQr || null,
      gps_coords: reportGps || null,
      sha256_hash: photoHash || null,
      description: reportDesc.trim(),
      provenance_status: 'declared',
    });

    const newRecord: CitizenReportRecord = {
      id: queued.id,
      idempotencyKey: queued.idempotencyKey,
      unitId: activeUnit.id,
      locality: reportLocality,
      category: reportCategory,
      description: reportDesc.trim(),
      assetQrCode: reportAssetQr || undefined,
      gpsCoords: reportGps || undefined,
      photoDataUrl: photoPreview || undefined,
      sha256Hash: photoHash || undefined,
      createdAt: queued.createdAt,
      syncStatus: 'queued',
      provenanceStatus: 'declared',
    };

    onReportCreated(newRecord);
    setReportDesc('');
    setReportAssetQr('');
    setReportGps('');
    setPhotoPreview(null);
    setPhotoHash(null);
    setPhotoSizeKb(null);
    setFeedback(
      `Signalement enregistré en file hors-ligne idempotente (${queued.idempotencyKey.slice(0, 18)}…). Statut : Déclaré, en attente de vérification locale.`
    );
  };

  return (
    <div className="v6-stack">
      <div className="v6-page-header">
        <div>
          <span className="v6-eyebrow">Portail Territorial</span>
          <h1>{activeUnit.name}</h1>
          <p className="v6-muted">{activeUnit.summary}</p>
        </div>
        <StatusBadge status={activeUnit.provenance.status} title={activeUnit.provenance.source} />
      </div>

      {/* SÉLECTEUR RAPIDE D'UNITÉ ADMINISTRATIVE */}
      <div className="v6-scroll-pills" role="tablist" aria-label="Unités territoriales">
        {ADMINISTRATIVE_UNITS.map((u) => (
          <button
            key={u.id}
            type="button"
            className={`v6-filter-pill ${u.id === activeUnit.id ? 'active' : ''}`}
            onClick={() => onSelectUnit(u.id)}
          >
            {u.name}
          </button>
        ))}
      </div>

      {/* SOUS-ONGLETS DU PORTAIL TERRITORIAL */}
      <div className="v6-subtabs">
        <button
          type="button"
          className={`v6-subtab ${subTab === 'overview' ? 'active' : ''}`}
          onClick={() => setSubTab('overview')}
        >
          <MapPin size={15} /> Fiche & Carte
        </button>
        <button
          type="button"
          className={`v6-subtab ${subTab === 'services' ? 'active' : ''}`}
          onClick={() => setSubTab('services')}
        >
          <Building2 size={15} /> Services publics ({unitServices.length})
        </button>
        <button
          type="button"
          className={`v6-subtab ${subTab === 'infrastructures' ? 'active' : ''}`}
          onClick={() => setSubTab('infrastructures')}
        >
          <Wrench size={15} /> Infrastructures ({unitInfras.length})
        </button>
        <button
          type="button"
          className={`v6-subtab ${subTab === 'report' ? 'active' : ''}`}
          onClick={() => setSubTab('report')}
        >
          <AlertTriangle size={15} /> Signaler
        </button>
      </div>

      {subTab === 'overview' && (
        <div className="v6-split-section">
          <div className="v6-card">
            <h3>Carte interactive du territoire</h3>
            {liteMode ? (
              <div className="v6-empty-box">
                <WifiOff size={20} />
                <p>Mode Faible Débit actif : la carte satellite/OSM est suspendue pour économiser vos données mobiles.</p>
              </div>
            ) : (
              <div ref={mapContainerRef} className="v6-map-box" aria-label="Carte territoriale" />
            )}
            <div className="v6-provenance-line">
              Source : {activeUnit.provenance.source} · Mise à jour : {activeUnit.provenance.updatedAt}
            </div>
          </div>

          <div className="v6-card">
            <h3>Repères territoriaux</h3>
            <div className="v6-kv-list">
              <div className="v6-kv">
                <span>Niveau administratif</span>
                <strong>{activeUnit.levelLabel}</strong>
              </div>
              <div className="v6-kv">
                <span>Chef-lieu</span>
                <strong>{activeUnit.chefLieu || 'Non renseigné'}</strong>
              </div>
              {activeUnit.population && (
                <div className="v6-kv">
                  <span>Population de référence</span>
                  <strong>{activeUnit.population.toLocaleString('fr-FR')} hab.</strong>
                </div>
              )}
              {activeUnit.areaKm2 && (
                <div className="v6-kv">
                  <span>Superficie indicative</span>
                  <strong>{activeUnit.areaKm2} km²</strong>
                </div>
              )}
            </div>

            {activeUnit.cantonsOrSubdivisions && (
              <div style={{ marginTop: 16 }}>
                <span className="v6-meta-label">Subdivisions rattachées</span>
                <ul className="v6-clean-list">
                  {activeUnit.cantonsOrSubdivisions.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {unitPlaces.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <span className="v6-meta-label">Localités & sites communautaires</span>
                <div className="v6-places-stack">
                  {unitPlaces.map((p) => (
                    <div key={p.id} className="v6-place-row">
                      <div>
                        <strong>{p.name}</strong>
                        <p className="v6-muted">{p.description}</p>
                      </div>
                      <StatusBadge status={p.provenance.status} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'services' && (
        <div className="v6-cards-grid">
          {unitServices.length === 0 ? (
            <div className="v6-card">
              <p className="v6-muted">
                L’annuaire des services publics de {activeUnit.name} sera publié dès la validation du référentiel avec les collectivités locales partenaires.
              </p>
            </div>
          ) : (
            unitServices.map((srv) => (
              <div key={srv.id} className="v6-card">
                <div className="v6-card-top">
                  <span className="v6-eyebrow">{SERVICE_CAT_LABELS[srv.category] || srv.category}</span>
                  <StatusBadge status={srv.provenance.status} title={srv.provenance.source} />
                </div>
                <h3>{srv.name}</h3>
                <p className="v6-muted">{srv.locality}</p>
                <div className="v6-provenance-line" style={{ marginTop: 8 }}>
                  <Clock size={13} style={{ display: 'inline', marginRight: 5 }} />
                  {srv.hours}
                </div>
                <div className="v6-sub-tags" style={{ marginTop: 10 }}>
                  {srv.servicesOffered.map((item) => (
                    <span key={item} className="v6-mini-tag">{item}</span>
                  ))}
                </div>
                <p className="v6-muted" style={{ marginTop: 10, fontSize: '0.84rem' }}>
                  {srv.contactNote}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {subTab === 'infrastructures' && (
        <div className="v6-cards-grid">
          {unitInfras.length === 0 ? (
            <div className="v6-card">
              <p className="v6-muted">
                Aucune infrastructure recensée sur {activeUnit.name} pour le moment. Les données sont publiées progressivement après collecte terrain.
              </p>
            </div>
          ) : (
            unitInfras.map((inf) => (
              <div key={inf.id} className="v6-card">
                <div className="v6-card-top">
                  <span className="v6-qr-code">
                    <QrCode size={14} /> {inf.qrCode}
                  </span>
                  <StatusBadge status={inf.provenance.status} title={inf.provenance.source} />
                </div>
                <h3>{inf.name}</h3>
                <p className="v6-muted">{inf.locality}</p>
                {inf.managerNote && (
                  <p className="v6-muted" style={{ marginTop: 6, fontSize: '0.84rem' }}>
                    {inf.managerNote}
                  </p>
                )}
                <div className="v6-infra-foot">
                  <span
                    className={`pill ${
                      inf.condition === 'operational'
                        ? 'pill-green'
                        : inf.condition === 'maintenance_needed'
                        ? 'pill-amber'
                        : 'pill-slate'
                    }`}
                  >
                    {inf.condition === 'operational'
                      ? 'Fonctionnel'
                      : inf.condition === 'maintenance_needed'
                      ? 'Entretien requis'
                      : 'Hors service'}
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setSelectedPassport(inf)}
                  >
                    <QrCode size={14} /> Passeport QR
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {subTab === 'report' && (
        <div className="v6-split-section">
          <form className="v6-card v6-form" onSubmit={handleSubmitReport}>
            <h3>Signaler un incident ou un besoin terrain</h3>
            <p className="v6-muted">
              Sauvegarde hors-ligne idempotente avec capture GPS réelle et empreinte photo <strong>SHA-256</strong>. Statut initial : <strong>Déclaré</strong>.
            </p>

            {reportAssetQr && (
              <div className="v6-notice v6-notice-info">
                <QrCode size={16} />
                <span>Rattaché au Passeport Infrastructure : <strong>{reportAssetQr}</strong></span>
              </div>
            )}

            <label className="v6-field">
              <span>Localité / Village</span>
              <input
                type="text"
                value={reportLocality}
                onChange={(e) => setReportLocality(e.target.value)}
                required
              />
            </label>

            <label className="v6-field">
              <span>Catégorie</span>
              <select value={reportCategory} onChange={(e) => setReportCategory(e.target.value)}>
                <option value="Eau / Forage">Eau / Forage</option>
                <option value="Route / Piste rurale">Route / Piste rurale</option>
                <option value="École / Éducation">École / Éducation</option>
                <option value="Centre de santé">Centre de santé</option>
                <option value="Électricité / Solaire">Électricité / Solaire</option>
              </select>
            </label>

            <div className="v6-field">
              <span>Position GPS & Photo terrain (optionnel · compressée 2G/3G)</span>
              <div className="v6-btn-row">
                <button type="button" className="btn-secondary" onClick={handleCaptureGps} disabled={gpsLoading}>
                  <Crosshair size={14} /> {gpsLoading ? 'Localisation...' : 'Capturer ma position GPS'}
                </button>
                <label className="btn-secondary" style={{ cursor: 'pointer' }}>
                  <Camera size={14} /> Joindre photo (SHA-256)
                  <input type="file" accept="image/*" capture="environment" onChange={handlePhotoSelect} style={{ display: 'none' }} />
                </label>
              </div>
              {reportGps && <div className="v6-provenance-line">GPS capturé : <strong>{reportGps}</strong></div>}
              {photoHash && (
                <div className="v6-provenance-line">
                  Photo prête ({photoSizeKb} Ko) · SHA-256 : <code>{photoHash.slice(0, 24)}…</code>
                </div>
              )}
            </div>

            <label className="v6-field">
              <span>Description précise</span>
              <textarea
                rows={3}
                value={reportDesc}
                onChange={(e) => setReportDesc(e.target.value)}
                placeholder="Décrivez le problème observé et les repères utiles..."
                required
              />
            </label>

            <button type="submit" className="btn-primary">
              <Send size={15} /> Enregistrer le signalement
            </button>

            {feedback && (
              <div className="v6-notice v6-notice-ok">
                <CheckCircle2 size={16} />
                <span>{feedback}</span>
              </div>
            )}
          </form>

          <div className="v6-card">
            <h3>Signalements enregistrés ({reports.length})</h3>
            {reports.length === 0 ? (
              <p className="v6-muted">Aucun signalement soumis sur cet appareil pour le moment.</p>
            ) : (
              <div className="v6-places-stack">
                {reports.map((r) => (
                  <div key={r.id} className="v6-place-row">
                    <div>
                      <strong>{r.category} · {r.locality}</strong>
                      {r.assetQrCode && <div className="v6-qr-code" style={{ marginTop: 4 }}>{r.assetQrCode}</div>}
                      <p className="v6-muted">{r.description}</p>
                      {r.gpsCoords && <div className="v6-provenance-line">GPS : {r.gpsCoords}</div>}
                      {r.sha256Hash && (
                        <div className="v6-provenance-line">SHA-256 : <code>{r.sha256Hash.slice(0, 20)}…</code></div>
                      )}
                      <span className="v6-provenance-line">
                        Sync : {r.syncStatus === 'synced' ? 'Synchronisé' : 'En file hors-ligne'}
                      </span>
                    </div>
                    <StatusBadge status={r.provenanceStatus} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL PASSEPORT INFRASTRUCTURE QR */}
      {selectedPassport && (
        <div className="v6-modal-backdrop" role="dialog" aria-modal="true" aria-label="Passeport Infrastructure QR">
          <div className="v6-modal">
            <div className="v6-card-top">
              <span className="v6-eyebrow">Passeport Infrastructure NENYO</span>
              <button
                type="button"
                className="v6-icon-close"
                onClick={() => setSelectedPassport(null)}
                aria-label="Fermer"
              >
                <X size={18} />
              </button>
            </div>
            <h3 style={{ marginTop: 8 }}>{selectedPassport.name}</h3>
            <p className="v6-muted">{selectedPassport.locality}</p>

            <div className="v6-passport-box">
              <QrPassportSvg code={selectedPassport.qrCode} size={124} />
              <div className="v6-kv-list" style={{ flex: 1, minWidth: 0 }}>
                <div className="v6-kv">
                  <span>Identifiant QR</span>
                  <strong>{selectedPassport.qrCode}</strong>
                </div>
                <div className="v6-kv">
                  <span>GPS</span>
                  <strong>{selectedPassport.lat.toFixed(4)}° N, {selectedPassport.lng.toFixed(4)}° E</strong>
                </div>
                <div className="v6-kv">
                  <span>Dernier relevé</span>
                  <strong>{selectedPassport.lastInspection}</strong>
                </div>
                <div className="v6-kv">
                  <span>Statut</span>
                  <StatusBadge status={selectedPassport.provenance.status} />
                </div>
              </div>
            </div>

            {selectedPassport.managerNote && (
              <p className="v6-muted" style={{ marginTop: 12 }}>
                {selectedPassport.managerNote}
              </p>
            )}
            <p className="v6-provenance-line" style={{ marginTop: 8 }}>
              Source : {selectedPassport.provenance.source}
            </p>

            <div className="v6-btn-row" style={{ marginTop: 16 }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => handleReportFromAsset(selectedPassport)}
              >
                <AlertTriangle size={15} /> Signaler une panne sur cet équipement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
