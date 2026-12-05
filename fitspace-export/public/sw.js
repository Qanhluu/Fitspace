// Bump this value whenever the app shell changes so installed PWAs receive the latest code.
const CACHE = 'fitspace-v37';
const FILES = ['./','./index.html','./style.css','./app.js','./help.js','./help-content.js','./reminders.js','./reminder-plan.js','./membership.js','./routine-sharing.js','./qr-code.js','./wrapped.js','./achievements.js','./onboarding.js','./account.js','./storage-scope.js','./history-backup.js','./training-progress.js','./progress-analytics.js','./today-dashboard.js','./workout-session.js','./adaptive-workout.js','./nutrition.js','./meal-ai.js','./nutrition-model.js','./nutrition-foods.js','./daily-features.js','./i18n.js','./exercises.js','./exercise-library.js','./exercise-media.js','./viewer.js','./movement.js','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(url => new Request(url, {cache:'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('fitspace-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  const request = event.request;
  const path=new URL(request.url).pathname;
  if(path.startsWith('/api/') || ['/signin-with-chatgpt','/signout-with-chatgpt','/callback'].includes(path)) return;
  const navigation = request.mode === 'navigate';
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(self.location.hostname);
  event.respondWith(caches.open(CACHE).then(async cache => {
    if (local) {
      try {
        const response = await fetch(request, {cache:'no-store'});
        const cachedPath = FILES.some(file => new URL(file, self.registration.scope).href === request.url);
        if (response.ok && cachedPath) await cache.put(request, response.clone());
        return response;
      } catch {
        return (await cache.match(request)) || (navigation ? await cache.match('./index.html') : undefined) || Response.error();
      }
    }
    const cached = await cache.match(navigation ? './index.html' : request);
    return cached || fetch(request);
  }));
});

self.addEventListener('notificationclick',event=>{
  const data=event.notification.data;
  if(!data?.fitspaceReminder||typeof data.id!=='string')return;
  event.notification.close();
  event.waitUntil((async()=>{
    const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    // Let the window verify the reminder against the current account's local record.
    const client=clients.find(item=>new URL(item.url).origin===self.location.origin);
    if(client){await client.focus();client.postMessage({fitspaceReminder:data.id});return;}
    const url=new URL('./',self.registration.scope);url.searchParams.set('reminder',data.id);url.hash='workouts';
    await self.clients.openWindow(url.href);
  })());
});
