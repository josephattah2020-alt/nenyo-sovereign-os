import React, { useState } from 'react';
import { Users, CheckCircle2, ExternalLink, Search } from 'lucide-react';
import { DirectoryEntry, SovereignInstance } from '../types/nenyo';

interface Props {
  instance: SovereignInstance;
  entries: DirectoryEntry[];
}

const GROUPS: ('Tous' | DirectoryEntry['group'])[] = [
  'Tous',
  'Diaspora',
  'Entreprises',
  'Services Publics',
  'Associations',
];

export const DirectoriesBridgeModule: React.FC<Props> = ({ instance, entries }) => {
  const [group, setGroup] = useState<'Tous' | DirectoryEntry['group']>('Tous');
  const [query, setQuery] = useState('');

  const filtered = entries.filter((e) => {
    if (e.instanceId !== instance.id) return false;
    if (group !== 'Tous' && e.group !== group) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        e.name.toLowerCase().includes(q) ||
        e.specialty.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={20} color="#D8B4FE" />
            <h3 style={{ fontSize: '1.1rem' }}>Annuaires Territoriaux Vérifiés ({instance.flag})</h3>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {GROUPS.map((g) => (
              <button key={g} className={`btn ${group === g ? 'btn-violet' : 'btn-ghost'}`} onClick={() => setGroup(g)}>
                {g}
              </button>
            ))}
          </div>
        </div>

        <div style={{ position: 'relative', marginBottom: 14 }}>
          <input
            className="input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un acteur diaspora, une mairie, une coopérative ou une association..."
          />
        </div>

        <div className="grid-2">
          {filtered.map((item) => (
            <div key={item.id} style={{ padding: 14, borderRadius: 14, background: 'rgba(13,13,43,0.68)', border: '1px solid var(--nenyo-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-violet">{item.group}</span>
                {item.verified && (
                  <span className="badge badge-emerald">
                    <CheckCircle2 size={12} /> Vérifié
                  </span>
                )}
              </div>
              <strong style={{ display: 'block', marginTop: 8, fontSize: '0.96rem' }}>{item.name}</strong>
              <div style={{ fontSize: '0.82rem', color: 'var(--nenyo-text-secondary)', marginTop: 4 }}>{item.specialty}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--nenyo-muted)', marginTop: 6 }}>
                📍 {item.location} • ✉️ {item.contact}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Independent Ecosystem Interoperability Card */}
      <div className="card card-highlight" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
        <div style={{ maxWidth: 720 }}>
          <span className="badge badge-orange">INTEROPÉRABILITÉ ÉCOSYSTÈME INDÉPENDANT</span>
          <h3 style={{ marginTop: 8, fontSize: '1.1rem' }}>Passerelle Approvisionnement &amp; Portail Groupe</h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--nenyo-text-secondary)', marginTop: 6 }}>
            <strong>nenyo</strong> fonctionne de manière 100 % autonome (base souveraine dédiée). Pour les chantiers communautaires nécessitant des pompes solaires, groupes électrogènes ou matériaux industriels, les collectivités peuvent basculer directement vers <strong>EQUIPMALL</strong> ou rejoindre le portail <strong>HorizonXpert</strong>.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a
            href="https://equipmall-superapp.phattah6.workers.dev/"
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary"
          >
            <ExternalLink size={16} /> Ouvrir EQUIPMALL
          </a>
          <a
            href="https://horizonxpert-portal.phattah6.workers.dev/"
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost"
          >
            <Search size={16} /> Portail HorizonXpert
          </a>
        </div>
      </div>
    </div>
  );
};
