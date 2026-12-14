// Service worker: lưu cache để chơi offline
const V = 'bdg-v4';
const FILES = ['./','index.html','css/style.css','css/theme.css','js/zh.js','js/audio.js','js/scene.js','js/game.js','js/data/lessons-b1.js','js/data/lessons-b2.js','js/data/content.js','js/data/dict-fallback.js','fonts/Cubic_11.woff2','fonts/VT323-vi.woff2','fonts/VT323-ext.woff2','fonts/VT323-latin.woff2','icon.svg','manifest.webmanifest'];
self.addEventListener('install', e=>{ e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate', e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch', e=>{
  if(e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r=>{ const cp = r.clone(); if(r.ok && new URL(e.request.url).origin === location.origin) caches.open(V).then(c=>c.put(e.request, cp)); return r; }).catch(()=>caches.match(e.request)));
});
