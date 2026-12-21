import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, LayoutTemplate, RotateCcw, Save, Trash2 } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { persistToSupabaseTable } from '../../services/supabaseClient';
import { DataOriginBadge, DataOriginState } from './DataOriginBadge';

interface PortalBlock {
  id: string;
  label: string;
  kind: 'hero' | 'editorial' | 'stats' | 'map' | 'services' | 'economy' | 'projects' | 'agenda' | 'documents' | 'sponsored';
  visible: boolean;
  archived: boolean;
  contentNote: string;
}

const DEFAULT_BLOCKS: PortalBlock[] = [
  { id: 'blk-hero', label: 'Hero territorial & identité', kind: 'hero', visible: true, archived: false, contentNote: 'Photographie réelle, slogan, carte miniature & actions' },
  { id: 'blk-editorial', label: 'Présentation éditoriale & mémoire', kind: 'editorial', visible: true, archived: false, contentNote: 'Histoire, géographie, patrimoine & langues locales' },
  { id: 'blk-stats', label: 'Chiffres clés sourcés', kind: 'stats', visible: true, archived: false, contentNote: 'Indicateurs avec période, source & niveau de fiabilité' },
  { id: 'blk-services', label: 'Vivre & services de proximité', kind: 'services', visible: true, archived: false, contentNote: 'Démarches, santé, éducation, eau, énergie & contacts' },
  { id: 'blk-economy', label: 'Économie, filières & opportunités', kind: 'economy', visible: true, archived: false, contentNote: 'Producteurs, artisans, marchés & investissements' },
  { id: 'blk-projects', label: 'Projets, besoins & preuves', kind: 'projects', visible: true, archived: false, contentNote: 'Cycle 8 étapes, budgets & preuves vérifiables' },
  { id: 'blk-agenda', label: 'Agenda, actualités & médias', kind: 'agenda', visible: true, archived: false, contentNote: 'Événements, communiqués, galerie, WebTV/WebRadio' },
  { id: 'blk-docs', label: 'Documents & gouvernance officielle', kind: 'documents', visible: true, archived: false, contentNote: 'Arrêtés, budgets publiables & rapports habilités' },
  { id: 'blk-ad', label: 'Espace sponsorisé identifié', kind: 'sponsored', visible: true, archived: false, contentNote: 'Badge Publicité / Sponsorisé obligatoire' },
];

interface NenyoPreconfiguredPortalEditorProps {
  territoryId: string;
  territoryName: string;
  territoryLevel?: string;
}

export const NenyoPreconfiguredPortalEditor: React.FC<NenyoPreconfiguredPortalEditorProps> = ({
  territoryId,
  territoryName,
  territoryLevel = 'commune',
}) => {
  const cacheKey = `nenyo_v31_blueprint_${territoryId}`;
  const [blocks, setBlocks] = useState<PortalBlock[]>(() => readLocalCache<PortalBlock[]>(cacheKey) || DEFAULT_BLOCKS);
  const [version, setVersion] = useState(1);
  const [origin, setOrigin] = useState<DataOriginState>('demo_seed');
  const [msg, setMsg] = useState<string | null>(null);
  const themeCacheKey = `nenyo_v36_theme_${territoryId}`;
  const [themePreset, setThemePreset] = useState<'institutionnel' | 'nature' | 'moderne' | 'traditionnel' | 'festival'>(
    () => readLocalCache<{ preset: 'institutionnel' | 'nature' | 'moderne' | 'traditionnel' | 'festival' }>(themeCacheKey)?.preset || 'institutionnel'
  );
  const [primaryColor, setPrimaryColor] = useState<string>(
    () => readLocalCache<{ primary: string }>(themeCacheKey)?.primary || '#3730a3'
  );
  const [accentColor, setAccentColor] = useState<string>(
    () => readLocalCache<{ accent: string }>(themeCacheKey)?.accent || '#059669'
  );
  const [fontFamily, setFontFamily] = useState<string>(
    () => readLocalCache<{ font: string }>(themeCacheKey)?.font || 'Inter'
  );
  const [logoUrl, setLogoUrl] = useState<string>(
    () => readLocalCache<{ logoUrl: string }>(themeCacheKey)?.logoUrl || ''
  );
  const [customCss, setCustomCss] = useState<string>(
    () => readLocalCache<{ customCss: string }>(themeCacheKey)?.customCss || ''
  );

  const commit = (next: PortalBlock[]) => {
    setBlocks(next);
    writeLocalCache(cacheKey, next);
    setOrigin('local_saved');
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    commit(copy);
  };

  const toggleVis = (id: string) => commit(blocks.map((b) => (b.id === id ? { ...b, visible: !b.visible } : b)));
  const duplicate = (b: PortalBlock) => {
    const clone: PortalBlock = { ...b, id: `${b.id}-copy-${Date.now()}`, label: `${b.label} (copie)` };
    commit([...blocks, clone]);
  };
  const archive = (id: string) => commit(blocks.map((b) => (b.id === id ? { ...b, archived: true, visible: false } : b)));
  const restore = (id: string) => commit(blocks.map((b) => (b.id === id ? { ...b, archived: false, visible: true } : b)));

  const saveBlueprint = async () => {
    const nextVer = version + 1;
    writeLocalCache(themeCacheKey, { preset: themePreset, primary: primaryColor, accent: accentColor, font: fontFamily, logoUrl, customCss });
    const payload = {
      territory_id: territoryId,
      territory_level: territoryLevel,
      version: nextVer,
      blocks_json: blocks,
      theme_json: { preset: themePreset, primary: primaryColor, accent: accentColor, font: fontFamily, logoUrl, customCss },
      workflow_status: 'published',
      updated_at: new Date().toISOString(),
    };
    const res = await persistToSupabaseTable('nenyo_portal_blueprints', payload, 'POST');
    if (res.ok) {
      setOrigin('server_live');
      window.dispatchEvent(new CustomEvent('nenyo:blueprint-updated', { detail: { territoryId } }));
    setMsg(`Kit éditorial v${nextVer} publié pour ${territoryName}.`);
    } else {
      void enqueueOfflineMutation('nenyo_portal_blueprints', 'INSERT', payload);
      setOrigin('pending_sync');
      setMsg(`Kit éditorial v${nextVer} mis en file de synchronisation.`);
    }
    setVersion(nextVer);
  };

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <div>
          <div className="v6-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <LayoutTemplate size={13} /> PRECONFIGURED ECOSYSTEM ENGINE · {territoryName.toUpperCase()} (v{version})
          </div>
          <h3 className="v6-h3">Modifier, masquer, réordonner, dupliquer, archiver &amp; restaurer</h3>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <DataOriginBadge state={origin} />
          <button type="button" className="v6-btn-primary" style={{ fontSize: '0.72rem', padding: '5px 12px' }} onClick={() => void saveBlueprint()}>
            <Save size={12} /> Publier v{version + 1}
          </button>
        </div>
      </div>

      {msg && <div style={{ marginBottom: 8, padding: '6px 10px', borderRadius: 8, background: '#f0fdf4', color: '#166534', fontSize: '0.75rem' }}>{msg}</div>}

      {/* V4.0 Module 22 — Personnalisation graphique no-code par niveau */}
      <div style={{ marginTop: 14, padding: 12, borderRadius: 12, border: '1px solid #e2e8f0', background: '#f8fafc', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: 700, color: '#475569', marginBottom: 4 }}>Thème prédéfini (5 V4.0)</label>
          <select
            value={themePreset}
            onChange={(e) => {
              const p = e.target.value as 'institutionnel' | 'nature' | 'moderne' | 'traditionnel' | 'festival';
              setThemePreset(p);
              const presets = {
                institutionnel: ['#3730a3', '#059669'],
                nature: ['#0f766e', '#16a34a'],
                moderne: ['#0f172a', '#2563eb'],
                traditionnel: ['#92400e', '#b45309'],
                festival: ['#7c3aed', '#ea580c'],
              };
              setPrimaryColor(presets[p][0]);
              setAccentColor(presets[p][1]);
            }}
            style={{ width: '100%', padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.76rem' }}
          >
            <option value="institutionnel">Institutionnel</option>
            <option value="nature">Nature &amp; Terroir</option>
            <option value="moderne">Moderne Souverain</option>
            <option value="traditionnel">Traditionnel</option>
            <option value="festival">Festival &amp; Culture</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: 700, color: '#475569', marginBottom: 4 }}>Police Google Fonts</label>
          <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.76rem' }}>
            <option value="Inter">Inter (UI nette)</option>
            <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
            <option value="DM Sans">DM Sans</option>
            <option value="Merriweather">Merriweather (Éditorial)</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: 700, color: '#475569', marginBottom: 4 }}>Couleurs (Primaire / Accent)</label>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} aria-label="Couleur primaire" style={{ width: 34, height: 30, border: 'none', background: 'none', cursor: 'pointer' }} />
            <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} aria-label="Couleur accent" style={{ width: 34, height: 30, border: 'none', background: 'none', cursor: 'pointer' }} />
            <span style={{ fontSize: '0.68rem', color: '#475569', fontFamily: 'monospace' }}>{primaryColor}</span>
          </div>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: 700, color: '#475569', marginBottom: 4 }}>Logo / Favicon URL (niveau)</label>
          <input type="url" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="https://.../logo.png" style={{ width: '100%', padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.74rem' }} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: 700, color: '#475569', marginBottom: 4 }}>CSS personnalisé du niveau (avancé)</label>
          <textarea value={customCss} onChange={(e) => setCustomCss(e.target.value)} rows={2} placeholder=".ns-portal-hero { border-radius: 18px; }" style={{ width: '100%', padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.72rem', fontFamily: 'monospace' }} />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 12 }}>
        {blocks.map((b, idx) => (
          <div key={b.id} style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #e2e8f0', background: b.archived ? '#f8fafc' : b.visible ? '#fff' : '#fefce8', opacity: b.archived ? 0.65 : 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div>
              <strong style={{ fontSize: '0.8rem' }}>{idx + 1}. {b.label}</strong>
              <div style={{ fontSize: '0.69rem', color: '#64748b' }}>{b.contentNote}{b.archived ? ' · Archivé' : !b.visible ? ' · Masqué' : ''}</div>
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              <button type="button" className="v6-btn-ghost" style={{ padding: '4px 6px' }} onClick={() => move(idx, -1)} aria-label="Monter"><ArrowUp size={13} /></button>
              <button type="button" className="v6-btn-ghost" style={{ padding: '4px 6px' }} onClick={() => move(idx, 1)} aria-label="Descendre"><ArrowDown size={13} /></button>
              {!b.archived ? (
                <>
                  <button type="button" className="v6-btn-ghost" style={{ padding: '4px 6px' }} onClick={() => toggleVis(b.id)} aria-label="Masquer/Afficher">{b.visible ? <EyeOff size={13} /> : <Eye size={13} />}</button>
                  <button type="button" className="v6-btn-ghost" style={{ padding: '4px 6px' }} onClick={() => duplicate(b)} aria-label="Dupliquer"><Copy size={13} /></button>
                  <button type="button" className="v6-btn-ghost" style={{ padding: '4px 6px', color: '#991b1b' }} onClick={() => archive(b.id)} aria-label="Archiver"><Trash2 size={13} /></button>
                </>
              ) : (
                <button type="button" className="v6-btn-ghost" style={{ padding: '4px 8px', color: '#166534', fontSize: '0.7rem' }} onClick={() => restore(b.id)}><RotateCcw size={12} /> Restaurer</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
