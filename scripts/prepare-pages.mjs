// GitHub Pages előkészítés: az admin külön, kitalálhatatlan útvonalra kerül.
// Az útvonal értéke csak környezeti változóból jön (GitHub secret),
// a repóban és a főoldal kódjában nem szerepel.
import { copyFile, mkdir, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, '..', 'dist');
const adminPath = (process.env.ADMIN_PATH || '').replace(/^\/|\/$/g, '');
if (!/^[a-z0-9][a-z0-9-]{7,}$/.test(adminPath)) {
  console.error('ADMIN_PATH környezeti változó kell, legalább 8 karakteres útvonallal.');
  process.exit(1);
}

const target = path.join(dist, adminPath);
await mkdir(target, { recursive: true });
await rename(path.join(dist, 'admin.html'), path.join(target, 'index.html'));
await copyFile(path.join(dist, 'icon-192.png'), path.join(target, 'icon-192.png'));
await copyFile(path.join(dist, 'icon-512.png'), path.join(target, 'icon-512.png'));
await copyFile(path.join(dist, 'logo-zozi.svg'), path.join(target, 'logo-zozi.svg'));

const manifest = {
  name: 'Zozi Tattoo Admin',
  short_name: 'Zozi Tattoo Admin',
  description: 'Zozi Tattoo Admin, a weboldal képeinek kezeléséhez',
  lang: 'hu',
  start_url: '.',
  scope: '.',
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#050505',
  theme_color: '#050505',
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
await writeFile(path.join(target, 'manifest.json'), JSON.stringify(manifest, null, 2));

const sw = `// Zozi Tattoo Admin PWA service worker: az admin felület gyorsítótárazása.
// API hívások sosem kerülnek gyorsítótárba.
const CACHE = 'zozi-admin-v2';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './manifest.json', './icon-192.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request)),
  );
});
`;
await writeFile(path.join(target, 'sw.js'), sw);
console.log('Admin PWA előkészítve a privát útvonalra.');
