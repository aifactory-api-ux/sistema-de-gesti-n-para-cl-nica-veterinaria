import React from 'react';
import { useAuthStore } from '../../hooks/useAuth';
import { tokens } from '../../styles/tokens';

const headerStyle: React.CSSProperties = {
  height: 56,
  backgroundColor: tokens.colors.primary_light,
  display: 'flex',
  alignItems: 'center',
  paddingLeft: tokens.spacing.lg,
  paddingRight: tokens.spacing.lg,
  justifyContent: 'space-between',
  color: tokens.colors.background_white,
  fontWeight: '600',
};

const userInfoStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: tokens.spacing.md,
};

const buttonStyle: React.CSSProperties = {
  backgroundColor: tokens.colors.primary_dark,
  color: tokens.colors.background_white,
  borderRadius: tokens.radii.sm,
  padding: '8px 16px',
  border: 'none',
  cursor: 'pointer',
  transition: 'background-color 0.3s ease',
};

const buttonHoverStyle = {
  backgroundColor: tokens.colors.primary,
};

export default function Header() {
  const username = useAuthStore(state => state.user?.username);
  const logout = useAuthStore(state => state.logout);

  return (
    <header style={headerStyle} role="banner">
      <div>Veterinaria - Sistema de Gestión</div>
      <div style={userInfoStyle}>
        <span>{username}</span>
<button type="button" onClick={logout} style={buttonStyle} onMouseOver={e => { (e.currentTarget.style.backgroundColor = buttonHoverStyle.backgroundColor) }} onMouseOut={e => { (e.currentTarget.style.backgroundColor = buttonStyle.backgroundColor) }} aria-label="Cerrar sesión">
  Cerrar sesión
</button>
      </div>
    </header>
  );
}
