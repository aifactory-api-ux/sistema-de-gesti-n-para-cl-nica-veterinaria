import React from 'react';
import { tokens } from '../../styles/tokens';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  style?: React.CSSProperties;
}

export default function Input({ label, error, style, ...props }: InputProps) {
  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: tokens.spacing.sm,
    borderRadius: tokens.radii.sm,
    border: `1px solid ${error ? tokens.colors.error : tokens.colors.border}`,
    fontFamily: tokens.typography.font_family_primary,
    fontSize: tokens.typography.body_regular.font_size,
    outline: 'none',
    boxSizing: 'border-box',
    ...(style || {}),
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', marginBottom: tokens.spacing.md }}>
      {label && (
        <label
          style={{
            marginBottom: tokens.spacing.xs,
            color: error ? tokens.colors.error : tokens.colors.text_dark,
            fontFamily: tokens.typography.font_family_primary,
            fontSize: tokens.typography.body_regular.font_size,
            fontWeight: tokens.typography.body_regular.font_weight,
          }}
          htmlFor={props.id}
        >
          {label}
        </label>
      )}
      <input {...props} style={inputStyle} />
      {error && <span style={{ color: tokens.colors.error, marginTop: tokens.spacing.xs, fontSize: tokens.typography.caption.font_size }}>{error}</span>}
    </div>
  );
}
