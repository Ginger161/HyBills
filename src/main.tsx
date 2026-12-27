import { initNav, startHashSync } from './nav/url';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './design/global.css';
import App from './App';
import { initTheme } from './design/theme';
import { startSync } from './demo/store';

initTheme();
startSync();
const dev = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
initNav(
  dev?.get('start') ?? undefined,
  dev?.get('p') ?? undefined,
  dev?.get('section') ?? undefined,
);
startHashSync();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
