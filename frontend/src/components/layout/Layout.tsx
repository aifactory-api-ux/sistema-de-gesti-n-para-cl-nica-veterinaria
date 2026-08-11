import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { tokens } from '../../styles/tokens';

const layoutStyle: React.CSSProperties = {
  display: 'flex',
  height: '100vh',
  backgroundColor: tokens.colors.background_light,
};

const mainContentStyle: React.CSSProperties = {
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
};

const contentStyle: React.CSSProperties = {
  flexGrow: 1,
  padding: tokens.spacing.lg,
  overflowY: 'auto',
};

export default function Layout() {
  return (
    <div style={layoutStyle}>
      <Sidebar />
      <main style={mainContentStyle}>
        <Header />
        <section style={contentStyle} aria-label="Contenido principal">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
