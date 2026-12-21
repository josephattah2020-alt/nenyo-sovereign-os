import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HorizontalSwipeRailProps {
  children: React.ReactNode;
  ariaLabel: string;
  header?: React.ReactNode;
  hintLabel?: string;
  dark?: boolean;
  className?: string;
  trackClassName?: string;
  stepPx?: number;
}

/**
 * Rail horizontal fluide avec signalisation visuelle complète :
 * - flèches interactives ‹ / › (désactivées en butée)
 * - dégradé de bord automatique quand du contenu dépasse
 * - pastille discrète "Glisser →"
 * - barre de progression de défilement minimaliste
 */
export const HorizontalSwipeRail: React.FC<HorizontalSwipeRailProps> = ({
  children,
  ariaLabel,
  header,
  hintLabel = 'Glisser',
  dark = false,
  className = '',
  trackClassName = '',
  stepPx = 240,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const [progress, setProgress] = useState(0);

  const syncScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(maxScroll - el.scrollLeft > 4);
    setProgress(maxScroll > 4 ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 1);
  }, []);

  useEffect(() => {
    syncScrollState();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', syncScrollState, { passive: true });
    window.addEventListener('resize', syncScrollState, { passive: true });
    const t = window.setTimeout(syncScrollState, 180);
    return () => {
      el.removeEventListener('scroll', syncScrollState);
      window.removeEventListener('resize', syncScrollState);
      window.clearTimeout(t);
    };
  }, [syncScrollState, children]);

  const scrollByDir = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * stepPx, behavior: 'smooth' });
  };

  const hasOverflow = canLeft || canRight;

  return (
    <div className={`ns-swipe-rail ${dark ? 'is-dark' : ''} ${className}`}>
      {(header || hasOverflow) && (
        <div className="ns-swipe-rail-head">
          <div className="ns-swipe-rail-title">{header}</div>
          {hasOverflow && (
            <div className="ns-swipe-rail-controls">
              <span className="ns-swipe-hint">
                {hintLabel} {canRight ? '→' : '←'}
              </span>
              <button
                type="button"
                className="ns-swipe-btn"
                onClick={() => scrollByDir(-1)}
                disabled={!canLeft}
                aria-label="Défiler vers la gauche"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                className="ns-swipe-btn"
                onClick={() => scrollByDir(1)}
                disabled={!canRight}
                aria-label="Défiler vers la droite"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}

      <div className="ns-swipe-stage">
        {canLeft && <div className="ns-swipe-fade left" aria-hidden="true" />}
        <div
          ref={trackRef}
          className={`ns-swipe-track ${trackClassName}`}
          role="region"
          aria-label={ariaLabel}
        >
          {children}
        </div>
        {canRight && <div className="ns-swipe-fade right" aria-hidden="true" />}
      </div>

      {hasOverflow && (
        <div className="ns-swipe-progress" aria-hidden="true">
          <div
            className="ns-swipe-progress-bar"
            style={{ width: `${Math.max(18, Math.round(progress * 100))}%` }}
          />
        </div>
      )}
    </div>
  );
};
