import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
// Los tokens van primero: base.css y los componentes dependen de sus variables.
import './styles/tokens.css';
import './styles/base.css';
// Keyframes compartidos y la transición lista ⇄ detalle (spec 12).
import './styles/motion.css';

const container = document.getElementById('root');
if (!container) throw new Error('No existe #root en index.html');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
