import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Acme foundations first (token variables + component styles), then the docs chrome.
import '@acme/ds/foundations.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/pages.css';
import { App } from './app/App';

const root = document.getElementById('root');
if (!root) throw new Error('#root missing');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
