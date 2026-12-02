import { readFileSync } from 'node:fs';

const files = ['index.html', 'sw.js', 'netease/desktop-bridge.js'];
for (const file of files) {
  const bytes = readFileSync(file);
  new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

const html = readFileSync('index.html', 'utf8');
const sw = readFileSync('sw.js', 'utf8');
const bridge = readFileSync('netease/desktop-bridge.js', 'utf8');

const tags = (html.match(/<script[^>]*>/g) || [])
  .filter(tag => tag.includes('netease/desktop-bridge.js'));
if (tags.length !== 1 || tags[0] !== '<script src="/netease/desktop-bridge.js" defer>') {
  throw new Error(`Expected exactly one canonical deferred NetEase bridge tag; found ${tags.length}: ${tags.join(' | ')}`);
}
if (sw.includes('event.respondWith') ||
    sw.includes("addEventListener('fetch'") ||
    sw.includes('addEventListener("fetch"')) {
  throw new Error('Service Worker must not rewrite/inject HTML; bridge loading belongs to index.html only.');
}
if (!bridge.includes('window.__MIO_NETEASE_DESKTOP_BRIDGE_LOADED__')) {
  throw new Error('NetEase bridge is missing its duplicate-initialization guard.');
}
console.log('Release invariants passed: UTF-8, single bridge entry, no SW HTML injection, init guard.');
