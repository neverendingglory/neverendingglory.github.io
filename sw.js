'use strict';

// Install one consistent editor version. Leave other apps on the same origin alone.
const prefix = 'haku-press-' + self.registration.scope + '-';
const version = prefix + '43.02';
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    const index = await fetch('./index.html', {cache:'reload'});
    if (!index.ok) throw Error('Editor unavailable');
    const html = await index.clone().text();
    const modules = Array.from(html.matchAll(/<script[^>]+src="((?:js|vendor)\/[^"]+\.js)"/g), m => m[1]);
    if (!modules.includes('js/app.js')) throw Error('Missing studio modules');
    await cache.addAll([...new Set([...modules,'styles.css','css/tokens-base.css','css/layout-chrome.css','css/foils-studio.css','css/modals-themes.css','css/workspace.css','css/printshop.css','css/studio-choices.css','vendor/layout.css','vendor/coloris.min.css','favicon.svg',
      'apple-touch-icon.png','icon-192.png','icon-512.png','manifest.webmanifest',
      'js/creatures.js','js/crest-paths.js','js/colour-engine.js',
      'vendor/jszip.min.js','vendor/pdf-lib.min.js','vendor/jsQR.min.js','vendor/opentype.min.js',
      'vendor/imagetracer_v1.2.6.min.js'])].map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
    await cache.put('./index.html',index.clone());
    await cache.put('./',index);
  })());
});
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for(const name of await caches.keys()) if((name.startsWith(prefix) || name.startsWith('haku-press-v')) && name!==version)await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    const hit=await cache.match(req,{ignoreSearch:true});
    if(hit)return hit;
    const resp=await fetch(req);
    if(resp.ok && new URL(req.url).pathname.includes('/fonts/')) {
      try {await cache.put(req,resp.clone())}catch{}
    }
    return resp;
  })());
});
