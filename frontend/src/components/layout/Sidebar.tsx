import React from 'react';
import { NavLink } from 'react-router-dom';
import { tokens } from '../../styles/tokens';

const sidebarStyle: React.CSSProperties = {
  width: '240px',
  backgroundColor: tokens.colors.primary,
  color: tokens.colors.background_white,
  display: 'flex',
  flexDirection: 'column',
  padding: tokens.spacing.lg,
};

const linkStyle: React.CSSProperties = {
  color: tokens.colors.background_white,
  textDecoration: 'none',
  padding: tokens.spacing.md,
  borderRadius: tokens.radii.sm,
  marginBottom: tokens.spacing.sm,
  fontWeight: '600',
};

const activeLinkStyle: React.CSSProperties = {
  backgroundColor: tokens.colors.primary_dark,
};

export default function Sidebar() {
  return (
    <nav style={sidebarStyle} aria-label="Navegación Principal">
      <NavLink to="/dashboard" style={({ isActive }) => (isActive ? { ...linkStyle, ...activeLinkStyle } : linkStyle)}>
        Panel de Control
      </NavLink>
      <NavLink to="/pets" style={({ isActive }) => (isActive ? { ...linkStyle, ...activeLinkStyle } : linkStyle)}>
        Gestión de Mascotas
      </NavLink>
      <NavLink to="/owners" style={({ isActive }) => (isActive ? { ...linkStyle, ...activeLinkStyle } : linkStyle)}>
        Gestión de Clientes
      </NavLink>
      <NavLink to="/appointments" style={({ isActive }) => (isActive ? { ...linkStyle, ...activeLinkStyle } : linkStyle)}>
        Gestión de Citas
      </NavLink>
      <NavLink to="/notifications" style={({ isActive }) => (isActive ? { ...linkStyle, ...activeLinkStyle } : linkStyle)}>
        Configuración de Notificaciones
      </NavLink>
      <NavLink to="/users" style={({ isActive }) => (isActive ? { ...linkStyle, ...activeLinkStyle } : linkStyle)}>
        Gestión de Usuarios
      </NavLink>
    </nav>
  );
}
