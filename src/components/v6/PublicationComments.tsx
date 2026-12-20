import React, { useMemo, useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';

interface CommentEntry {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

interface PublicationCommentsProps {
  itemId: string;
  title: string;
  defaultOpen?: boolean;
}

const CACHE_KEY = 'nenyo_v274_publication_comments';

function readAllComments(): Record<string, CommentEntry[]> {
  return readLocalCache<Record<string, CommentEntry[]>>(CACHE_KEY) || {};
}

export const PublicationComments: React.FC<PublicationCommentsProps> = ({
  itemId,
  title,
  defaultOpen = false,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const comments = useMemo(() => {
    const all = readAllComments();
    return Array.isArray(all[itemId]) ? all[itemId] : [];
  }, [itemId, tick]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = text.trim();
    if (!cleanText) return;
    const cleanAuthor = author.trim() || 'Visiteur NENYO';
    const entry: CommentEntry = {
      id: `cmt-${Date.now()}`,
      author: cleanAuthor,
      text: cleanText,
      createdAt: new Date().toLocaleDateString('fr-FR'),
    };

    const all = readAllComments();
    const nextList = [entry, ...(Array.isArray(all[itemId]) ? all[itemId] : [])];
    writeLocalCache(CACHE_KEY, { ...all, [itemId]: nextList });
    setText('');
    setTick((n) => n + 1);
    setNotice('Commentaire enregistré.');

    const supabaseUrl = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_URL;
    if (supabaseUrl) {
      setSending(true);
      try {
        const resp = await fetch(`${supabaseUrl.replace(/\/$/, '')}/functions/v1/submit-feedback`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            page_path: `/publication/${itemId}`,
            rating: 5,
            category: 'comment',
            message: `[${title}] ${cleanAuthor} : ${cleanText}`,
          }),
        });
        if (resp.ok) {
          setNotice('Commentaire publié et synchronisé.');
        }
      } catch {
        // Local cache already saved
      } finally {
        setSending(false);
      }
    }
    setTimeout(() => setNotice(null), 3000);
  };

  return (
    <div className="v274-comments-wrap">
      {!defaultOpen && (
        <button
          type="button"
          className="v273-action-btn"
          onClick={() => setOpen((v) => !v)}
        >
          <MessageSquare size={12} /> Commenter ({comments.length})
        </button>
      )}

      {open && (
        <div className="v274-comments-box">
          <div className="v274-comments-head">
            <MessageSquare size={13} />
            <strong>Commentaires ({comments.length})</strong>
          </div>

          <form className="v274-comment-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Votre nom (optionnel)"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
            <textarea
              rows={2}
              required
              placeholder="Réagir à cette publication..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button type="submit" className="v273-action-btn primary" disabled={sending}>
              <Send size={12} /> {sending ? 'Envoi...' : 'Publier'}
            </button>
          </form>

          {notice && <p className="v274-comment-notice">{notice}</p>}

          {comments.length === 0 ? (
            <p className="v274-comment-empty">Soyez le premier à commenter cette publication.</p>
          ) : (
            <div className="v274-comment-list">
              {comments.map((c) => (
                <div key={c.id} className="v274-comment-item">
                  <span className="v273-avatar">{c.author.slice(0, 1).toUpperCase()}</span>
                  <div>
                    <div className="v274-comment-meta">
                      <strong>{c.author}</strong>
                      <span>{c.createdAt}</span>
                    </div>
                    <p>{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
