import React from 'react';

interface Props {
  compact?: boolean;
  tagline?: string;
  inverted?: boolean;
  onClick?: () => void;
}

export const NenyoBrand: React.FC<Props> = ({
  compact = false,
  tagline,
  inverted = false,
  onClick,
}) => {
  const wordColor = inverted ? '#FFFFFF' : 'var(--nenyo-text)';
  const subColor = inverted ? '#CBD5E1' : 'var(--nenyo-muted)';

  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      <svg
        width={compact ? 36 : 44}
        height={compact ? 36 : 44}
        viewBox="0 0 100 100"
        aria-label="nenyo icon"
      >
        <defs>
          <linearGradient id="nenyoVioletGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8E2DE2" />
            <stop offset="100%" stopColor="#5B2D8E" />
          </linearGradient>
          <linearGradient id="nenyoOrangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF8A50" />
            <stop offset="100%" stopColor="#FF6B35" />
          </linearGradient>
        </defs>
        {/* 3 lobes fluides souverains (Charte Officielle NENYO) */}
        <path
          d="M50 9 C69 9, 79 24, 73 39 C64 26, 46 25, 32 36 C25 42, 20 50, 16 44 C14 27, 32 9, 50 9 Z"
          fill={inverted ? '#FFFFFF' : 'url(#nenyoVioletGrad)'}
        />
        <path
          d="M13 69 C15 52, 28 48, 42 60 C52 68, 63 72, 75 71 C64 86, 37 93, 21 87 C13 84, 12 76, 13 69 Z"
          fill={inverted ? '#FFFFFF' : 'url(#nenyoVioletGrad)'}
        />
        <path
          d="M85 44 C93 58, 90 79, 76 83 C68 85, 62 77, 68 64 C73 53, 76 42, 74 34 C79 36, 82 40, 85 44 Z"
          fill={inverted ? '#FFFFFF' : 'url(#nenyoVioletGrad)'}
        />
        {/* L'humain au centre (Orange Vitalité #FF6B35) */}
        <circle cx="51" cy="48" r="13" fill="url(#nenyoOrangeGrad)" />
      </svg>

      <div>
        <div
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
            fontSize: compact ? '1.42rem' : '1.72rem',
            fontWeight: 800,
            letterSpacing: '-0.04em',
            lineHeight: 1.02,
            display: 'flex',
            alignItems: 'baseline',
          }}
        >
          <span style={{ color: wordColor }}>nen</span>
          <span style={{ color: '#FF6B35' }}>y</span>
          <span style={{ color: wordColor }}>o</span>
          <span
            className="badge badge-violet"
            style={{
              marginLeft: 8,
              fontSize: '0.64rem',
              verticalAlign: 'middle',
              background: inverted ? 'rgba(255,255,255,0.14)' : undefined,
              color: inverted ? '#FFFFFF' : undefined,
              borderColor: inverted ? 'rgba(255,255,255,0.28)' : undefined,
            }}
          >
            V5.2 TOS
          </span>
        </div>
        {!compact && tagline && (
          <div style={{ fontSize: '0.73rem', color: subColor, marginTop: 2, fontWeight: 500 }}>
            {tagline}
          </div>
        )}
      </div>
    </div>
  );
};
