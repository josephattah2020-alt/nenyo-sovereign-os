import React, { useMemo, useState } from 'react';
import { Layers, ShieldCheck, CheckCircle2, Sparkles } from 'lucide-react';
import {
  COMMERCE_TEMPLATES,
  MANDATORY_UI_STATES,
  MASTER_LAYOUTS,
  NENYO_DESIGN_TOKENS_V2,
  RESPONSIVE_BREAKPOINTS_PX,
  TERRITORIAL_TEMPLATES,
  VERTICAL_REGISTRY,
} from '../../architecture/referentielV2';
import { ContentTrustBadge } from './ContentTrustBadge';

type ExplorerTab = 'layouts' | 'territories' | 'commerce' | 'verticals' | 'tokens';

export const ReferentielLayoutExplorer: React.FC = () => {
  const [tab, setTab] = useState<ExplorerTab>('layouts');
  const [waveFilter, setWaveFilter] = useState<'all' | '1' | '2' | '3'>('all');

  const filteredLayouts = useMemo(
    () => MASTER_LAYOUTS.filter((item) => waveFilter === 'all' || String(item.wave) === waveFilter),
    [waveFilter]
  );

  const filteredTerritories = useMemo(
    () => TERRITORIAL_TEMPLATES.filter((item) => waveFilter === 'all' || String(item.wave) === waveFilter),
    [waveFilter]
  );

  const filteredCommerce = useMemo(
    () => COMMERCE_TEMPLATES.filter((item) => waveFilter === 'all' || String(item.wave) === waveFilter),
    [waveFilter]
  );

  const filteredVerticals = useMemo(
    () => VERTICAL_REGISTRY.filter((item) => waveFilter === 'all' || String(item.wave) === waveFilter),
    [waveFilter]
  );

  const counts = {
    integrated: MASTER_LAYOUTS.filter((l) => l.maturity === 'INTEGRATED').length,
    wave1: MASTER_LAYOUTS.filter((l) => l.wave === 1).length,
    verticalsIntegrated: VERTICAL_REGISTRY.filter((v) => v.maturity === 'INTEGRATED').length,
  };

  return (
    <section className="v25-ref-shell" aria-label="Référentiel Maître des Layouts V2.0">
      <div className="v25-ref-head">
        <div>
          <span className="v24-tier-pill">
            <Layers size={12} /> Référentiel Maître V2.0 · 20 décembre 2026
          </span>
          <h2>Cartographie réelle des Layouts, Templates &amp; Verticales</h2>
          <p className="v25-ref-sub">
            Statuts honnêtes issus du code actif : {counts.integrated}/{MASTER_LAYOUTS.length} layouts intégrés, {counts.verticalsIntegrated}/{VERTICAL_REGISTRY.length} verticales intégrées, {counts.wave1} layouts en Vague 1.
          </p>
        </div>
        <ContentTrustBadge kind="verifie" labelOverride="Audit code V25.0" />
      </div>

      <div className="v25-ref-controls">
        <div className="v25-ref-tabs" role="tablist" aria-label="Sections du référentiel">
          {[
            { id: 'layouts', label: `Layouts (${MASTER_LAYOUTS.length})` },
            { id: 'territories', label: `TER (${TERRITORIAL_TEMPLATES.length})` },
            { id: 'commerce', label: `MK (${COMMERCE_TEMPLATES.length})` },
            { id: 'verticals', label: `Verticales (${VERTICAL_REGISTRY.length})` },
            { id: 'tokens', label: 'Tokens & États UI' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`v25-ref-tab ${tab === item.id ? 'active' : ''}`}
              onClick={() => setTab(item.id as ExplorerTab)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab !== 'tokens' && (
          <div className="v25-wave-filters" aria-label="Filtrer par vague">
            {(['all', '1', '2', '3'] as const).map((w) => (
              <button
                key={w}
                type="button"
                className={`v25-wave-pill ${waveFilter === w ? 'active' : ''}`}
                onClick={() => setWaveFilter(w)}
              >
                {w === 'all' ? 'Toutes vagues' : `Vague ${w}`}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'layouts' && (
        <div className="v25-ref-grid">
          {filteredLayouts.map((lay) => (
            <article key={lay.id} className="v25-ref-card">
              <div className="v25-ref-card-top">
                <span className="v25-code-badge">{lay.id}</span>
                <span className={`v25-maturity-badge mat-${lay.maturity.toLowerCase().replace(/\s+/g, '-')}`}>
                  {lay.maturity}
                </span>
              </div>
              <h3>{lay.name}</h3>
              <p>{lay.purpose}</p>
              <div className="v25-ref-meta">
                <span>Vague {lay.wave}</span>
                <code>{lay.componentPath}</code>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'territories' && (
        <div className="v25-ref-grid">
          {filteredTerritories.map((t) => (
            <article key={t.code} className="v25-ref-card">
              <div className="v25-ref-card-top">
                <span className="v25-code-badge">{t.code}</span>
                <span className={`v25-maturity-badge mat-${t.maturity.toLowerCase().replace(/\s+/g, '-')}`}>
                  {t.maturity}
                </span>
              </div>
              <h3>{t.name}</h3>
              <div className="v25-ref-meta">
                <span>Layout parent : {t.layoutId}</span>
                <span>Vague {t.wave}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'commerce' && (
        <div className="v25-ref-grid">
          {filteredCommerce.map((m) => (
            <article key={m.code} className="v25-ref-card">
              <div className="v25-ref-card-top">
                <span className="v25-code-badge">{m.code}</span>
                <span className={`v25-maturity-badge mat-${m.maturity.toLowerCase().replace(/\s+/g, '-')}`}>
                  {m.maturity}
                </span>
              </div>
              <h3>{m.name}</h3>
              <div className="v25-ref-meta">
                <span>Layout parent : {m.layoutId}</span>
                <span>Vague {m.wave}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'verticals' && (
        <div className="v25-ref-grid">
          {filteredVerticals.map((v) => (
            <article key={v.id} className="v25-ref-card">
              <div className="v25-ref-card-top">
                <span className="v25-code-badge">{v.id}</span>
                <span className={`v25-maturity-badge mat-${v.maturity.toLowerCase().replace(/\s+/g, '-')}`}>
                  {v.maturity}
                </span>
              </div>
              <h3>{v.name}</h3>
              <div className="v25-ref-meta">
                <span>Vague {v.wave}</span>
                <span>{v.workspace ? 'Module actif' : 'Planifié'}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'tokens' && (
        <div className="v25-tokens-panel">
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={15} /> Tokens sémantiques résolus (WCAG 2.2 AA)
            </h3>
            <div className="v25-swatch-grid">
              {[
                ['brand.primary', NENYO_DESIGN_TOKENS_V2.brandPrimary],
                ['brand.secondary', NENYO_DESIGN_TOKENS_V2.brandSecondary],
                ['accent.action', NENYO_DESIGN_TOKENS_V2.accentAction],
                ['semantic.positive', NENYO_DESIGN_TOKENS_V2.semanticPositive],
                ['semantic.warning', NENYO_DESIGN_TOKENS_V2.semanticWarning],
                ['semantic.danger', NENYO_DESIGN_TOKENS_V2.semanticDanger],
                ['semantic.info', NENYO_DESIGN_TOKENS_V2.semanticInfo],
                ['surface.dark', NENYO_DESIGN_TOKENS_V2.surfaceDark],
              ].map(([name, hex]) => (
                <div key={name} className="v25-swatch">
                  <span className="v25-swatch-dot" style={{ background: hex }} />
                  <div>
                    <strong>{name}</strong>
                    <small>{hex}</small>
                  </div>
                </div>
              ))}
            </div>
            <p className="v25-ref-sub" style={{ marginTop: 10 }}>
              Largeurs responsives : {RESPONSIVE_BREAKPOINTS_PX.join(' / ')} px.
            </p>
          </div>

          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={15} /> 12 états UI obligatoires
            </h3>
            <ul className="v25-states-list">
              {MANDATORY_UI_STATES.map((st) => (
                <li key={st.id}>
                  <CheckCircle2 size={13} /> <span>{st.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
};
