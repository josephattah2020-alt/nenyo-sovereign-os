import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  FileJson,
  Globe2,
  MapPin,
  Printer,
  ShieldCheck,
  TrendingUp,
  Truck,
  UserPlus,
} from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { DirectoryEntry } from '../../data/nenyoEcosystemSeedData';

interface V4RoleWorkspacesPanelProps {
  territoryName: string;
  directoryItems: DirectoryEntry[];
}

interface DeliveryMission {
  id: string;
  trackingCode: string;
  route: string;
  mode: 'Moto locale' | 'Bus / Fret' | 'DHL / FedEx';
  cargo: string;
  status: 'en_attente' | 'acceptee' | 'en_transit' | 'livree';
  feeXof: number;
}

interface TreeNodeItem {
  id: string;
  name: string;
  generation: 1 | 2 | 3;
  role: string;
  village: string;
  parentId: string;
  validated: boolean;
}

const MISSIONS_KEY = 'nenyo_v275_delivery_missions';
const TREE_KEY = 'nenyo_v275_genealogy_nodes';

const DEFAULT_MISSIONS: DeliveryMission[] = [
  {
    id: 'm1',
    trackingCode: 'NNY-TRK-2026-014',
    route: 'Danyi-Apéyémé → Lomé (Port)',
    mode: 'Bus / Fret',
    cargo: '2 sacs café robusta (50 kg)',
    status: 'en_attente',
    feeXof: 8500,
  },
  {
    id: 'm2',
    trackingCode: 'NNY-TRK-2026-019',
    route: 'Danyi-Dzogbégan → Kpalimé',
    mode: 'Moto locale',
    cargo: 'Miel & produits maraîchers (12 kg)',
    status: 'en_transit',
    feeXof: 3000,
  },
  {
    id: 'm3',
    trackingCode: 'NNY-TRK-2026-022',
    route: 'Lomé → Paris (Diaspora)',
    mode: 'DHL / FedEx',
    cargo: 'Coffret artisanat & cacao torréfié (3 kg)',
    status: 'acceptee',
    feeXof: 42000,
  },
];

const DEFAULT_TREE: TreeNodeItem[] = [
  { id: 't1', name: 'Ancêtre Fondateur (Exemple)', generation: 1, role: 'Aïeul', village: 'Danyi-Wétropé', parentId: '', validated: true },
  { id: 't2', name: 'Branche Aînée', generation: 2, role: 'Parent', village: 'Danyi-Wétropé', parentId: 't1', validated: true },
  { id: 't3', name: 'Branche Diaspora', generation: 2, role: 'Parent', village: 'Lomé / Paris', parentId: 't1', validated: false },
  { id: 't4', name: 'Descendant (Génération 3)', generation: 3, role: 'Enfant', village: 'Danyi-Apéyémé', parentId: 't2', validated: false },
];

export const V4RoleWorkspacesPanel: React.FC<V4RoleWorkspacesPanelProps> = ({
  territoryName,
  directoryItems,
}) => {
  const [roleTab, setRoleTab] = useState<'genealogie' | 'diaspora_map' | 'transporteur' | 'investisseur' | 'chercheur'>('diaspora_map');

  // Genealogy state (persisted via dataRepository cache)
  const [nodes, setNodes] = useState<TreeNodeItem[]>(
    () => readLocalCache<TreeNodeItem[]>(TREE_KEY) || DEFAULT_TREE
  );
  const [nodeName, setNodeName] = useState('');
  const [nodeVillage, setNodeVillage] = useState(territoryName);
  const [nodeGen, setNodeGen] = useState<1 | 2 | 3>(3);
  const [nodeParent, setNodeParent] = useState('t2');
  const [selectedHub, setSelectedHub] = useState<string>('togo');

  const DIASPORA_HUBS = [
    { id: 'togo', label: 'Danyi & Lomé (Togo)', x: 50.5, y: 54, members: 'Cœur du réseau', role: 'Préfecture, 55 villages & DAGL', color: '#ea580c' },
    { id: 'accra', label: 'Accra (Ghana)', x: 48.2, y: 55.5, members: 'Hub CEDEAO', role: 'Commerce frontalier & café/cacao', color: '#4c1d95' },
    { id: 'abidjan', label: 'Abidjan (Côte d’Ivoire)', x: 45.2, y: 55.8, members: 'Hub CEDEAO', role: 'Diaspora étudiante & entrepreneurs', color: '#4c1d95' },
    { id: 'paris', label: 'Paris & France', x: 50.5, y: 27, members: 'Association active', role: 'Parrainage EPP & santé', color: '#059669' },
    { id: 'berlin', label: 'Berlin & Allemagne', x: 54.0, y: 24, members: 'Communauté', role: 'Énergie solaire & ingénierie', color: '#059669' },
    { id: 'london', label: 'Londres (Royaume-Uni)', x: 48.5, y: 23.5, members: 'Réseau pro', role: 'Finance & export', color: '#059669' },
    { id: 'montreal', label: 'Montréal (Canada)', x: 27.5, y: 28, members: 'Antenne Amérique', role: 'Éducation & tech', color: '#2563eb' },
    { id: 'nyc', label: 'New York (États-Unis)', x: 26.0, y: 33, members: 'Antenne Amérique', role: 'Investissement & mécénat', color: '#2563eb' },
  ];
  const activeHub = DIASPORA_HUBS.find((h) => h.id === selectedHub) || DIASPORA_HUBS[0];

  // Carrier missions state
  const [missions, setMissions] = useState<DeliveryMission[]>(
    () => readLocalCache<DeliveryMission[]>(MISSIONS_KEY) || DEFAULT_MISSIONS
  );

  // Investor simulator
  const [capitalXof, setCapitalXof] = useState(500000);
  const [roiRate, setRoiRate] = useState(14);
  const [years, setYears] = useState(3);

  const projectedValue = useMemo(
    () => Math.round(capitalXof * Math.pow(1 + roiRate / 100, years)),
    [capitalXof, roiRate, years]
  );

  const saveNodes = (next: TreeNodeItem[]) => {
    setNodes(next);
    writeLocalCache(TREE_KEY, next);
  };

  const addTreeNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nodeName.trim()) return;
    const item: TreeNodeItem = {
      id: `t-${Date.now()}`,
      name: nodeName.trim(),
      generation: nodeGen,
      role: nodeGen === 1 ? 'Aïeul' : nodeGen === 2 ? 'Parent' : 'Descendant',
      village: nodeVillage.trim() || territoryName,
      parentId: nodeGen === 1 ? '' : nodeParent,
      validated: false,
    };
    saveNodes([...nodes, item]);
    setNodeName('');
  };

  const toggleValidateNode = (id: string) => {
    saveNodes(nodes.map((n) => (n.id === id ? { ...n, validated: !n.validated } : n)));
  };

  const updateMissionStatus = (id: string, status: DeliveryMission['status']) => {
    const next = missions.map((m) => (m.id === id ? { ...m, status } : m));
    setMissions(next);
    writeLocalCache(MISSIONS_KEY, next);
  };

  const downloadBlob = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJson = () => {
    const payload = {
      source: 'NENYO Open Data (export anonymisé)',
      territory: territoryName,
      generatedAt: new Date().toISOString(),
      directoryCount: directoryItems.length,
      entries: directoryItems.map((d) => ({
        category: d.category,
        roleOrSector: d.roleOrSector,
        territory: d.territory,
        city: d.city,
        verified: d.verified,
      })),
    };
    downloadBlob('nenyo-open-data.json', JSON.stringify(payload, null, 2), 'application/json');
  };

  const exportCsv = () => {
    const header = 'category,role_or_sector,territory,city,verified';
    const rows = directoryItems.map(
      (d) =>
        `"${d.category}","${d.roleOrSector.replace(/"/g, '""')}","${d.territory}","${d.city}",${d.verified}`
    );
    downloadBlob('nenyo-open-data.csv', [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  const gen1 = nodes.filter((n) => n.generation === 1);
  const gen2 = nodes.filter((n) => n.generation === 2);
  const gen3 = nodes.filter((n) => n.generation === 3);

  const statusLabel = (s: DeliveryMission['status']) =>
    s === 'en_attente' ? 'En attente' : s === 'acceptee' ? 'Acceptée' : s === 'en_transit' ? 'En transit' : 'Livrée';

  return (
    <div className="v27-panel">
      <div className="v27-chip-row" style={{ marginBottom: 12 }}>
        <button type="button" className={`v27-chip ${roleTab === 'genealogie' ? 'active' : ''}`} onClick={() => setRoleTab('genealogie')}>
          <UserPlus size={12} /> Aperçu généalogie (voir Compte)
        </button>
        <button type="button" className={`v27-chip ${roleTab === 'diaspora_map' ? 'active' : ''}`} onClick={() => setRoleTab('diaspora_map')}>
          <Globe2 size={12} /> Carte Diaspora
        </button>
        <button type="button" className={`v27-chip ${roleTab === 'transporteur' ? 'active' : ''}`} onClick={() => setRoleTab('transporteur')}>
          <Truck size={12} /> Espace Transporteur
        </button>
        <button type="button" className={`v27-chip ${roleTab === 'investisseur' ? 'active' : ''}`} onClick={() => setRoleTab('investisseur')}>
          <TrendingUp size={12} /> Espace Investisseur
        </button>
        <button type="button" className={`v27-chip ${roleTab === 'chercheur' ? 'active' : ''}`} onClick={() => setRoleTab('chercheur')}>
          <Database size={12} /> Chercheur &amp; Open Data
        </button>
      </div>

      {roleTab === 'genealogie' && (
        <div className="v275-tree-wrap">
          <div className="v275-tree-grid">
            {[{ label: 'Génération 1 — Fondateurs', list: gen1 }, { label: 'Génération 2 — Parents', list: gen2 }, { label: 'Génération 3 — Descendants', list: gen3 }].map((grp) => (
              <div key={grp.label} className="v275-gen-col">
                <h4>{grp.label}</h4>
                <div className="v275-gen-nodes">
                  {grp.list.map((n) => (
                    <div key={n.id} className={`v275-node-card ${n.validated ? 'ok' : ''}`}>
                      <strong>{n.name}</strong>
                      <span><MapPin size={11} /> {n.village}</span>
                      <button
                        type="button"
                        className="v273-action-btn"
                        onClick={() => toggleValidateNode(n.id)}
                      >
                        <ShieldCheck size={12} />
                        {n.validated ? 'Validé' : 'Valider (local)'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <form className="v274-comment-form" onSubmit={addTreeNode} style={{ marginTop: 12 }}>
            <strong style={{ fontSize: '0.82rem', color: '#3b0764' }}>Ajouter un membre à l’arbre</strong>
            <div className="v27-two-col">
              <input type="text" required placeholder="Nom complet" value={nodeName} onChange={(e) => setNodeName(e.target.value)} />
              <input type="text" placeholder="Village / Ville" value={nodeVillage} onChange={(e) => setNodeVillage(e.target.value)} />
            </div>
            <div className="v27-two-col">
              <select value={nodeGen} onChange={(e) => setNodeGen(Number(e.target.value) as 1 | 2 | 3)}>
                <option value={1}>Génération 1 (Aïeul)</option>
                <option value={2}>Génération 2 (Parent)</option>
                <option value={3}>Génération 3 (Descendant)</option>
              </select>
              <select value={nodeParent} onChange={(e) => setNodeParent(e.target.value)} disabled={nodeGen === 1}>
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>Parent : {n.name}</option>
                ))}
              </select>
            </div>
            <div className="v27-inv-actions">
              <button type="submit" className="v273-action-btn primary"><UserPlus size={12} /> Ajouter</button>
              <button type="button" className="v273-action-btn" onClick={() => window.print()}><Printer size={12} /> Exporter PDF</button>
            </div>
          </form>
        </div>
      )}

      {roleTab === 'diaspora_map' && (
        <div className="v275-tree-wrap">
          <div style={{ background: '#0f172a', borderRadius: 14, padding: 12, color: '#fff', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: '0.84rem' }}><Globe2 size={14} style={{ display: 'inline', marginRight: 5 }} />Carte mondiale interactive — Diaspora &amp; Corridors</strong>
              <span style={{ fontSize: '0.7rem', color: '#cbd5e1' }}>Touchez un pôle pour voir son rôle</span>
            </div>
            <svg viewBox="0 0 100 72" style={{ width: '100%', height: 'auto', display: 'block', background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)', borderRadius: 10 }}>
              {/* Stylized continents */}
              <path d="M12,18 Q24,10 34,20 L31,38 Q22,42 18,34 Z" fill="#334155" />
              <path d="M26,40 Q35,44 33,62 Q27,66 24,52 Z" fill="#334155" />
              <path d="M44,16 Q56,12 63,22 L58,31 Q47,30 44,24 Z" fill="#334155" />
              <path d="M43,35 Q58,32 62,48 Q56,64 48,62 Q41,49 43,35 Z" fill="#334155" />
              <path d="M63,18 Q84,15 90,34 L76,42 Q66,34 63,18 Z" fill="#334155" />
              {/* Links from Togo/Danyi */}
              {DIASPORA_HUBS.filter((h) => h.id !== 'togo').map((h) => (
                <line
                  key={`ln-${h.id}`}
                  x1={50.5}
                  y1={54}
                  x2={h.x}
                  y2={h.y}
                  stroke={selectedHub === h.id ? '#fb923c' : 'rgba(148,163,184,0.45)'}
                  strokeWidth={selectedHub === h.id ? 0.7 : 0.35}
                  strokeDasharray="1.2 1.2"
                />
              ))}
              {/* Hub pins */}
              {DIASPORA_HUBS.map((h) => (
                <g key={h.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedHub(h.id)}>
                  <circle cx={h.x} cy={h.y} r={selectedHub === h.id ? 3.2 : 2.1} fill={h.color} opacity={0.35} />
                  <circle cx={h.x} cy={h.y} r={selectedHub === h.id ? 1.8 : 1.2} fill={h.color} stroke="#fff" strokeWidth={0.45} />
                </g>
              ))}
            </svg>
            <div style={{ marginTop: 10, background: 'rgba(255,255,255,0.08)', borderRadius: 10, padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{activeHub.label}</div>
                <div style={{ fontSize: '0.76rem', color: '#cbd5e1' }}>{activeHub.role}</div>
              </div>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: activeHub.color }}>{activeHub.members}</span>
            </div>
          </div>
          <div className="v27-chip-row" style={{ marginTop: 8 }}>
            {DIASPORA_HUBS.map((h) => (
              <button key={h.id} type="button" className={`v27-chip ${selectedHub === h.id ? 'active' : ''}`} onClick={() => setSelectedHub(h.id)}>
                {h.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {roleTab === 'transporteur' && (
        <div className="v27-card-grid">
          {missions.map((m) => (
            <article key={m.id} className="v27-dir-card">
              <div className="v27-card-top">
                <span className="v27-cat-tag">{m.mode}</span>
                <span className={`v27-ver-tag ${m.status === 'livree' ? 'ok' : 'sample'}`}>
                  {statusLabel(m.status)}
                </span>
              </div>
              <h3>{m.route}</h3>
              <p className="v27-role">{m.cargo}</p>
              <p className="v27-desc">Suivi : <code>{m.trackingCode}</code> · Tarif indicatif : <strong>{m.feeXof.toLocaleString('fr-FR')} FCFA</strong></p>
              <div className="v273-card-actions">
                {m.status === 'en_attente' && (
                  <button type="button" className="v273-action-btn primary" onClick={() => updateMissionStatus(m.id, 'acceptee')}>Accepter</button>
                )}
                {m.status === 'acceptee' && (
                  <button type="button" className="v273-action-btn primary" onClick={() => updateMissionStatus(m.id, 'en_transit')}>Démarrer transit</button>
                )}
                {m.status === 'en_transit' && (
                  <button type="button" className="v273-action-btn primary" onClick={() => updateMissionStatus(m.id, 'livree')}>
                    <CheckCircle2 size={12} /> Marquer livrée
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {roleTab === 'investisseur' && (
        <div className="v27-invoice-grid">
          <div className="v27-invoice-form">
            <h3 className="v27-subhead"><TrendingUp size={15} /> Simulateur de ROI &amp; Impact ODD</h3>
            <label>
              Capital engagé (FCFA)
              <input type="number" min={10000} step={50000} value={capitalXof} onChange={(e) => setCapitalXof(Number(e.target.value))} />
            </label>
            <div className="v27-two-col">
              <label>
                Rendement annuel estimé (%)
                <input type="number" min={1} max={40} value={roiRate} onChange={(e) => setRoiRate(Number(e.target.value))} />
              </label>
              <label>
                Horizon (ans)
                <input type="number" min={1} max={10} value={years} onChange={(e) => setYears(Number(e.target.value))} />
              </label>
            </div>
            <p className="v27-note">Simulation illustrative (aucun engagement financier ni transaction PSP).</p>
          </div>
          <div className="v27-invoice-preview">
            <div className="v27-inv-head">
              <strong>Portefeuille Investisseur</strong>
              <span>{territoryName}</span>
            </div>
            <div className="v27-inv-body">
              <p><strong>Capital initial :</strong> {capitalXof.toLocaleString('fr-FR')} FCFA</p>
              <p><strong>Plus-value estimée :</strong> {(projectedValue - capitalXof).toLocaleString('fr-FR')} FCFA</p>
              <div className="v27-inv-total">
                <span>Valeur projetée ({years} ans)</span>
                <strong>{projectedValue.toLocaleString('fr-FR')} FCFA</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {roleTab === 'chercheur' && (
        <div className="v27-dir-card">
          <h3 className="v27-subhead"><Database size={15} /> API publique &amp; Exports anonymisés (Chercheurs / ONG)</h3>
          <p className="v27-desc">
            Téléchargez les données publiques anonymisées de l’annuaire ({directoryItems.length} entrées) au format JSON ou CSV, directement utilisables pour vos études territoriales.
          </p>
          <div className="v273-card-actions">
            <button type="button" className="v273-action-btn primary" onClick={exportJson}>
              <FileJson size={12} /> Exporter JSON anonymisé
            </button>
            <button type="button" className="v273-action-btn" onClick={exportCsv}>
              <Download size={12} /> Exporter CSV anonymisé
            </button>
          </div>
          <p className="v27-note" style={{ marginTop: 10 }}>
            Passerelle REST serveur préparée : <code>/functions/v1/nenyo-api-gateway</code>
          </p>
        </div>
      )}
    </div>
  );
};
