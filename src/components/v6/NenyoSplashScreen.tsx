import React, { useEffect, useState } from 'react';

const SPLASH_KEY = 'nenyo_splash_seen_v38';

export const NenyoSplashScreen: React.FC = () => {
  const [phase, setPhase] = useState<'visible' | 'leaving' | 'done'>(() => {
    try {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'done';
      if (window.sessionStorage.getItem(SPLASH_KEY) === '1') return 'done';
    } catch {
      // ignore storage restrictions
    }
    return 'visible';
  });

  useEffect(() => {
    if (phase === 'done') return;
    try {
      window.sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      // ignore
    }
    const leaveTimer = window.setTimeout(() => setPhase('leaving'), 1450);
    const doneTimer = window.setTimeout(() => setPhase('done'), 1900);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      className={`ns-splash-overlay ${phase === 'leaving' ? 'is-leaving' : ''}`}
      role="status"
      aria-label="Chargement de NENYO"
      onClick={() => setPhase('leaving')}
    >
      <div className="ns-splash-ambient" aria-hidden="true" />
      <div className="ns-splash-core">
        <div className="ns-splash-mark-wrap">
          <div className="ns-splash-ring" aria-hidden="true" />
          <svg className="ns-splash-svg" width="96" height="96" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <linearGradient id="nsSplashViolet" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a855f7" />
                <stop offset="55%" stopColor="#8E2DE2" />
                <stop offset="100%" stopColor="#5B2D8E" />
              </linearGradient>
              <linearGradient id="nsSplashOrange" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF9E66" />
                <stop offset="100%" stopColor="#FF6B35" />
              </linearGradient>
            </defs>
            <path
              className="ns-splash-petal p1"
              d="M50 9 C69 9, 79 24, 73 39 C64 26, 46 25, 32 36 C25 42, 20 50, 16 44 C14 27, 32 9, 50 9 Z"
              fill="url(#nsSplashViolet)"
            />
            <path
              className="ns-splash-petal p2"
              d="M13 69 C15 52, 28 48, 42 60 C52 68, 63 72, 75 71 C64 86, 37 93, 21 87 C13 84, 12 76, 13 69 Z"
              fill="url(#nsSplashViolet)"
            />
            <path
              className="ns-splash-petal p3"
              d="M85 44 C93 58, 90 79, 76 83 C68 85, 62 77, 68 64 C73 53, 76 42, 74 34 C79 36, 82 40, 85 44 Z"
              fill="url(#nsSplashViolet)"
            />
            <circle className="ns-splash-dot" cx="51" cy="48" r="13" fill="url(#nsSplashOrange)" />
          </svg>
        </div>

        <div className="ns-splash-wordmark">
          <span>nen</span>
          <span className="accent">y</span>
          <span>o</span>
        </div>
        <div className="ns-splash-tagline">Connecter les territoires. Transformer les vies.</div>
        <div className="ns-splash-loader" aria-hidden="true">
          <div className="ns-splash-loader-bar" />
        </div>
        <div className="ns-splash-owner">HorizonXpert</div>
      </div>
    </div>
  );
};
