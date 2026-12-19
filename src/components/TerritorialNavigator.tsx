import React, { useMemo, useState } from 'react';
import { ChevronRight, Globe2, Layers, MapPin, ShieldCheck, CheckCircle2, Sparkles } from 'lucide-react';
import { LifecycleStatus, TerritoryNode } from '../types/nenyo';
import { TERRITORY_SCHEMAS } from '../data/v3TerritorialBackbone';
import { formatFcfa } from '../services/cryptoEngine';

interface Props {
  nodes: TerritoryNode[];
  selectedNodeId: string;
  currency: string;
  onSelectNode: (nodeId: string) => void;
  onActivateNode: (nodeId: string) => void;
}

const STATUS_STYLE: Record<LifecycleStatus, { badge: string; label: string }> = {
  ACTIVE: { badge: 'badge-emerald', label: 'ACTIVE (Opérationnel)' },
  PILOT: { badge: 'badge-orange', label: 'PILOT' },
  STAGING: { badge: 'badge-violet', label: 'STAGING (Pré-câblé)' },
  PLANNED: { badge: 'badge-violet', label: 'PLANNED (En attente)' },
};

export const TerritorialNavigator: React.FC<Props> = ({
  nodes,
  selectedNodeId,
  currency,
  onSelectNode,
  onActivateNode,
}) => {
  const [viewScope, setViewScope] = useState<'danyi' | 'plateaux' | 'togo' | 'africa'>('danyi');

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || nodes.find((n) => n.id === 'node-danyi') || nodes[0],
    [nodes, selectedNodeId]
  );

  // Fil d'Ariane ascendant (Breadcrumb)
  const breadcrumbs = useMemo(() => {
    const chain: TerritoryNode[] = [];
    let curr: TerritoryNode | undefined = selectedNode;
    while (curr) {
      chain.unshift(curr);
      curr = curr.parentId ? nodes.find((n) => n.id === curr!.parentId) : undefined;
    }
    return chain;
  }, [nodes, selectedNode]);

  // Enfants directs du nœud sélectionné
  const children = useMemo(
    () => nodes.filter((n) => n.parentId === selectedNode.id),
    [nodes, selectedNode]
  );

  // Agrégation ascendante (Closure Rollup) sur les descendants actifs
  const rollup = useMemo(() => {
    const prefix = `${selectedNode.ltreePath}.`;
    const descendants = nodes.filter((n) => n.ltreePath.startsWith(prefix));
    const activeDesc = descendants.filter((n) => n.lifecycleStatus === 'ACTIVE');
    return {
      totalSubNodes: descendants.length,
      activeSubNodes: activeDesc.length,
      population: selectedNode.population,
      budget: selectedNode.budgetFcfa,
      projects: selectedNode.projectsCount,
      proofs: selectedNode.proofsCount,
    };
  }, [nodes, selectedNode]);

  const danyiCommunes = nodes.filter((n) => n.parentId === 'node-danyi');
  const plateauxPrefectures = nodes.filter((n) => n.parentId === 'node-tg-plateaux');
  const togoRegions = nodes.filter((n) => n.parentId === 'node-tg');

  return (
    <div className="card card-highlight" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* En-tête Ossature Territoriale */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-emerald">
              <Layers size={12} /> Ossature Territoriale Polymorphe (ltree + PostGIS)
            </span>
            <span className="badge badge-orange">Focus 100 % Opérationnel : Préfecture de Danyi</span>
          </div>
          <h2 style={{ fontSize: '1.22rem', marginTop: 8 }}>
            Navigateur Hiérarchique Souverain &amp; Sous-Sites Territoriaux
          </h2>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            className={`btn ${viewScope === 'danyi' ? 'btn-emerald' : 'btn-ghost'}`}
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
            onClick={() => {
              setViewScope('danyi');
              onSelectNode('node-danyi');
            }}
          >
            1A. Danyi (ACTIVE)
          </button>
          <button
            className={`btn ${viewScope === 'plateaux' ? 'btn-violet' : 'btn-ghost'}`}
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
            onClick={() => {
              setViewScope('plateaux');
              onSelectNode('node-tg-plateaux');
            }}
          >
            1B. Plateaux (12 Préf.)
          </button>
          <button
            className={`btn ${viewScope === 'togo' ? 'btn-violet' : 'btn-ghost'}`}
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
            onClick={() => {
              setViewScope('togo');
              onSelectNode('node-tg');
            }}
          >
            2. Togo (5 Régions)
          </button>
          <button
            className={`btn ${viewScope === 'africa' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
            onClick={() => setViewScope('africa')}
          >
            3. Afrique &amp; Mali (Schémas)
          </button>
        </div>
      </div>

      {/* Fil d'Ariane + Route Sous-site + Chemin ltree */}
      {viewScope !== 'africa' && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            background: 'rgba(13,13,43,0.72)',
            border: '1px solid var(--nenyo-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6, fontSize: '0.82rem' }}>
            {breadcrumbs.map((b, idx) => (
              <React.Fragment key={b.id}>
                <button
                  onClick={() => onSelectNode(b.id)}
                  style={{
                    background: b.id === selectedNode.id ? 'rgba(0,150,110,0.28)' : 'transparent',
                    border: '1px solid var(--nenyo-border)',
                    color: '#F4F7FF',
                    borderRadius: 8,
                    padding: '4px 9px',
                    cursor: 'pointer',
                    fontWeight: b.id === selectedNode.id ? 700 : 500,
                    fontSize: '0.78rem',
                  }}
                >
                  {b.levelLabel} : {b.name}
                </button>
                {idx < breadcrumbs.length - 1 && <ChevronRight size={14} color="#A5B4D4" />}
              </React.Fragment>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: '0.76rem', color: 'var(--nenyo-muted)', alignItems: 'center' }}>
            <span>
              Sous-site : <strong className="mono" style={{ color: 'var(--nenyo-emerald)' }}>nenyo.africa{selectedNode.subsiteRoute}</strong>
            </span>
            <span>
              Chemin PostgreSQL <code className="mono">ltree</code> : <strong className="mono" style={{ color: 'var(--nenyo-violet-deep)' }}>{selectedNode.ltreePath}</strong>
            </span>
            <span>
              Cellule : <strong className="mono">{selectedNode.cellId}</strong>
            </span>
            <span className={`badge ${STATUS_STYLE[selectedNode.lifecycleStatus].badge}`}>
              {STATUS_STYLE[selectedNode.lifecycleStatus].label}
            </span>
          </div>

          {/* Agrégation ascendante (KPI Rollup du nœud courant) */}
          <div className="grid-4" style={{ marginTop: 4 }}>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.03)' }}>
              <div className="kpi-label">Population ({selectedNode.levelLabel})</div>
              <div style={{ fontSize: '1.08rem', fontWeight: 800 }}>{rollup.population.toLocaleString('fr-FR')}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--nenyo-muted)' }}>
                {selectedNode.chiefTown ? `Chef-lieu : ${selectedNode.chiefTown}` : `${rollup.activeSubNodes}/${rollup.totalSubNodes} nœuds actifs`}
              </div>
            </div>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.03)' }}>
              <div className="kpi-label">Budget Consolidé</div>
              <div style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--nenyo-emerald)' }}>
                {rollup.budget > 0 ? formatFcfa(rollup.budget, currency) : 'En pré-câblage'}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--nenyo-muted)' }}>Agrégation closure table</div>
            </div>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.03)' }}>
              <div className="kpi-label">Scorecard Transparence</div>
              <div style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--nenyo-orange)' }}>
                {selectedNode.scorecard > 0 ? `${selectedNode.scorecard}/100` : '—'}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--nenyo-muted)' }}>
                {rollup.projects} projets • {rollup.proofs} preuves 3-nœuds
              </div>
            </div>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.03)' }}>
              <div className="kpi-label">Action Territoriale</div>
              {selectedNode.lifecycleStatus === 'ACTIVE' ? (
                <div style={{ fontSize: '0.82rem', color: 'var(--nenyo-emerald)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
                  <CheckCircle2 size={15} /> Sous-site 100 % ouvert
                </div>
              ) : (
                <button
                  className="btn btn-emerald"
                  style={{ padding: '5px 10px', fontSize: '0.75rem', marginTop: 4 }}
                  onClick={() => onActivateNode(selectedNode.id)}
                >
                  <Sparkles size={13} /> Activer ce territoire
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Vue 1A : Préfecture de Danyi complète (2 Communes -> 6 Cantons -> Villages) */}
      {viewScope === 'danyi' && (
        <div className="grid-2">
          {danyiCommunes.map((commune) => {
            const cantons = nodes.filter((n) => n.parentId === commune.id);
            const isSelectedCommune = selectedNode.id === commune.id;
            return (
              <div
                key={commune.id}
                style={{
                  padding: 14,
                  borderRadius: 14,
                  background: isSelectedCommune ? 'rgba(0,150,110,0.18)' : 'var(--nenyo-surface-soft)',
                  border: isSelectedCommune ? '1px solid #00966E' : '1px solid var(--nenyo-border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <button
                    onClick={() => onSelectNode(commune.id)}
                    style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 800, fontSize: '1rem', cursor: 'pointer', textAlign: 'left' }}
                  >
                    🏛️ {commune.name}
                  </button>
                  <span className="badge badge-emerald">Score {commune.scorecard}/100</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--nenyo-muted)', marginTop: 3 }}>
                  Chef-lieu : <strong style={{ color: '#F4F7FF' }}>{commune.chiefTown}</strong> • {commune.population.toLocaleString('fr-FR')} hab. • {commune.villagesCount} villages
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                  {cantons.map((canton) => {
                    const subVillages = nodes.filter((n) => n.parentId === canton.id);
                    const isSelectedCanton = selectedNode.id === canton.id;
                    return (
                      <div
                        key={canton.id}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 10,
                          background: isSelectedCanton ? 'rgba(142,45,226,0.22)' : 'rgba(255,255,255,0.03)',
                          border: isSelectedCanton ? '1px solid #8E2DE2' : '1px solid rgba(255,255,255,0.06)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <button
                            onClick={() => onSelectNode(canton.id)}
                            style={{ background: 'none', border: 'none', color: '#F4F7FF', fontWeight: 700, fontSize: '0.86rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}
                          >
                            <MapPin size={13} color="#FF8C61" /> {canton.name}
                          </button>
                          <span style={{ fontSize: '0.74rem', color: 'var(--nenyo-emerald)', fontWeight: 700 }}>
                            {canton.villagesCount} villages • {canton.scorecard}/100
                          </span>
                        </div>
                        {canton.villagesList && (
                          <div style={{ fontSize: '0.73rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>
                            Villages : {canton.villagesList.join(' • ')}
                          </div>
                        )}
                        {subVillages.length > 0 && (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                            {subVillages.map((v) => (
                              <button
                                key={v.id}
                                className={`btn ${selectedNode.id === v.id ? 'btn-primary' : 'btn-ghost'}`}
                                style={{ padding: '3px 8px', fontSize: '0.72rem' }}
                                onClick={() => onSelectNode(v.id)}
                              >
                                📍 Sous-site : {v.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Vue 1B : Région des Plateaux (12 Préfectures) */}
      {viewScope === 'plateaux' && (
        <div className="grid-3">
          {plateauxPrefectures.map((pref) => (
            <div
              key={pref.id}
              onClick={() => onSelectNode(pref.id)}
              style={{
                padding: 12,
                borderRadius: 12,
                cursor: 'pointer',
                background: pref.lifecycleStatus === 'ACTIVE' ? 'rgba(0,150,110,0.18)' : 'var(--nenyo-surface-soft)',
                border: pref.lifecycleStatus === 'ACTIVE' ? '1px solid #00966E' : '1px solid var(--nenyo-border)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: '0.88rem' }}>{pref.name}</strong>
                <span className={`badge ${STATUS_STYLE[pref.lifecycleStatus].badge}`} style={{ fontSize: '0.68rem' }}>
                  {pref.lifecycleStatus}
                </span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>
                Chef-lieu : {pref.chiefTown} • {pref.population.toLocaleString('fr-FR')} hab.
              </div>
              <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--nenyo-violet-deep)', marginTop: 4 }}>
                {pref.subsiteRoute}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Vue 2 : Togo National (5 Régions) */}
      {viewScope === 'togo' && (
        <div className="grid-3">
          {togoRegions.map((reg) => (
            <div
              key={reg.id}
              onClick={() => onSelectNode(reg.id)}
              style={{
                padding: 12,
                borderRadius: 12,
                cursor: 'pointer',
                background: reg.lifecycleStatus === 'PILOT' || reg.lifecycleStatus === 'ACTIVE' ? 'rgba(255,107,53,0.16)' : 'var(--nenyo-surface-soft)',
                border: '1px solid var(--nenyo-border)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{reg.name}</strong>
                <span className={`badge ${STATUS_STYLE[reg.lifecycleStatus].badge}`}>{reg.lifecycleStatus}</span>
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>
                Chef-lieu : {reg.chiefTown} • {reg.population.toLocaleString('fr-FR')} hab.
              </div>
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--nenyo-emerald)', marginTop: 4 }}>
                {reg.ltreePath}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Vue 3 : Grammaires Territoriales Polymorphes (Afrique de l'Ouest & Continent) */}
      {viewScope === 'africa' && (
        <div className="grid-3">
          {TERRITORY_SCHEMAS.map((sc) => (
            <div
              key={sc.countryCode}
              style={{
                padding: 14,
                borderRadius: 14,
                background: sc.countryCode === 'TG' ? 'rgba(0,150,110,0.18)' : 'rgba(13,13,43,0.68)',
                border: sc.countryCode === 'TG' ? '1px solid #00966E' : '1px solid var(--nenyo-border)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong>
                  {sc.flag} {sc.countryName} ({sc.countryCode})
                </strong>
                <span className={`badge ${STATUS_STYLE[sc.lifecycleStatus].badge}`}>{sc.lifecycleStatus}</span>
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-emerald)', marginTop: 6, fontWeight: 600 }}>
                {sc.levels.join(' → ')}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--nenyo-text-secondary)', marginTop: 6 }}>{sc.adminSummary}</div>
              <div style={{ fontSize: '0.71rem', color: 'var(--nenyo-muted)', marginTop: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                <ShieldCheck size={12} color="#D8B4FE" /> {sc.cnpdAuthority}
              </div>
              <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--nenyo-orange)', marginTop: 4 }}>
                <Globe2 size={11} style={{ display: 'inline', marginRight: 4 }} />
                {sc.cellId} • {sc.phaseLabel}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Enfants directs si drill-down dans un sous-nœud */}
      {viewScope !== 'africa' && viewScope !== 'danyi' && children.length > 0 && (
        <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-muted)' }}>
          Cliquez sur un territoire ci-dessus ou dans le fil d’Ariane pour inspecter son sous-site souverain et son chemin <code className="mono">ltree</code>.
        </div>
      )}
    </div>
  );
};
