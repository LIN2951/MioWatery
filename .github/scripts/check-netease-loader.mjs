import { readFileSync } from 'node:fs';

for (const file of ['index.html', 'sw.js', 'netease/desktop-bridge.js']) {
  new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(file));
}

const html = readFileSync('index.html', 'utf8');
const sw = readFileSync('sw.js', 'utf8');
const bridge = readFileSync('netease/desktop-bridge.js', 'utf8');

const exportStart = html.indexOf("const html='<!DOCTYPE html>");
const exportEnd = html.indexOf('xsjDl(new Blob', exportStart);
if (exportStart < 0 || exportEnd < 0) throw new Error('Chat export template not found.');
const exportTemplate = html.slice(exportStart, exportEnd);
for (const forbidden of ['</script', 'netease/desktop-bridge.js']) {
  if (exportTemplate.includes(forbidden)) throw new Error('Unsafe token in chat export template: ' + forbidden);
}
if (!exportTemplate.includes('<\\/script')) throw new Error('Export template must escape its JSON script closing tag.');

const bridgeTag = '<script src="/netease/desktop-bridge.js" defer>';
if (html.split(bridgeTag).length - 1 !== 1) throw new Error('Expected one canonical NetEase bridge entry.');
if (sw.includes('event.respondWith') ||
    sw.includes("addEventListener('fetch'") ||
    sw.includes('addEventListener("fetch"')) throw new Error('Service Worker must not rewrite HTML.');
if (!bridge.includes('window.__MIO_NETEASE_DESKTOP_BRIDGE_LOADED__')) throw new Error('Missing bridge init guard.');

console.log('Release invariants passed: UTF-8, one bridge entry, no SW HTML injection, init guard, and safe chat export script terminator.');
