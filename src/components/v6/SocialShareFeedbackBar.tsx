import React, { useState } from 'react';
import {
  Check,
  Copy,
  MessageSquarePlus,
  Send,
  Share2,
  Star,
} from 'lucide-react';
import { saveRecord } from '../../services/dataRepository';

interface SocialShareFeedbackBarProps {
  activeTerritoryName?: string;
  activeTerritoryId?: string;
}

const DEFAULT_PUBLIC_URL = 'https://nenyo-sovereign-os.phattah6.workers.dev/';

export const SocialShareFeedbackBar: React.FC<SocialShareFeedbackBarProps> = ({
  activeTerritoryName = 'NENYO',
  activeTerritoryId = 'africa',
}) => {
  const [copied, setCopied] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('Design / UX');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const shareUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.href
      : DEFAULT_PUBLIC_URL;

  const shareText = `Découvrez ${activeTerritoryName} sur NENYO — portails territoriaux, marchés Products & Agri et projets locaux. Testez et partagez votre avis !`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt('Copiez ce lien :', shareUrl);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({
          title: 'NENYO — Connecter les territoires. Transformer les vies.',
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    handleCopy();
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`${shareText}\n${shareUrl}`);

  const submitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSaving(true);
    const supabaseUrl = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_URL;
    let sentToEdge = false;
    if (supabaseUrl) {
      try {
        const resp = await fetch(`${supabaseUrl.replace(/\/$/, '')}/functions/v1/submit-feedback`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            territory_id: activeTerritoryId,
            rating,
            category,
            message: message.trim(),
            contact: contact.trim() || null,
            page_url: shareUrl,
            website: '',
          }),
        });
        if (resp.ok) sentToEdge = true;
      } catch {
        // Fallback below
      }
    }
    if (sentToEdge) {
      setSaving(false);
      setMessage('');
      setContact('');
      setNotice('Merci ! Votre avis a bien été enregistré côté serveur pour examen.');
      setTimeout(() => setNotice(null), 5000);
      return;
    }
    const id = `nenyo_feedback_${Date.now()}`;
    const res = await saveRecord('contents', id, {
      territory_id: activeTerritoryId,
      content_type: 'user_feedback',
      title: `Avis ${rating}/5 — ${category} (${activeTerritoryName})`,
      body: JSON.stringify({
        rating,
        category,
        message: message.trim(),
        contact: contact.trim() || null,
        url: shareUrl,
        createdAt: new Date().toISOString(),
      }),
      status: 'pending_review',
    });
    setSaving(false);
    setMessage('');
    setContact('');
    setNotice(
      res.savedRemote
        ? 'Merci ! Votre avis a bien été enregistré sur le serveur pour examen.'
        : 'Merci ! Avis enregistré sur cet appareil (en attente de déploiement serveur).'
    );
    setTimeout(() => setNotice(null), 5000);
  };

  return (
    <section className="v251-share-band" aria-label="Partager NENYO et donner un avis">
      <div className="v6-container v251-share-inner">
        <div className="v251-share-copy">
          <h3>Partagez NENYO et donnez votre avis</h3>
          <p>
            Aidez-nous à tester la plateforme : partagez le lien sur vos réseaux et signalez vos suggestions ou bugs.
          </p>
        </div>

        <div className="v251-share-actions">
          <button type="button" className="v251-btn primary" onClick={handleNativeShare}>
            <Share2 size={14} /> Partager
          </button>
          <a
            className="v251-btn whatsapp"
            href={`https://wa.me/?text=${encodedText}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          <a
            className="v251-btn"
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Facebook
          </a>
          <a
            className="v251-btn"
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            X
          </a>
          <a
            className="v251-btn"
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>
          <button type="button" className="v251-btn" onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copié' : 'Copier le lien'}
          </button>
          <button
            type="button"
            className="v251-btn accent"
            onClick={() => setFeedbackOpen((v) => !v)}
          >
            <MessageSquarePlus size={14} />
            {feedbackOpen ? 'Fermer' : 'Donner un avis'}
          </button>
        </div>

        {feedbackOpen && (
          <form className="v251-feedback-form" onSubmit={submitFeedback}>
            <div className="v251-feedback-row">
              <div className="v251-stars" role="group" aria-label="Note sur 5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`v251-star-btn ${n <= rating ? 'active' : ''}`}
                    onClick={() => setRating(n)}
                    aria-label={`${n} étoile${n > 1 ? 's' : ''}`}
                  >
                    <Star size={16} fill={n <= rating ? '#FF6B35' : 'none'} />
                  </button>
                ))}
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Catégorie d'avis"
              >
                <option value="Design / UX">Design / UX</option>
                <option value="Marchés Products & Agri">Marchés Products &amp; Agri</option>
                <option value="Portails territoriaux">Portails territoriaux</option>
                <option value="Bug / Technique">Bug / Technique</option>
                <option value="Suggestion">Suggestion</option>
              </select>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="WhatsApp ou email (optionnel)"
              />
            </div>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Qu'avez-vous aimé ? Qu'est-ce qu'il faudrait améliorer en priorité ?"
            />
            <div className="v251-feedback-submit">
              <button type="submit" className="v251-btn primary" disabled={saving}>
                <Send size={14} /> {saving ? 'Envoi...' : 'Envoyer mon avis'}
              </button>
            </div>
          </form>
        )}

        {notice && <p className="v251-notice">{notice}</p>}
      </div>
    </section>
  );
};
