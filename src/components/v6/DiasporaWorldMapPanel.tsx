import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Globe2, MapPin, Users } from 'lucide-react';

interface DiasporaHub {
  id: string;
  city: string;
  country: string;
  region: 'Afrique' | 'Europe' | 'Amérique du Nord';
  lat: number;
  lng: number;
  members: number;
  focus: string;
}

const DIASPORA_HUBS: DiasporaHub[] = [
  { id: 'danyi', city: 'Danyi-Apéyémé', country: 'Togo', region: 'Afrique', lat: 7.152, lng: 0.692, members: 420, focus: 'Pôle territorial pilote & coopératives' },
  { id: 'lome', city: 'Lomé (DAGL)', country: 'Togo', region: 'Afrique', lat: 6.1319, lng: 1.2228, members: 680, focus: 'Entrepreneurs, acheteurs B2B & logistique' },
  { id: 'accra', city: 'Accra', country: 'Ghana', region: 'Afrique', lat: 5.6037, lng: -0.187, members: 145, focus: 'Commerce transfrontalier & agri' },
  { id: 'abidjan', city: 'Abidjan', country: 'Côte d’Ivoire', region: 'Afrique', lat: 5.3599, lng: -4.0083, members: 190, focus: 'Tech, négoce & investissement' },
  { id: 'dakar', city: 'Dakar', country: 'Sénégal', region: 'Afrique', lat: 14.7167, lng: -17.4677, members: 85, focus: 'Éducation, ONG & finance' },
  { id: 'libreville', city: 'Libreville', country: 'Gabon', region: 'Afrique', lat: 0.4162, lng: 9.4673, members: 112, focus: 'Associations & solidarité villageoise' },
  { id: 'paris', city: 'Paris & Île-de-France', country: 'France', region: 'Europe', lat: 48.8566, lng: 2.3522, members: 340, focus: 'Collectes, bourses & parrainage' },
  { id: 'brussels', city: 'Bruxelles', country: 'Belgique', region: 'Europe', lat: 50.8503, lng: 4.3517, members: 120, focus: 'Bailleurs institutionnels & santé' },
  { id: 'montreal', city: 'Montréal', country: 'Canada', region: 'Amérique du Nord', lat: 45.5017, lng: -73.5673, members: 165, focus: 'Ingénierie, santé & diaspora active' },
  { id: 'newyork', city: 'New York', country: 'États-Unis', region: 'Amérique du Nord', lat: 40.7128, lng: -74.006, members: 130, focus: 'Fonds diaspora & investissement impact' },
];

export const DiasporaWorldMapPanel: React.FC = () => {
  const mapDivRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const [regionFilter, setRegionFilter] = useState<'Toutes' | 'Afrique' | 'Europe' | 'Amérique du Nord'>('Toutes');
  const [selectedHub, setSelectedHub] = useState<DiasporaHub>(DIASPORA_HUBS[0]);

  const visibleHubs = regionFilter === 'Toutes'
    ? DIASPORA_HUBS
    : DIASPORA_HUBS.filter((h) => h.region === regionFilter);

  const totalMembers = visibleHubs.reduce((acc, h) => acc + h.members, 0);

  useEffect(() => {
    if (!mapDivRef.current || mapRef.current) return;
    const map = L.map(mapDivRef.current, { scrollWheelZoom: false, worldCopyJump: true }).setView([18, -5], 2);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 12,
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerRef.current;
    const map = mapRef.current;
    if (!group || !map) return;
    group.clearLayers();
    visibleHubs.forEach((hub) => {
      const marker = L.circleMarker([hub.lat, hub.lng], {
        radius: Math.max(7, Math.min(18, Math.round(hub.members / 35))),
        color: '#3730a3',
        fillColor: hub.country === 'Togo' ? '#059669' : '#4f46e5',
        fillOpacity: 0.8,
        weight: 2,
      });
      marker.bindPopup(`<strong>${hub.city} (${hub.country})</strong><br/>${hub.members} membres (référentiel pilote)<br/>${hub.focus}`);
      marker.on('click', () => setSelectedHub(hub));
      marker.addTo(group);
    });
    if (visibleHubs.length > 0) {
      const bounds = L.latLngBounds(visibleHubs.map((h) => [h.lat, h.lng] as [number, number]));
      map.fitBounds(bounds, { padding: [26, 26], maxZoom: 6 });
    }
  }, [regionFilter]);

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
        <div>
          <div className="v6-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Globe2 size={13} /> CARTE MONDIALE INTERACTIVE DE LA DIASPORA
          </div>
          <h3 className="v6-h3" style={{ margin: '2px 0' }}>Pôles diaspora &amp; solidarité territoriale</h3>
          <p className="v6-muted" style={{ fontSize: '0.74rem', margin: 0 }}>
            Données pilotes de démonstration · {visibleHubs.length} pôles actifs · {totalMembers.toLocaleString('fr-FR')} profils cartographiés.
          </p>
        </div>
        <div className="ns-hchip-rail">
          {(['Toutes', 'Afrique', 'Europe', 'Amérique du Nord'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegionFilter(r)}
              style={{
                padding: '4px 10px',
                borderRadius: 99,
                fontSize: '0.72rem',
                fontWeight: regionFilter === r ? 700 : 500,
                border: regionFilter === r ? '1px solid #3730a3' : '1px solid #cbd5e1',
                background: regionFilter === r ? '#eef2ff' : '#fff',
                color: regionFilter === r ? '#3730a3' : '#334155',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={mapDivRef}
        style={{ width: '100%', height: 290, borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden', zIndex: 1 }}
        aria-label="Carte mondiale interactive de la diaspora NENYO"
      />

      <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 28, height: 28, borderRadius: 8, background: '#eef2ff', color: '#3730a3', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <MapPin size={14} />
          </span>
          <div>
            <strong style={{ fontSize: '0.84rem', color: '#0f172a' }}>{selectedHub.city} — {selectedHub.country}</strong>
            <div style={{ fontSize: '0.72rem', color: '#475569' }}>{selectedHub.focus}</div>
          </div>
        </div>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.74rem', fontWeight: 700, color: '#059669' }}>
          <Users size={13} /> {selectedHub.members} membres
        </span>
      </div>
    </div>
  );
};
