import React from 'react';
import { tokens } from '../../styles/tokens';

interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

export default function Alert({ type, message }: AlertProps) {
  const bgColorMap = {
    success: tokens.colors.success,
    error: tokens.colors.error,
    warning: tokens.colors.warning,
    info: tokens.colors.secondary_light,
  };
  const backgroundColor = bgColorMap[type] || tokens.colors.background_light;

  return (
    <div
      role="alert"
      style={{
        backgroundColor,
        color: tokens.colors.background_white,
        padding: tokens.spacing.md,
        borderRadius: tokens.radii.md,
        boxShadow: tokens.shadows.sm,
        marginBottom: tokens.spacing.md,
        fontWeight: 600,
      }}
    >
      {message}
    </div>
  );
}
