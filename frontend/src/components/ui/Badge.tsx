import React from 'react';
import { AppointmentStatus } from '../../types/models';
import { tokens } from '../../styles/tokens';

interface BadgeProps {
  status: AppointmentStatus | string;
}

const statusColors: Record<string, string> = {
  scheduled: tokens.colors.secondary_light,
  completed: tokens.colors.success,
  cancelled: tokens.colors.error,
  no_show: tokens.colors.warning,
};

export default function Badge({ status }: BadgeProps) {
  const color = statusColors[status] || tokens.colors.text_light;
  return (
    <span
      style={{
        display: 'inline-block',
        padding: `${tokens.spacing.xxs} ${tokens.spacing.sm}`,
        borderRadius: tokens.radii.md,
        backgroundColor: color,
        color: tokens.colors.background_white,
        fontWeight: 600,
        fontSize: tokens.typography.caption.font_size,
        textTransform: 'capitalize',
        userSelect: 'none',
        minWidth: 80,
        textAlign: 'center',
      }}
    >
      {status.replace('_', ' ')}
    </span>
  );
}
