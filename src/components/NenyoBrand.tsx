import React from 'react';

interface Props {
  compact?: boolean;
  tagline?: string;
}

export const NenyoBrand: React.FC<Props> = ({ compact = false, tagline }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
    <svg
      width={compact ? 34 : 44}
      height={compact ? 34 : 44}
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
      {/* 3 flowing sovereign petals */}
      <path
        d="M50 10 C68 10, 78 24, 72 38 C63 26, 46 25, 32 36 C25 42, 20 50, 17 44 C15 28, 32 10, 50 10 Z"
        fill="url(#nenyoVioletGrad)"
      />
      <path
        d="M14 68 C16 52, 28 48, 42 60 C52 68, 63 72, 74 71 C64 85, 38 92, 22 86 C14 83, 13 75, 14 68 Z"
        fill="url(#nenyoVioletGrad)"
      />
      <path
        d="M84 44 C92 58, 90 78, 76 82 C68 84, 62 77, 68 64 C73 53, 76 42, 74 34 C79 36, 82 40, 84 44 Z"
        fill="url(#nenyoVioletGrad)"
      />
      {/* Human orange core */}
      <circle cx="51" cy="48" r="12.5" fill="url(#nenyoOrangeGrad)" />
    </svg>
    <div>
      <div
        style={{
          fontSize: compact ? '1.35rem' : '1.65rem',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          lineHeight: 1.05,
          display: 'flex',
          alignItems: 'baseline',
        }}
      >
        <span style={{ color: '#FFFFFF' }}>nen</span>
        <span style={{ color: '#FF6B35' }}>y</span>
        <span style={{ color: '#FFFFFF' }}>o</span>
        <span
          className="badge badge-violet"
          style={{ marginLeft: 8, fontSize: '0.65rem', verticalAlign: 'middle' }}
        >
          OS V1.0
        </span>
      </div>
      {!compact && tagline && (
        <div style={{ fontSize: '0.74rem', color: '#A5B4D4', marginTop: 2 }}>{tagline}</div>
      )}
    </div>
  </div>
);
