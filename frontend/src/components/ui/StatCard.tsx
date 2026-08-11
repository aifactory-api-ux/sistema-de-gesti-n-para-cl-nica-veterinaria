import React from 'react';
import Card from './Card';
import { tokens } from '../../styles/tokens';

interface StatCardProps {
  label: string;
  value: number;
  icon?: React.ReactNode; // Optionally show an icon
}

export default function StatCard({ label, value, icon }: StatCardProps) {
  return (
    <Card
      className="stat-card"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: tokens.spacing.md,
        minWidth: 180,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing.xxs }}>
        <span
          style={{
            fontFamily: tokens.typography.font_family_primary,
            fontWeight: 600,
            fontSize: tokens.typography.heading_3.font_size,
            color: tokens.colors.text_dark,
          }}
        >
          {value}
        </span>
        <span
          style={{
            fontFamily: tokens.typography.font_family_secondary,
            fontWeight: 400,
            fontSize: tokens.typography.body_regular.font_size,
            color: tokens.colors.text_light,
          }}
        >
          {label}
        </span>
      </div>
      {icon && <div>{icon}</div>}
    </Card>
  );
}
