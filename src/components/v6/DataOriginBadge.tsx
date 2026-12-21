import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, Database, HardDrive } from 'lucide-react';

export type DataOriginState =
  | 'server_live'
  | 'local_saved'
  | 'pending_sync'
  | 'sync_error'
  | 'demo_seed';

const META: Record<DataOriginState, { label: string; bg: string; color: string; border: string }> = {
  server_live: { label: 'Confirmé serveur', bg: '#dcfce7', color: '#166534', border: '#86efac' },
  local_saved: { label: 'Sauvegardé localement', bg: '#fef3c7', color: '#92400e', border: '#fcd34d' },
  pending_sync: { label: 'En attente de sync', bg: '#dbeafe', color: '#1e40af', border: '#93c5fd' },
  sync_error: { label: 'Échec de transmission', bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
  demo_seed: { label: 'Données de démo', bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' },
};

interface DataOriginBadgeProps {
  state: DataOriginState;
  detail?: string;
}

export const DataOriginBadge: React.FC<DataOriginBadgeProps> = ({ state, detail }) => {
  const m = META[state];
  const Icon =
    state === 'server_live'
      ? CheckCircle2
      : state === 'pending_sync'
      ? Clock
      : state === 'sync_error'
      ? AlertTriangle
      : state === 'local_saved'
      ? HardDrive
      : Database;

  return (
    <span
      title={detail || m.label}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 8px',
        borderRadius: 99,
        fontSize: '0.68rem',
        fontWeight: 700,
        background: m.bg,
        color: m.color,
        border: `1px solid ${m.border}`,
        whiteSpace: 'nowrap',
      }}
    >
      <Icon size={11} />
      {m.label}
    </span>
  );
};
