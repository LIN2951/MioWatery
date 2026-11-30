/* 小手机 Service Worker：处理系统通知并注入独立网易云桌面入口；不缓存资源，不影响网页文件更新。 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// 点通知：回到小手机，并打开对应聊天
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const pid = (e.notification.data || {}).pid || '';
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if ('focus' in c) { await c.focus(); c.postMessage({ type: 'open-chat', pid }); return; }
    }
    if (self.clients.openWindow) await self.clients.openWindow('./' + (pid ? '?openChat=' + encodeURIComponent(pid) : ''));
  })());
});

// 预留：以后做服务器 Web Push 时，推送内容在这里显示
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.title || 'Mio水汪汪', {
    body: d.body || '', tag: d.tag || 'push', data: d.data || {}, icon: d.icon, renotify: true
  }));
});


// Inject only the isolated NetEase desktop bridge into main-site HTML navigations.
// No caching and no modification of API, image, script, or other asset requests.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !['/', '/index.html'].includes(url.pathname)) return;
  event.respondWith((async () => {
    const response = await fetch(request);
    const type = response.headers.get('content-type') || '';
    if (!response.ok || !type.includes('text/html')) return response;
    const original = await response.clone().text();
    if (original.includes('/netease/desktop-bridge.js')) return response;
    const marker = '</body>';
    const at = original.toLowerCase().lastIndexOf(marker);
    if (at < 0) return response;
    const bridgeResponse = await fetch(new URL('/netease/desktop-bridge.js', url));
    if (!bridgeResponse.ok) return response;
    const bridge = await bridgeResponse.text();
    const injected = original.slice(0, at) + '<script>' + bridge + '</script>' + original.slice(at);
    if (injected === original) return response;
    const headers = new Headers(response.headers);
    headers.delete('content-length');
    headers.delete('content-encoding');
    headers.delete('etag');
    return new Response(injected, { status: response.status, statusText: response.statusText, headers });
  })().catch(() => fetch(request)));
});
