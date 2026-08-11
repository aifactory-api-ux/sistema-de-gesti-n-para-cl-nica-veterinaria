import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { useAuthStore } from './hooks/useAuth';
import App from './App';
import './App.css';

const rootElement = document.getElementById('root');
const root = ReactDOM.createRoot(rootElement!);

useAuthStore.getState().fetchMe();

root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
