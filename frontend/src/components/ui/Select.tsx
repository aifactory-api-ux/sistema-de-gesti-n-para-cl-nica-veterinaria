import React from 'react';
import { tokens } from '../../styles/tokens';

export interface Option {
  label: string;
  value: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: Option[];
  placeholder?: string;
  isClearable?: boolean;
  style?: React.CSSProperties;
}

export default function Select({ label, error, options, placeholder, isClearable = false, style, ...props }: SelectProps) {
  const selectStyle: React.CSSProperties = {
    width: '100%',
    padding: tokens.spacing.sm,
    borderRadius: tokens.radii.sm,
    border: `1px solid ${error ? tokens.colors.error : tokens.colors.border}`,
    fontFamily: tokens.typography.font_family_primary,
    fontSize: tokens.typography.body_regular.font_size,
    outline: 'none',
    backgroundColor: tokens.colors.background_white,
    boxSizing: 'border-box',
    appearance: 'none',
    ...(style || {}),
  };

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (isClearable && e.target.value === '') {
      if (props.onChange) {
        const event = { ...e, target: { ...e.target, value: '' } };
        props.onChange(event as any);
      }
    } else if (props.onChange) {
      props.onChange(e);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', marginBottom: tokens.spacing.md, position: 'relative' }}>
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
      <select {...props} style={selectStyle} onChange={handleChange}>
        {isClearable && <option value="">{placeholder ?? 'Seleccione...'}</option>}
        {!isClearable && placeholder && <option value="" disabled selected>{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
