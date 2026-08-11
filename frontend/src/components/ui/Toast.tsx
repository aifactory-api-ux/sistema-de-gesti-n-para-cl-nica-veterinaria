import React, { useEffect, useState } from 'react';
import { tokens } from '../../styles/tokens';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  duration?: number; // in ms
  onClose?: () => void;
}

export default function Toast({ message, type = 'info', duration = 5000, onClose }: ToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onClose && onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!visible) return null;

  const bgColor = {
    success: tokens.colors.success,
    error: tokens.colors.error,
    info: tokens.colors.secondary_light,
  }[type];

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      style={{
        position: 'fixed',
        top: tokens.spacing.xl,
        right: tokens.spacing.xl,
        backgroundColor: bgColor,
        color: tokens.colors.background_white,
        padding: tokens.spacing.sm,
        borderRadius: tokens.radii.sm,
        boxShadow: tokens.shadows.md,
        fontFamily: tokens.typography.font_family_primary,
        fontWeight: '600',
        fontSize: tokens.typography.body_regular.font_size,
        zIndex: 1000,
        cursor: 'pointer',
        userSelect: 'none',
        maxWidth: 320,
      }}
      onClick={() => {
        setVisible(false);
        onClose && onClose();
      }}
    >
      {message}
    </div>
  );
}
