import React from 'react';

interface Props {
  code: string;
  size?: number;
}

/**
 * Matrice visuelle QR déterministe 100 % hors-ligne (sans dépendance externe)
 * destinée à l'identification visuelle des Passeports Infrastructures NENYO.
 */
export const QrPassportSvg: React.FC<Props> = ({ code, size = 132 }) => {
  const grid = 15;
  let hash = 2166136261;
  for (let i = 0; i < code.length; i += 1) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r: number, c: number) =>
    (r < 5 && c < 5) || (r < 5 && c >= grid - 5) || (r >= grid - 5 && c < 5);

  const isFinderFill = (r: number, c: number) => {
    const lr = r >= grid - 5 ? r - (grid - 5) : r;
    const lc = c >= grid - 5 ? c - (grid - 5) : c;
    if (lr === 0 || lr === 4 || lc === 0 || lc === 4) return true;
    if (lr === 2 && lc === 2) return true;
    return false;
  };

  const cells: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < grid; r += 1) {
    for (let c = 0; c < grid; c += 1) {
      if (isFinder(r, c)) {
        if (isFinderFill(r, c)) cells.push({ r, c });
      } else {
        const bit = ((hash >>> ((r * grid + c) % 24)) ^ (r * 7 + c * 13)) & 1;
        if (bit === 1) cells.push({ r, c });
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${grid + 2} ${grid + 2}`}
      role="img"
      aria-label={`Code QR ${code}`}
      style={{
        background: '#FFFFFF',
        borderRadius: 12,
        border: '1px solid #E5E7EF',
        flexShrink: 0,
      }}
    >
      {cells.map(({ r, c }) => (
        <rect
          key={`${r}-${c}`}
          x={c + 1}
          y={r + 1}
          width={0.92}
          height={0.92}
          rx={0.14}
          fill="#0D0D2B"
        />
      ))}
    </svg>
  );
};
