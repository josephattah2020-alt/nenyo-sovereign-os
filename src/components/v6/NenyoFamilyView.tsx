import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Download,
  Lock,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  TreePine,
  Users,
} from 'lucide-react';
import { AdministrativeUnit, FamilyMemberNode, FamilyRelationKind } from '../../types/nenyo';

interface NenyoFamilyViewProps {
  units: AdministrativeUnit[];
  members: FamilyMemberNode[];
  onAddMember: (member: FamilyMemberNode) => void;
  onSelectTerritory: (unitId: string) => void;
}

const GENERATION_LABELS: Record<number, string> = {
  1: 'Génération 1 — Ancêtres fondateurs',
  2: 'Génération 2 — Parents, Oncles & Tantes',
  3: 'Génération 3 — Fratrie, Cousins & Conjoints',
  4: 'Génération 4 — Enfants & Descendants',
};

export const NenyoFamilyView: React.FC<NenyoFamilyViewProps> = ({
  units,
  members,
  onAddMember,
  onSelectTerritory,
}) => {
  const [search, setSearch] = useState('');
  const [lineageFilter, setLineageFilter] = useState<'all' | 'paternelle' | 'maternelle' | 'alliance'>('all');
  const [formOpen, setFormOpen] = useState(false);

  const [fullName, setFullName] = useState('');
  const [traditionalName, setTraditionalName] = useState('');
  const [generation, setGeneration] = useState(3);
  const [relationKind, setRelationKind] = useState<FamilyRelationKind>('fratrie');
  const [relationLabel, setRelationLabel] = useState('Frère / Sœur');
  const [lineage, setLineage] = useState<'paternelle' | 'maternelle' | 'alliance'>('paternelle');
  const [parentId, setParentId] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [deathYear, setDeathYear] = useState('');
  const [originUnitId, setOriginUnitId] = useState('tg-danyi-wetrope');
  const [isLiving, setIsLiving] = useState(true);
  const [isMinor, setIsMinor] = useState(false);
  const [biography, setBiography] = useState('');

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (lineageFilter !== 'all' && m.lineage !== lineageFilter) return false;
      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        (m.traditionalName || '').toLowerCase().includes(q) ||
        m.originLocality.toLowerCase().includes(q) ||
        m.relationLabel.toLowerCase().includes(q)
      );
    });
  }, [members, search, lineageFilter]);

  const byGeneration = useMemo(() => {
    const groups: Record<number, FamilyMemberNode[]> = { 1: [], 2: [], 3: [], 4: [] };
    for (const m of filteredMembers) {
      const g = Math.min(4, Math.max(1, m.generation));
      groups[g].push(m);
    }
    return groups;
  }, [filteredMembers]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    const unit = units.find((u) => u.id === originUnitId);
    onAddMember({
      id: `fam-${Date.now().toString(36)}`,
      fullName: fullName.trim(),
      traditionalName: traditionalName.trim() || undefined,
      generation,
      relationKind,
      relationLabel: relationLabel.trim() || relationKind,
      lineage,
      parentId: parentId || undefined,
      birthYear: birthYear.trim() || undefined,
      deathYear: isLiving ? undefined : deathYear.trim() || undefined,
      originUnitId,
      originLocality: unit?.name || 'Préfecture de Danyi',
      isLiving,
      isMinor: isLiving ? isMinor : false,
      privacy: 'prive_famille',
      biography: biography.trim() || 'Fiche familiale ajoutée par le membre.',
      sourceNote: 'Déclaré par la famille (espace privé — non juridique)',
    });
    setFullName('');
    setTraditionalName('');
    setBirthYear('');
    setDeathYear('');
    setBiography('');
    setFormOpen(false);
  };

  const handleExportBooklet = () => {
    const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Livret Généalogique — NENYO FAMILY</title>
<style>body{font-family:system-ui,sans-serif;max-width:820px;margin:24px auto;color:#111827;padding:0 16px}
h1{color:#5B21B6;border-bottom:2px solid #5B21B6;padding-bottom:8px}h2{margin-top:24px;color:#0F766E}
.card{border:1px solid #E5E7EB;border-radius:10px;padding:12px 14px;margin:10px 0}.meta{font-size:12px;color:#4B5563}</style></head>
<body><h1>Livret Généalogique Familial — NENYO FAMILY</h1>
<p class="meta">Document privé exporté depuis NENYO (Propriété d'HorizonXpert). Les filiations déclarées ne constituent pas un acte d'état civil.</p>
${[1, 2, 3, 4]
  .map((g) => {
    const list = members.filter((m) => m.generation === g);
    if (list.length === 0) return '';
    return `<h2>${GENERATION_LABELS[g]}</h2>${list
      .map(
        (m) => `<div class="card"><strong>${m.fullName}${m.traditionalName ? ` (${m.traditionalName})` : ''}</strong> — ${m.relationLabel}
<div class="meta">Lignée ${m.lineage} · Origine : ${m.originLocality}${m.birthYear ? ` · Né(e) : ${m.birthYear}` : ''}${m.deathYear ? ` – ${m.deathYear}` : ''}</div>
<p>${m.biography}</p><div class="meta">Source : ${m.sourceNote}</div></div>`
      )
      .join('')}`;
  })
  .join('')}
</body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'NENYO_Family_Livret_Genealogique.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="v6-card" style={{ borderLeft: '4px solid #5B21B6' }}>
        <div className="v6-row-between">
          <div>
            <div className="v6-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <TreePine size={14} /> NENYO FAMILY · GÉNÉALOGIE & MÉMOIRE FAMILIALE
            </div>
            <h2 className="v6-h2">Arbre généalogique africain multi-lignées</h2>
            <p className="v6-muted" style={{ marginTop: 4 }}>
              Conçu pour les familles étendues : lignées paternelles et maternelles, fratries de différentes unions,
              adoption, ancrage multi-villages et transmission aux générations futures.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="v6-btn v6-btn-primary" onClick={() => setFormOpen((v) => !v)}>
              <Plus size={15} /> Ajouter un membre
            </button>
            <button type="button" className="v6-btn v6-btn-ghost" onClick={handleExportBooklet}>
              <Download size={15} /> Exporter le livret
            </button>
          </div>
        </div>

        <div className="v6-info-banner" style={{ marginTop: 12 }}>
          <Lock size={15} />
          <span>
            <strong>Privé par défaut :</strong> cet arbre est stocké dans votre espace familial. Les personnes vivantes
            et les mineurs bénéficient d’une protection renforcée. Aucune filiation n’est jamais inventée par IA.
          </span>
        </div>
      </div>

      {/* FORMULAIRE D'AJOUT */}
      {formOpen && (
        <form className="v6-card" onSubmit={handleSubmit}>
          <h3 className="v6-h3" style={{ marginBottom: 10 }}>
            Ajouter une fiche individuelle à l’arbre
          </h3>
          <div className="v6-grid-2">
            <div>
              <label className="v6-label">Nom et prénoms *</label>
              <input
                className="v6-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex. Kofi Mensah"
                required
              />
            </div>
            <div>
              <label className="v6-label">Nom traditionnel / familial (optionnel)</label>
              <input
                className="v6-input"
                value={traditionalName}
                onChange={(e) => setTraditionalName(e.target.value)}
                placeholder="Ex. Kofi-Danyi"
              />
            </div>
            <div>
              <label className="v6-label">Génération</label>
              <select className="v6-input" value={generation} onChange={(e) => setGeneration(Number(e.target.value))}>
                <option value={1}>Génération 1 — Ancêtres fondateurs</option>
                <option value={2}>Génération 2 — Parents / Oncles / Tantes</option>
                <option value={3}>Génération 3 — Fratrie / Cousins / Conjoints</option>
                <option value={4}>Génération 4 — Enfants / Petits-enfants</option>
              </select>
            </div>
            <div>
              <label className="v6-label">Type de lien & lignée</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <select
                  className="v6-input"
                  value={relationKind}
                  onChange={(e) => setRelationKind(e.target.value as FamilyRelationKind)}
                >
                  <option value="ancetre">Ancêtre</option>
                  <option value="parent">Parent</option>
                  <option value="conjoint">Conjoint(e)</option>
                  <option value="fratrie">Fratrie</option>
                  <option value="enfant">Enfant</option>
                  <option value="branche_elargie">Famille étendue</option>
                  <option value="adoption">Adoption</option>
                </select>
                <select
                  className="v6-input"
                  value={lineage}
                  onChange={(e) => setLineage(e.target.value as 'paternelle' | 'maternelle' | 'alliance')}
                >
                  <option value="paternelle">Lignée paternelle</option>
                  <option value="maternelle">Lignée maternelle</option>
                  <option value="alliance">Alliance / Union</option>
                </select>
              </div>
            </div>
            <div>
              <label className="v6-label">Lien précisé</label>
              <input
                className="v6-input"
                value={relationLabel}
                onChange={(e) => setRelationLabel(e.target.value)}
                placeholder="Ex. Grand-mère maternelle, Cousin germain..."
              />
            </div>
            <div>
              <label className="v6-label">Rattaché à (Parent / Ancêtre dans l’arbre)</label>
              <select className="v6-input" value={parentId} onChange={(e) => setParentId(e.target.value)}>
                <option value="">Aucun / Racine</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} (G{m.generation})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="v6-label">Territoire / Village d’origine</label>
              <select className="v6-input" value={originUnitId} onChange={(e) => setOriginUnitId(e.target.value)}>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.levelLabel})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="v6-label">Année de naissance (si connue)</label>
              <input
                className="v6-input"
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                placeholder="Laisser vide si inconnue"
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', margin: '10px 0' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem' }}>
              <input type="checkbox" checked={isLiving} onChange={(e) => setIsLiving(e.target.checked)} /> Personne
              vivante
            </label>
            {isLiving && (
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem' }}>
                <input type="checkbox" checked={isMinor} onChange={(e) => setIsMinor(e.target.checked)} /> Mineur
                (protection renforcée)
              </label>
            )}
            {!isLiving && (
              <input
                className="v6-input"
                style={{ maxWidth: 180 }}
                value={deathYear}
                onChange={(e) => setDeathYear(e.target.value)}
                placeholder="Année de décès (si connue)"
              />
            )}
          </div>
          <label className="v6-label">Biographie / Témoignage familial</label>
          <textarea
            className="v6-input"
            rows={2}
            value={biography}
            onChange={(e) => setBiography(e.target.value)}
            placeholder="Histoire, métier, village, souvenirs à transmettre..."
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button type="submit" className="v6-btn v6-btn-primary">
              Enregistrer dans l’arbre privé
            </button>
            <button type="button" className="v6-btn v6-btn-ghost" onClick={() => setFormOpen(false)}>
              Annuler
            </button>
          </div>
        </form>
      )}

      {/* RECHERCHE & FILTRE DE LIGNÉE */}
      <div className="v6-card">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="v6-search-bar" style={{ flex: 1, minWidth: 220, margin: 0 }}>
            <Search size={15} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un nom, un ancêtre ou un village..."
            />
          </div>
          {(['all', 'paternelle', 'maternelle', 'alliance'] as const).map((lf) => (
            <button
              key={lf}
              type="button"
              className={`v6-pill-btn ${lineageFilter === lf ? 'active' : ''}`}
              onClick={() => setLineageFilter(lf)}
            >
              {lf === 'all' ? 'Toutes lignées' : lf === 'paternelle' ? 'Paternelle' : lf === 'maternelle' ? 'Maternelle' : 'Alliance'}
            </button>
          ))}
        </div>
      </div>

      {/* ARBRE VISUEL PAR GÉNÉRATIONS */}
      {[1, 2, 3, 4].map((gen) => {
        const list = byGeneration[gen];
        if (list.length === 0) return null;
        return (
          <div key={gen} className="v6-card">
            <div className="v6-row-between" style={{ marginBottom: 12 }}>
              <h3 className="v6-h3" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Users size={15} /> {GENERATION_LABELS[gen]}
              </h3>
              <span className="v6-badge v6-badge-neutral">{list.length} fiche(s)</span>
            </div>
            <div className="v6-grid-2">
              {list.map((m) => {
                const parent = m.parentId ? members.find((p) => p.id === m.parentId) : null;
                return (
                  <div
                    key={m.id}
                    className="v6-subcard"
                    style={{
                      borderTop: `3px solid ${
                        m.lineage === 'paternelle' ? '#5B21B6' : m.lineage === 'maternelle' ? '#0F766E' : '#EA580C'
                      }`,
                    }}
                  >
                    <div className="v6-row-between">
                      <strong>
                        {m.fullName}
                        {m.traditionalName ? ` (${m.traditionalName})` : ''}
                      </strong>
                      <span className="v6-badge v6-badge-info">{m.relationLabel}</span>
                    </div>
                    <div className="v6-meta-row" style={{ marginTop: 6 }}>
                      <span>Lignée {m.lineage}</span>
                      {m.birthYear && (
                        <span>
                          • {m.birthYear}
                          {m.deathYear ? ` – ${m.deathYear}` : m.isLiving ? ' (vivant)' : ''}
                        </span>
                      )}
                      {m.isMinor && (
                        <span style={{ color: '#B45309', fontWeight: 600 }}>• Mineur protégé</span>
                      )}
                    </div>
                    {parent && (
                      <div className="v6-muted" style={{ fontSize: '0.78rem', marginTop: 4 }}>
                        Rattaché à : <strong>{parent.fullName}</strong>
                      </div>
                    )}
                    <p className="v6-muted" style={{ marginTop: 6, fontSize: '0.84rem' }}>
                      {m.biography}
                    </p>
                    <div className="v6-row-between" style={{ marginTop: 10 }}>
                      <button
                        type="button"
                        className="v6-link-btn"
                        onClick={() => onSelectTerritory(m.originUnitId)}
                      >
                        <MapPin size={13} /> Portail {m.originLocality}
                      </button>
                      <span style={{ fontSize: '0.72rem', color: 'var(--v6-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <ShieldCheck size={12} /> <BookOpen size={12} /> Privé
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
