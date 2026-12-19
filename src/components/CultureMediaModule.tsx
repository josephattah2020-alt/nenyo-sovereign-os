import React, { useState } from 'react';
import { Radio, Volume2, BookOpen, Award, PlusCircle } from 'lucide-react';
import { CitizenProfile, GenealogyNode, MediaBroadcast, SovereignInstance } from '../types/nenyo';
import { speakText } from '../services/cryptoEngine';

interface Props {
  instance: SovereignInstance;
  profile: CitizenProfile;
  broadcasts: MediaBroadcast[];
  genealogy: GenealogyNode[];
  onPublishBroadcast: (item: MediaBroadcast) => void;
}

export const CultureMediaModule: React.FC<Props> = ({
  instance,
  profile,
  broadcasts,
  genealogy,
  onPublishBroadcast,
}) => {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');

  const instMedia = broadcasts.filter((b) => b.instanceId === instance.id);
  const instGen = genealogy.filter((g) => g.instanceId === instance.id);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    onPublishBroadcast({
      id: `med-${Date.now().toString(36)}`,
      instanceId: instance.id,
      kind: 'RadioReporter',
      title: title.trim(),
      author: profile.fullName,
      langLabel: 'Français / Langue locale',
      summary: summary.trim(),
      timestamp: 'À l’instant',
    });
    setTitle('');
    setSummary('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="grid-2">
        {/* Community WebRadio & RadioReporter */}
        <div className="card card-highlight">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Radio size={20} color="#FF6B35" />
            <h3 style={{ fontSize: '1.1rem' }}>Médias Communautaires — WebRadio &amp; RadioReporter</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
            {instMedia.map((m) => (
              <div key={m.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(13,13,43,0.7)', border: '1px solid var(--nenyo-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-orange">{m.kind}</span>
                  <button
                    className="btn btn-ghost"
                    style={{ padding: '4px 9px', fontSize: '0.75rem' }}
                    onClick={() => speakText(`${m.title}. ${m.summary}`, 'fr')}
                  >
                    <Volume2 size={14} /> Écouter
                  </button>
                </div>
                <strong style={{ display: 'block', marginTop: 6 }}>{m.title}</strong>
                <p style={{ fontSize: '0.82rem', color: 'var(--nenyo-text-secondary)', marginTop: 4 }}>{m.summary}</p>
                <div style={{ fontSize: '0.73rem', color: 'var(--nenyo-muted)', marginTop: 5 }}>
                  {m.author} • {m.langLabel} • {m.timestamp}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handlePublish} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Publier un flash RadioReporter (Titre)..."
            />
            <textarea
              className="input"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Nouvelle locale, annonce communautaire ou proverbe..."
            />
            <button className="btn btn-primary" type="submit">
              <PlusCircle size={15} /> Diffuser sur le Fil Communautaire
            </button>
          </form>
        </div>

        {/* Collaborative Genealogy & Gamification */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <BookOpen size={20} color="#6EE7B7" />
              <h3 style={{ fontSize: '1.1rem' }}>Généalogie Collaborative &amp; Mémoire Territoriale</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {instGen.map((g) => (
                <div key={g.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(13,13,43,0.68)', border: '1px solid var(--nenyo-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{g.clanName}</strong>
                    <span className="badge badge-emerald">{g.generationCount} générations</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--nenyo-text-secondary)', marginTop: 4 }}>
                    {g.village} • {g.patriarchOrMatriarch}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>
                    Validé par {g.verifiedElders} anciens / gardiens de la mémoire
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-highlight">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Award size={20} color="#FDE047" />
              <h3 style={{ fontSize: '1.05rem' }}>Gamification Citoyenne — Bâtisseurs du Territoire</h3>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span>Vos Points d’Impact ({profile.fullName}) :</span>
              <span className="badge badge-orange">{profile.impactPoints} pts • Rang Bâtisseur Or</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--nenyo-text-secondary)' }}>
              Chaque contribution Escrow (+25 pts), validation Proof-of-Impact (+10 pts), vote participatif (+15 pts) ou signalement vérifié (+10 pts) augmente votre rang et votre Trust Score.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
