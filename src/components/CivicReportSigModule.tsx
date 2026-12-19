import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, AlertTriangle, Droplets, Sun, ShieldAlert, CheckCircle2, Lock, Layers } from 'lucide-react';
import { CivicReport, CrowdfundingProject, IoTAsset, ReportCategory, SovereignInstance } from '../types/nenyo';
import { encryptAnonymousAlertE2EE, formatFcfa, sha256Hex } from '../services/cryptoEngine';

interface Props {
  instance: SovereignInstance;
  projects: CrowdfundingProject[];
  reports: CivicReport[];
  iotAssets: IoTAsset[];
  onAddReport: (report: CivicReport) => void;
  onUpdateReportStatus: (id: string, status: CivicReport['status']) => void;
}

const CATEGORIES: ReportCategory[] = [
  'Insalubrité',
  'Route',
  'Inondation',
  'Éclairage',
  'Eau/Forage',
  'Criminalité',
  'Urgence Sécurité',
];

type BasemapMode = 'satellite' | 'osm' | 'topo';

export const CivicReportSigModule: React.FC<Props> = ({
  instance,
  projects,
  reports,
  iotAssets,
  onAddReport,
  onUpdateReportStatus,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const [basemap, setBasemap] = useState<BasemapMode>('satellite');
  const [layerProjects, setLayerProjects] = useState(true);
  const [layerReports, setLayerReports] = useState(true);
  const [layerIot, setLayerIot] = useState(true);

  const [category, setCategory] = useState<ReportCategory>('Route');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [pinnedCoords, setPinnedCoords] = useState<{ lat: number; lng: number }>({
    lat: instance.centerLat,
    lng: instance.centerLng,
  });

  const instProjects = projects.filter((p) => p.instanceId === instance.id);
  const instReports = reports.filter((r) => r.instanceId === instance.id);
  const instIot = iotAssets.filter((a) => a.instanceId === instance.id);

  useEffect(() => {
    setPinnedCoords({ lat: instance.centerLat, lng: instance.centerLng });
  }, [instance.id, instance.centerLat, instance.centerLng]);

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [instance.centerLat, instance.centerLng],
      zoom: 12,
      zoomControl: true,
    });
    const markersGroup = L.layerGroup().addTo(map);
    map.on('click', (ev: L.LeafletMouseEvent) => {
      setPinnedCoords({ lat: Number(ev.latlng.lat.toFixed(5)), lng: Number(ev.latlng.lng.toFixed(5)) });
    });
    mapRef.current = map;
    markersLayerRef.current = markersGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Recenter when switching sovereign instance
  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.setView([instance.centerLat, instance.centerLng], 12);
    }
  }, [instance.id, instance.centerLat, instance.centerLng]);

  // Switch Basemap Tiles (Esri Satellite / OpenStreetMap / OpenTopoMap)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const tileConfigs: Record<BasemapMode, { url: string; attribution: string }> = {
      satellite: {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Satellite Esri World Imagery • NENYO SIG',
      },
      osm: {
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        attribution: '© OpenStreetMap contributors • NENYO SIG',
      },
      topo: {
        url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
        attribution: '© OpenTopoMap (Relief Plateaux) • NENYO SIG',
      },
    };
    const cfg = tileConfigs[basemap];
    tileLayerRef.current = L.tileLayer(cfg.url, { attribution: cfg.attribution, maxZoom: 18 }).addTo(map);
  }, [basemap]);

  // Render Interactive Markers
  useEffect(() => {
    const group = markersLayerRef.current;
    if (!group) return;
    group.clearLayers();

    if (layerProjects) {
      instProjects.forEach((p) => {
        L.circleMarker([p.lat, p.lng], {
          radius: 10,
          color: '#FFFFFF',
          weight: 2,
          fillColor: '#8E2DE2',
          fillOpacity: 0.92,
        })
          .bindPopup(
            `<strong>🏗️ ${p.title}</strong><br/>${p.entityName}<br/>Financé: ${formatFcfa(p.raisedAmount, instance.currency)} • SROI ${p.sroiRatio}x`
          )
          .addTo(group);
      });
    }

    if (layerReports) {
      instReports.forEach((r) => {
        L.circleMarker([r.lat, r.lng], {
          radius: 9,
          color: '#FFFFFF',
          weight: 2,
          fillColor: r.severity === 'critical' ? '#DC2626' : '#FF6B35',
          fillOpacity: 0.92,
        })
          .bindPopup(
            `<strong>🚨 ${r.category}</strong><br/>${r.title}<br/>Statut: ${r.status} • ${r.isAnonymous ? 'Chiffré E2EE' : r.reporterLabel}`
          )
          .addTo(group);
      });
    }

    if (layerIot) {
      instIot.forEach((a) => {
        L.circleMarker([a.lat, a.lng], {
          radius: 9,
          color: '#FFFFFF',
          weight: 2,
          fillColor: '#00966E',
          fillOpacity: 0.92,
        })
          .bindPopup(
            `<strong>${a.type === 'water' ? '💧' : '☀️'} ${a.name}</strong><br/>${a.metricLabel}: ${a.metricValue}<br/>Foyers: ${a.householdsServed}`
          )
          .addTo(group);
      });
    }

    // Active click-to-pin marker
    L.circleMarker([pinnedCoords.lat, pinnedCoords.lng], {
      radius: 6,
      color: '#FDE047',
      weight: 3,
      fillColor: '#FF6B35',
      fillOpacity: 0.85,
    })
      .bindPopup(`📍 Point sélectionné : ${pinnedCoords.lat}, ${pinnedCoords.lng}`)
      .addTo(group);
  }, [layerProjects, layerReports, layerIot, instProjects, instReports, instIot, pinnedCoords, instance.currency]);

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const createdAt = new Date().toISOString();
    const rawPayload = `${instance.id}|${category}|${title}|${desc}|${pinnedCoords.lat},${pinnedCoords.lng}|${createdAt}`;
    const sha256 = await sha256Hex(rawPayload);
    const e2eeCiphertext = isAnonymous ? await encryptAnonymousAlertE2EE(rawPayload) : undefined;
    const isCritical = category === 'Criminalité' || category === 'Urgence Sécurité' || category === 'Inondation';

    onAddReport({
      id: `rep-${Date.now().toString(36)}`,
      instanceId: instance.id,
      entityName: instance.pilotRegion,
      category,
      severity: isCritical ? 'critical' : 'high',
      title: title.trim(),
      description: desc.trim() || 'Signalement terrain géolocalisé via SIG Satellite NENYO.',
      isAnonymous,
      e2eeCiphertext,
      reporterLabel: isAnonymous ? 'Citoyen Anonyme (AES-256-GCM E2EE)' : 'Citoyen Vérifié (KYC)',
      lat: pinnedCoords.lat,
      lng: pinnedCoords.lng,
      sha256,
      status: 'ouvert',
      createdAt,
    });
    setTitle('');
    setDesc('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div>
            <span className="badge badge-emerald">SIG SATELLITE LIVE (LEAFLET + ESRI IMAGERY + OSM + RELIEF)</span>
            <h3 style={{ marginTop: 6, fontSize: '1.1rem' }}>
              Jumeau Numérique Territorial — {instance.flag} {instance.pilotRegion}
            </h3>
            <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-muted)', marginTop: 2 }}>
              Cliquez n’importe où sur la carte satellite pour placer un point GPS précis ({pinnedCoords.lat}, {pinnedCoords.lng}).
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button className={`btn ${basemap === 'satellite' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setBasemap('satellite')}>
              <Layers size={14} /> Satellite
            </button>
            <button className={`btn ${basemap === 'osm' ? 'btn-violet' : 'btn-ghost'}`} onClick={() => setBasemap('osm')}>
              OSM
            </button>
            <button className={`btn ${basemap === 'topo' ? 'btn-emerald' : 'btn-ghost'}`} onClick={() => setBasemap('topo')}>
              Relief
            </button>
            <button className={`btn ${layerProjects ? 'btn-violet' : 'btn-ghost'}`} onClick={() => setLayerProjects(!layerProjects)}>
              Projets ({instProjects.length})
            </button>
            <button className={`btn ${layerReports ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setLayerReports(!layerReports)}>
              Alertes ({instReports.length})
            </button>
            <button className={`btn ${layerIot ? 'btn-emerald' : 'btn-ghost'}`} onClick={() => setLayerIot(!layerIot)}>
              IoT ({instIot.length})
            </button>
          </div>
        </div>

        <div
          ref={mapContainerRef}
          style={{
            height: 360,
            width: '100%',
            borderRadius: 16,
            overflow: 'hidden',
            border: '1px solid rgba(142,45,226,0.5)',
            background: '#0D0D2B',
            zIndex: 1,
          }}
        />
      </div>

      {/* Civic Reporting Form (with real AES-256-GCM E2EE) + Live Feed */}
      <div className="grid-2">
        <div className="card card-highlight">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <AlertTriangle size={18} color="#FF6B35" />
            <h3 style={{ fontSize: '1.05rem' }}>Signalement Citoyen Géolocalisé (AES-256-GCM E2EE)</h3>
          </div>
          <form onSubmit={handleCreateReport} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="grid-2">
              <div>
                <label className="field-label">Catégorie</label>
                <select className="input" value={category} onChange={(e) => setCategory(e.target.value as ReportCategory)}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label">GPS pointé sur carte</label>
                <input className="input mono" readOnly value={`${pinnedCoords.lat}, ${pinnedCoords.lng}`} />
              </div>
            </div>
            <div>
              <label className="field-label">Titre court</label>
              <input
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex : Panne pompe villageoise / Route coupée / Alerte sécurité..."
              />
            </div>
            <div>
              <label className="field-label">Détails terrain</label>
              <textarea
                className="input"
                rows={2}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Décrivez la situation pour les autorités locales..."
              />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} />
              <span>
                <Lock size={13} style={{ verticalAlign: 'middle' }} /> Mode <strong>Anonyme Chiffré AES-256-GCM (E2EE)</strong>
              </span>
            </label>
            <button className="btn btn-primary" type="submit">
              <MapPin size={16} /> Publier sur SIG &amp; Sceller
            </button>
          </form>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <ShieldAlert size={18} color="#FCA5A5" />
            <h3 style={{ fontSize: '1.05rem' }}>Suivi des Signalements ({instReports.length})</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 330, overflowY: 'auto' }}>
            {instReports.map((r) => (
              <div
                key={r.id}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--nenyo-surface-soft)',
                  border: '1px solid var(--nenyo-border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className={`badge ${r.severity === 'critical' ? 'badge-red' : 'badge-orange'}`}>
                    {r.category}
                  </span>
                  <select
                    className="nenyo-select"
                    value={r.status}
                    onChange={(e) => onUpdateReportStatus(r.id, e.target.value as CivicReport['status'])}
                  >
                    <option value="ouvert">Ouvert</option>
                    <option value="en_cours">En cours</option>
                    <option value="résolu">Résolu</option>
                  </select>
                </div>
                <strong style={{ display: 'block', marginTop: 6, fontSize: '0.9rem' }}>{r.title}</strong>
                <p style={{ fontSize: '0.8rem', color: 'var(--nenyo-text-secondary)', marginTop: 4 }}>{r.description}</p>
                {r.e2eeCiphertext && (
                  <div className="mono" style={{ color: '#FCA5A5', marginTop: 4 }}>
                    E2EE: {r.e2eeCiphertext.slice(0, 48)}...
                  </div>
                )}
                <div style={{ fontSize: '0.73rem', color: 'var(--nenyo-muted)', marginTop: 6 }}>
                  {r.reporterLabel} • GPS {r.lat.toFixed(4)}, {r.lng.toFixed(4)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* NENYO Energy & Water IoT Telemetry */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Sun size={18} color="#FDE047" />
          <Droplets size={18} color="#6EE7B7" />
          <h3 style={{ fontSize: '1.05rem' }}>Télémétrie NENYO Energy &amp; Water (IoT + Cagnotte Maintenance)</h3>
        </div>
        <div className="grid-3">
          {instIot.map((a) => (
            <div key={a.id} style={{ padding: 14, borderRadius: 14, background: 'rgba(13,13,43,0.68)', border: '1px solid var(--nenyo-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className={`badge ${a.status === 'optimal' ? 'badge-emerald' : 'badge-orange'}`}>
                  <CheckCircle2 size={12} /> {a.status.toUpperCase()}
                </span>
                <span style={{ fontSize: '0.76rem', color: 'var(--nenyo-muted)' }}>{a.householdsServed} foyers</span>
              </div>
              <strong style={{ display: 'block', marginTop: 8 }}>{a.name}</strong>
              <div style={{ fontSize: '0.82rem', color: 'var(--nenyo-emerald)', marginTop: 4 }}>
                {a.metricLabel} : <strong>{a.metricValue}</strong>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--nenyo-muted)', marginTop: 6 }}>
                Cagnotte entretien : <strong>{formatFcfa(a.maintenanceFund, instance.currency)}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
