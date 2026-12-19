import React from 'react';
import { STATUS_BADGE_META } from '../../data/nenyoCanonicalData';
import { DataVerificationStatus } from '../../types/nenyo';

interface Props {
  status: DataVerificationStatus;
  title?: string;
}

export const StatusBadge: React.FC<Props> = ({ status, title }) => {
  const meta = STATUS_BADGE_META[status] || { label: status, tone: 'slate' as const };
  return (
    <span className={`pill pill-${meta.tone}`} title={title}>
      {meta.label}
    </span>
  );
};
