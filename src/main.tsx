import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Shell } from './Shell';
import '@fontsource-variable/inter';
import './styles/tokens.css';
import './styles/global.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('В index.html нет элемента #root');
}

createRoot(root).render(
  <StrictMode>
    <Shell />
  </StrictMode>,
);
