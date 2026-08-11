import React from 'react';
import { tokens } from '../../styles/tokens';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export default function Card({ children, className }: CardProps) {
  return (
    <div
      className={className}
      style={{
        backgroundColor: tokens.colors.background_white,
        borderRadius: tokens.radii.md,
        boxShadow: tokens.shadows.md,
        padding: tokens.spacing.md,
        boxSizing: 'border-box',
      }}
    >
      {children}
    </div>
  );
}
