import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  MapPin,
  PlusCircle,
  QrCode,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { InfrastructurePassport } from '../data/v5TosData';
import { formatFcfa } from '../services/cryptoEngine';

interface Props {
  passports: InfrastructurePassport[];
  currency: string;
  onReportIncident: (passportId: string, note: string) => void;
  onAddFieldSurvey: (passport: InfrastructurePassport) => void;
}

export const InfrastructurePassportModule: React.FC<Props> = ({
  passports,
  currency,
  onReportIncident,
  onAddFieldSurvey,
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [selectedQr, setSelectedQr] = useState<InfrastructurePassport | null>(passports[0] || null);
  const [fieldName, setFieldName] = useState('');
  const [fieldType, setFieldType] = useState<InfrastructurePassport['type']>('Forage & Eau');
  const [fieldLocation, setFieldLocation] = useState('Canton Ahlon · Commune Danyi 2');
  const [fieldGps, setFieldGps] = useState('7.1420° N, 0.7285° E');
  const [fieldCapacity, setFieldCapacity] = useState('');
  const [simCanton, setSimCanton] = useState<'Atigba' | 'Yikpa' | 'Kakpa' | 'Elavagnon' | 'Ahlon' | 'Kpéto-Evita'>('Ahlon');
  const [simAsset, setSimAsset] = useState<'forage' | 'ecole' | 'piste' | 'solaire'>('forage');
  const simImpact = {
    forage: { cost: 6_800_000, households: 420, oddGain: '+6,4 pts ODD 6 (Eau)', uncertainty: '±12 % (selon débit nappe)', source: 'Estimé NENYO Intelligence · Base Danyi 2025' },
    ecole: { cost: 10_000_000, households: 150, oddGain: '+5,8 pts ODD 4 (Éducation)', uncertainty: '±8 % (effectifs scolaires)', source: 'Estimé NENYO Intelligence · Référence EPP Wétropé' },
    piste: { cost: 18_500_000, households: 1_100, oddGain: '+9,2 pts ODD 9 (Désenclavement)', uncertainty: '±15 % (pluviométrie)', source: 'Estimé NENYO Intelligence · Axe Apéyémé–Yikpa' },
    solaire: { cost: 14_200_000, households: 310, oddGain: '+7,5 pts ODD 7 (Énergie propre)', uncertainty: '±10 % (ensoleillement)', source: 'Estimé NENYO Intelligence · Référence Kakpa' },
  }[simAsset];

  const filtered =
    filterType === 'ALL' ? passports : passports.filter((p) => p.type === filterType);

  const exportGeoJson = () => {
    const fc = {
      type: 'FeatureCollection',
      source: 'NENYO Open Data & Infrastructure Registry (OGC API Features)',
      generatedAt: new Date().toISOString(),
      features: passports.map((p) => ({
        type: 'Feature',
        properties: {
          passportId: p.passportId,
          name: p.name,
          type: p.type,
          territory: p.territoryName,
          ltreePath: p.ltreePath,
          status: p.status,
          certification: p.dataCertification,
          costFcfa: p.costFcfa,
        },
        geometry: { type: 'Point', coordinates: [0.71, 7.17] },
      })),
    };
    const blob = new Blob([JSON.stringify(fc, null, 2)], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nenyo-danyi-infrastructures.geojson';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFieldSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldName.trim()) return;
    const nextNum = String(passports.length + 1).padStart(3, '0');
    const created: InfrastructurePassport = {
      passportId: `NENYO-INF-TG-DNY-${nextNum}`,
      name: fieldName.trim(),
      type: fieldType,
      territoryName: fieldLocation,
      ltreePath: 'africa.west.tg.plateaux.danyi.field_capture',
      gps: fieldGps,
      builtYear: 2026,
      owner: 'Collectivité locale (en cours de validation)',
      contractor: 'Relevé Agent NENYO Field',
      fundingSource: 'À qualifier',
      costFcfa: 0,
      capacity: fieldCapacity.trim() || 'Capacité en cours de mesure',
      status: 'Opérationnel',
      dataCertification: 'Déclaratif Terrain',
      lastMaintenance: 'Relevé initial NENYO Field (attente visa superviseur)',
      incidentsCount: 0,
      usageMetric: 'Enquête terrain synchronisée',
    };
    onAddFieldSurvey(created);
    setSelectedQr(created);
    setFieldName('');
    setFieldCapacity('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* En-tête Domaine 09 : Passeport Numérique + NENYO Field + Open Data */}
      <div className="card card-highlight">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <div>
            <span className="badge badge-emerald">Domaine 09 · NENYO INFRASTRUCTURE &amp; FIELD</span>
            <h2 style={{ marginTop: 6, fontSize: '1.35rem', fontWeight: 800 }}>
              Passeport Numérique des Infrastructures &amp; Collecte Terrain (Danyi)
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>
              Chaque forage, école, piste ou centrale solaire possède un identifiant unique et un QR code
              physique permettant de consulter son historique public ou de signaler une panne.
            </p>
          </div>
          <button className="btn btn-violet" onClick={exportGeoJson}>
            <Download size={16} /> Export Open Data (GeoJSON / OGC)
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
          {['ALL', 'Forage & Eau', 'École', 'Route & Piste', 'Énergie Solaire', 'Santé'].map((t) => (
            <button
              key={t}
              className={`btn ${filterType === t ? 'btn-emerald' : 'btn-ghost'}`}
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => setFilterType(t)}
            >
              {t === 'ALL' ? `Toutes (${passports.length})` : t}
            </button>
          ))}
        </div>
      </div>

      {/* Jumeau Numérique Territorial & Simulateur d'Impact Danyi (Livrable A §6.1 + Livrable B §5) */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div>
            <span className="badge badge-violet">Jumeau Numérique Territorial · Simulateur d&apos;Impact</span>
            <h3 style={{ marginTop: 6, fontSize: '1.1rem', fontWeight: 800 }}>
              Simulateur Jumeau Numérique — Détection des zones sous-desservies (Danyi)
            </h3>
          </div>
          <span className="badge badge-orange">Statut donnée : Estimé (avec sources &amp; incertitude)</span>
        </div>

        <div className="grid-3" style={{ alignItems: 'end', gap: 12 }}>
          <div>
            <label className="field-label">Canton cible (Préfecture de Danyi)</label>
            <select
              className="input"
              value={simCanton}
              onChange={(e) => setSimCanton(e.target.value as typeof simCanton)}
            >
              <option value="Atigba">Canton Atigba (Danyi 1)</option>
              <option value="Yikpa">Canton Yikpa (Danyi 1)</option>
              <option value="Kakpa">Canton Kakpa (Danyi 1)</option>
              <option value="Elavagnon">Canton Danyi-Elavagnon (Danyi 2)</option>
              <option value="Ahlon">Canton Ahlon (Danyi 2)</option>
              <option value="Kpéto-Evita">Canton Danyi-Kpéto-Evita (Danyi 2)</option>
            </select>
          </div>
          <div>
            <label className="field-label">Infrastructure simulée</label>
            <select
              className="input"
              value={simAsset}
              onChange={(e) => setSimAsset(e.target.value as typeof simAsset)}
            >
              <option value="forage">Forage solaire communautaire (12 000 L/j)</option>
              <option value="ecole">Module 3 classes primaires (150 élèves)</option>
              <option value="piste">Réhabilitation piste agricole (9 km)</option>
              <option value="solaire">Mini-centrale solaire coopérative (15 kWc)</option>
            </select>
          </div>
          <div
            style={{
              padding: 12,
              borderRadius: 12,
              background: 'var(--nenyo-surface-soft)',
              border: '1px solid var(--nenyo-border)',
              fontSize: '0.82rem',
            }}
          >
            <div>
              <strong>Canton {simCanton} :</strong> {simImpact.households.toLocaleString('fr-FR')} bénéficiaires/ménages •{' '}
              <strong style={{ color: 'var(--nenyo-emerald)' }}>{simImpact.oddGain}</strong>
            </div>
            <div style={{ marginTop: 4, fontSize: '0.76rem', color: 'var(--nenyo-muted)' }}>
              Coût estimé : <strong>{formatFcfa(simImpact.cost, currency)}</strong> • Incertitude : {simImpact.uncertainty}
            </div>
            <div style={{ marginTop: 2, fontSize: '0.72rem', color: 'var(--nenyo-violet-deep)' }}>
              Provenance : {simImpact.source}
            </div>
          </div>
        </div>
      </div>

      {/* Grille des Passeports + Panneau QR Vérifiable */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map((p) => (
            <div
              key={p.passportId}
              className="card"
              style={{
                borderColor:
                  selectedQr?.passportId === p.passportId
                    ? 'var(--nenyo-violet-electric)'
                    : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <span className="mono badge badge-violet">{p.passportId}</span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span
                    className={`badge ${
                      p.status === 'Opérationnel'
                        ? 'badge-emerald'
                        : p.status === 'Maintenance requise'
                        ? 'badge-red'
                        : 'badge-orange'
                    }`}
                  >
                    {p.status}
                  </span>
                  <span
                    className={`badge ${
                      p.dataCertification === 'Certifié Superviseur' ? 'badge-emerald' : 'badge-orange'
                    }`}
                  >
                    {p.dataCertification}
                  </span>
                </div>
              </div>

              <h3 style={{ marginTop: 10, fontSize: '1.04rem', fontWeight: 800 }}>{p.name}</h3>
              <div style={{ fontSize: '0.8rem', color: 'var(--nenyo-muted)', marginTop: 3 }}>
                <MapPin size={12} style={{ verticalAlign: 'middle' }} /> {p.territoryName} • GPS :{' '}
                <span className="mono">{p.gps}</span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 8,
                  marginTop: 10,
                  padding: 10,
                  borderRadius: 10,
                  background: 'var(--nenyo-surface-soft)',
                  fontSize: '0.8rem',
                }}
              >
                <div>
                  <strong>Maître d&apos;ouvrage :</strong> {p.owner}
                </div>
                <div>
                  <strong>Coût déclaré :</strong> {p.costFcfa > 0 ? formatFcfa(p.costFcfa, currency) : 'En cours'}
                </div>
                <div>
                  <strong>Capacité :</strong> {p.capacity}
                </div>
                <div>
                  <strong>Utilisation :</strong> {p.usageMetric}
                </div>
              </div>

              <div style={{ fontSize: '0.79rem', color: 'var(--nenyo-text-secondary)', marginTop: 8 }}>
                <Wrench size={13} style={{ verticalAlign: 'middle' }} /> {p.lastMaintenance} (
                {p.incidentsCount} incident{p.incidentsCount > 1 ? 's' : ''})
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <button
                  className="btn btn-ghost"
                  style={{ padding: '7px 12px', fontSize: '0.8rem' }}
                  onClick={() => setSelectedQr(p)}
                >
                  <QrCode size={14} /> Voir Plaque QR
                </button>
                <button
                  className="btn btn-primary"
                  style={{ padding: '7px 12px', fontSize: '0.8rem' }}
                  onClick={() =>
                    onReportIncident(
                      p.passportId,
                      `Panne / maintenance signalée via QR public (${new Date().toLocaleDateString('fr-FR')})`
                    )
                  }
                >
                  <AlertTriangle size={14} /> Signaler une panne
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Colonne Droite : Plaque QR Physique + Formulaire NENYO Field */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {selectedQr && (
            <div className="card card-highlight">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <QrCode size={18} color="#5B2D8E" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                  Plaque QR Physique d&apos;Infrastructure
                </h3>
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: 14,
                  alignItems: 'center',
                  padding: 14,
                  borderRadius: 14,
                  background: '#FFFFFF',
                  color: '#0D0D2B',
                  border: '2px solid #5B2D8E',
                }}
              >
                <div
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 10,
                    background:
                      'repeating-conic-gradient(#0D0D2B 0% 25%, #FFFFFF 0% 50%) 50% / 14px 14px',
                    border: '4px solid #0D0D2B',
                    flexShrink: 0,
                  }}
                  aria-label="QR Code Passeport Infrastructure"
                />
                <div style={{ fontSize: '0.8rem' }}>
                  <div style={{ fontWeight: 800, color: '#5B2D8E' }}>NENYO INFRASTRUCTURE</div>
                  <div className="mono" style={{ fontWeight: 800, marginTop: 2 }}>
                    {selectedQr.passportId}
                  </div>
                  <div style={{ fontWeight: 700, marginTop: 4 }}>{selectedQr.name}</div>
                  <div style={{ color: '#5C607B', marginTop: 2 }}>
                    Scannez pour vérifier le financement, l&apos;entretien ou signaler un incident.
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 10, fontSize: '0.78rem', color: 'var(--nenyo-muted)' }}>
                <ShieldCheck size={13} style={{ verticalAlign: 'middle', color: '#00966E' }} />{' '}
                Chemin territorial : <code>{selectedQr.ltreePath}</code>
              </div>
            </div>
          )}

          <form className="card" onSubmit={handleFieldSubmit}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <ClipboardCheck size={18} color="#00966E" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                NENYO Field — Collecte Terrain (Hors Ligne / Sync)
              </h3>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--nenyo-muted)', marginBottom: 12 }}>
              Saisissez un équipement collectif sur le terrain. Tout nouveau relevé est enregistré
              comme <strong>Déclaratif Terrain</strong> jusqu&apos;à validation par un superviseur.
            </p>

            <div style={{ display: 'grid', gap: 10 }}>
              <div>
                <label className="field-label">Nom de l&apos;infrastructure</label>
                <input
                  className="input"
                  value={fieldName}
                  onChange={(e) => setFieldName(e.target.value)}
                  placeholder="Ex : Forage manuel — Village Danyi-Dzogbégan"
                  required
                />
              </div>

              <div className="grid-2" style={{ gap: 10 }}>
                <div>
                  <label className="field-label">Catégorie</label>
                  <select
                    className="input"
                    value={fieldType}
                    onChange={(e) => setFieldType(e.target.value as InfrastructurePassport['type'])}
                  >
                    <option value="Forage & Eau">Forage &amp; Eau</option>
                    <option value="École">École</option>
                    <option value="Route & Piste">Route &amp; Piste</option>
                    <option value="Santé">Santé</option>
                    <option value="Énergie Solaire">Énergie Solaire</option>
                  </select>
                </div>
                <div>
                  <label className="field-label">Coordonnées GPS</label>
                  <input
                    className="input"
                    value={fieldGps}
                    onChange={(e) => setFieldGps(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Canton / Village de rattachement</label>
                <input
                  className="input"
                  value={fieldLocation}
                  onChange={(e) => setFieldLocation(e.target.value)}
                />
              </div>

              <div>
                <label className="field-label">Capacité / État observé</label>
                <input
                  className="input"
                  value={fieldCapacity}
                  onChange={(e) => setFieldCapacity(e.target.value)}
                  placeholder="Ex : Débit 8 000 L/j, pompe fonctionnelle"
                />
              </div>

              <button type="submit" className="btn btn-emerald">
                <PlusCircle size={16} /> Enregistrer le relevé NENYO Field
              </button>
            </div>

            <div style={{ marginTop: 10, fontSize: '0.76rem', color: 'var(--nenyo-muted)' }}>
              <CheckCircle2 size={12} style={{ verticalAlign: 'middle', color: '#00966E' }} />{' '}
              Synchronisation différée IndexedDB active — les validations financières et
              administratives restent toujours confirmées en ligne par le serveur.
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
