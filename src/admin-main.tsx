import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import './index.css';
import Admin from './admin/Admin';
import { ImagesProvider } from './store/ImagesContext';

// PWA: telepíthető kezdőképernyőre, appként nyílik.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {});
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ImagesProvider>
      <Admin />
    </ImagesProvider>
  </StrictMode>,
);
