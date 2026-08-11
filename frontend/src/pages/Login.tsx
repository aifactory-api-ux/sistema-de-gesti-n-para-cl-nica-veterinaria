import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../hooks/useAuth';
import { tokens } from '../styles/tokens';

const containerStyle: React.CSSProperties = {
  maxWidth: 400,
  margin: 'auto',
  marginTop: tokens.spacing.xxl,
  padding: tokens.spacing.lg,
  backgroundColor: tokens.colors.background_white,
  borderRadius: tokens.radii.md,
  boxShadow: tokens.shadows.md,
  fontFamily: tokens.typography.font_family_primary,
};

const titleStyle: React.CSSProperties = {
  fontSize: tokens.typography.heading_2.font_size,
  fontWeight: tokens.typography.heading_2.font_weight as number,
  marginBottom: tokens.spacing.lg,
  color: tokens.colors.text_dark,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: tokens.spacing.sm,
  marginBottom: tokens.spacing.md,
  borderRadius: tokens.radii.sm,
  border: `1px solid ${tokens.colors.border}`,
  fontSize: tokens.typography.body_large.font_size,
};

const buttonStyle: React.CSSProperties = {
  width: '100%',
  padding: tokens.spacing.md,
  backgroundColor: tokens.colors.primary,
  color: tokens.colors.background_white,
  border: 'none',
  borderRadius: tokens.radii.sm,
  cursor: 'pointer',
  fontSize: tokens.typography.body_large.font_size,
  fontWeight: 600,
  transition: 'background-color 0.3s ease',
};

const buttonHoverStyle: React.CSSProperties = {
  backgroundColor: tokens.colors.primary_dark,
};

export default function Login() {
  const login = useAuthStore(state => state.login);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [hover, setHover] = useState(false);

  if (isAuthenticated) {
    navigate('/dashboard');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err) {
      setError('Usuario o contrasea incorrectos');
    }
  }

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>Iniciar Sesin</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nombre de usuario"
          value={username}
          onChange={e => setUsername(e.target.value)}
          style={inputStyle}
          required
          autoFocus
          aria-label="Nombre de usuario"
        />
        <input
          type="password"
          placeholder="Contrasea"
          value={password}
          onChange={e => setPassword(e.target.value)}
          style={inputStyle}
          required
          aria-label="Contrasea"
        />
        {error && <div style={{ color: tokens.colors.error, marginBottom: tokens.spacing.md }}>{error}</div>}
        <button
          type="submit"
          style={hover ? { ...buttonStyle, ...buttonHoverStyle } : buttonStyle}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          aria-label="Iniciar sesin"
        >
          Entrar
        </button>
      </form>
    </div>
  );
}
