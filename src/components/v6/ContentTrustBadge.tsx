import React from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Building2,
  Database,
  FileEdit,
  FlaskConical,
  Megaphone,
  Sparkles,
  Users,
} from 'lucide-react';
import { TRUST_BADGES, TrustBadgeKind } from '../../architecture/referentielV2';

interface ContentTrustBadgeProps {
  kind: TrustBadgeKind;
  compact?: boolean;
  labelOverride?: string;
}

export const ContentTrustBadge: React.FC<ContentTrustBadgeProps> = ({
  kind,
  compact = false,
  labelOverride,
}) => {
  const meta = TRUST_BADGES[kind] || TRUST_BADGES.modele;

  const Icon =
    kind === 'verifie'
      ? BadgeCheck
      : kind === 'organisation_verifiee'
      ? Building2
      : kind === 'donnee_importee'
      ? Database
      : kind === 'donnee_declaree'
      ? FileEdit
      : kind === 'contribution_communautaire'
      ? Users
      : kind === 'estimation'
      ? AlertTriangle
      : kind === 'demonstration'
      ? FlaskConical
      : kind === 'sponsorise'
      ? Megaphone
      : Sparkles;

  return (
    <span
      className={`v25-trust-badge tone-${meta.tone} ${compact ? 'is-compact' : ''}`}
      title={meta.description}
      data-trust={meta.kind}
    >
      <Icon size={compact ? 11 : 12} aria-hidden="true" />
      <span>{labelOverride || meta.label}</span>
    </span>
  );
};
