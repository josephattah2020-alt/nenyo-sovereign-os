import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  QrCode,
  Send,
  WifiOff,
  Wrench,
} from 'lucide-react';
import {
  ADMINISTRATIVE_UNITS,
  COMMUNITY_PLACES,
  INFRASTRUCTURE_ASSETS,
} from '../../data/nenyoCanonicalData';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { AdministrativeUnit, CitizenReportRecord } from '../../types/nenyo';
import { StatusBadge } from './StatusBadge';

interface Props {
  activeUnit: AdministrativeUnit;
  initialSubTab?: string;
  liteMode: boolean;
  reports: CitizenReportRecord[];
  onSelectUnit: (unitId: string) => void;
  onReportCreated: (report: CitizenReportRecord) => void;
}

export const TerritoryExplorerView: React.FC<Props> = ({
  activeUnit,
  initialSubTab = 'overview',
  liteMode,
  reports,
  onSelectUnit,
  onReportCreated,
}) => {
  const [subTab, setSubTab] = useState<'overview' | 'infrastructures' | 'report'>(
    initialSubTab === 'infrastructures' ? 'infrastructures' : 'overview'
  );
  const [reportLocality, setReportLocality] = useState('Danyi-Apéyémé');
  const [reportCategory, setReportCategory] = useState('Eau / Forage');
  const [reportDesc, setReportDesc] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (initialSubTab === 'infrastructures') setSubTab('infrastructures');
    if (initialSubTab === 'overview') setSubTab('overview');
  }, [initialSubTab]);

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

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDesc.trim()) return;

    const queued = await enqueueOfflineMutation('civic_reports', 'INSERT', {
      unit_id: activeUnit.id,
      locality: reportLocality,
      category: reportCategory,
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
      createdAt: queued.createdAt,
      syncStatus: 'queued',
      provenanceStatus: 'declared',
    };

    onReportCreated(newRecord);
    setReportDesc('');
    setFeedback(
      `Signalement enregistré en file hors-ligne idempotente (${queued.idempotencyKey.slice(0, 18)}…). Statut : Déclaré, en attente de synchronisation et de vérification locale.`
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
          <AlertTriangle size={15} /> Signaler un problème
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

      {subTab === 'infrastructures' && (
        <div className="v6-cards-grid">
          {unitInfras.length === 0 ? (
            <div className="v6-card">
              <p className="v6-muted">
                Aucune infrastructure recensée sur ce territoire pour le moment. Les données sont publiées progressivement après collecte terrain.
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
                  <span className="v6-muted">Relevé : {inf.lastInspection}</span>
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
              Votre signalement est sauvegardé localement avec une clé d’idempotence unique (fonctionne même sans connexion) et reste marqué <strong>Déclaré</strong> jusqu’à vérification locale.
            </p>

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
                      <p className="v6-muted">{r.description}</p>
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
    </div>
  );
};
