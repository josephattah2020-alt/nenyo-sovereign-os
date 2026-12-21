import React from 'react';

interface Props {
  compact?: boolean;
  inverted?: boolean;
  onClick?: () => void;
}

export const NenyoBrand: React.FC<Props> = ({ compact = false, inverted = false, onClick }) => {
  const wordColor = inverted ? '#FFFFFF' : '#0f172a';
  const size = compact ? 30 : 38;

  return (
    <button
      type="button"
      onClick={onClick}
      className="nenyo-brand-btn"
      aria-label="Accueil NENYO"
    >
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" style={{ flexShrink: 0 }}>
        <defs>
          <linearGradient id={inverted ? 'nenyoVioletFooter' : 'nenyoVioletHeader'} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8E2DE2" />
            <stop offset="100%" stopColor="#5B2D8E" />
          </linearGradient>
          <linearGradient id={inverted ? 'nenyoOrangeFooter' : 'nenyoOrangeHeader'} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF8A50" />
            <stop offset="100%" stopColor="#FF6B35" />
          </linearGradient>
        </defs>
        <path
          d="M50 9 C69 9, 79 24, 73 39 C64 26, 46 25, 32 36 C25 42, 20 50, 16 44 C14 27, 32 9, 50 9 Z"
          fill={`url(#${inverted ? 'nenyoVioletFooter' : 'nenyoVioletHeader'})`}
        />
        <path
          d="M13 69 C15 52, 28 48, 42 60 C52 68, 63 72, 75 71 C64 86, 37 93, 21 87 C13 84, 12 76, 13 69 Z"
          fill={`url(#${inverted ? 'nenyoVioletFooter' : 'nenyoVioletHeader'})`}
        />
        <path
          d="M85 44 C93 58, 90 79, 76 83 C68 85, 62 77, 68 64 C73 53, 76 42, 74 34 C79 36, 82 40, 85 44 Z"
          fill={`url(#${inverted ? 'nenyoVioletFooter' : 'nenyoVioletHeader'})`}
        />
        <circle cx="51" cy="48" r="13" fill={`url(#${inverted ? 'nenyoOrangeFooter' : 'nenyoOrangeHeader'})`} />
      </svg>
      <span
        style={{
          fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
          fontSize: compact ? '1.35rem' : '1.55rem',
          fontWeight: 800,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          display: 'inline-flex',
          alignItems: 'baseline',
        }}
      >
        <span style={{ color: wordColor }}>nen</span>
        <span style={{ color: '#FF6B35' }}>y</span>
        <span style={{ color: wordColor }}>o</span>
      </span>
    </button>
  );
};
