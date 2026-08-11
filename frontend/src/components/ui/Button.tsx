import React from 'react';
import { tokens } from '../../styles/tokens';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  children: React.ReactNode;
}

export default function Button({ variant = 'primary', children, ...rest }: ButtonProps) {
  const baseStyle: React.CSSProperties = {
    fontFamily: tokens.typography.font_family_primary,
    fontWeight: 600,
    fontSize: tokens.typography.body_large.font_size,
    padding: `${tokens.spacing.sm} ${tokens.spacing.md}`,
    borderRadius: tokens.radii.sm,
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
    display: 'inline-block',
  };

  const variants = {
    primary: {
      backgroundColor: tokens.colors.primary,
      color: tokens.colors.background_white,
    },
    secondary: {
      backgroundColor: tokens.colors.secondary_light,
      color: tokens.colors.background_white,
    },
  };

  const hoverStyles = {
    primary: {
      backgroundColor: tokens.colors.primary_dark,
    },
    secondary: {
      backgroundColor: tokens.colors.secondary_dark,
    },
  };

  const [isHover, setIsHover] = React.useState(false);

  return (
    <button
      {...rest}
      style={{
        ...baseStyle,
        ...(variants[variant]),
        ...(isHover ? hoverStyles[variant] : {}),
      }}
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
    >
      {children}
    </button>
  );
}
