import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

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
for (const forbidden of ['</script', '<script', 'netease/desktop-bridge.js']) {
  if (exportTemplate.includes(forbidden)) {
    throw new Error('Unsafe token in chat export template: ' + forbidden);
  }
}
if (!exportTemplate.includes("<scr'+'ipt type=\"application/json\"") ||
    !exportTemplate.includes('<\\/script')) {
  throw new Error('Exported JSON script tags must be safely assembled and closed.');
}

// Tokenize actual HTML script elements. Script-like strings inside a JS body
// are not treated as new HTML elements; only a literal closing tag ends it.
const scriptElements = [];
let cursor = 0;
while (true) {
  const start = html.indexOf('<script', cursor);
  if (start < 0) break;
  const openEnd = html.indexOf('>', start);
  if (openEnd < 0) throw new Error('Malformed script opening tag.');
  const closeStart = html.indexOf('</script', openEnd + 1);
  if (closeStart < 0) throw new Error('Unclosed script element.');
  const tag = html.slice(start, openEnd + 1);
  const attrs = tag.slice(7, -1);
  const source = html.slice(openEnd + 1, closeStart);
  scriptElements.push({ tag, attrs, source });
  cursor = closeStart + 9;
}

let checked = 0;
for (const item of scriptElements) {
  if (/\bsrc\s*=/.test(item.attrs) ||
      /\btype\s*=\s*["']application\/json["']/i.test(item.attrs)) continue;
  new Script(item.source, { filename: 'index.html:inline-' + (++checked) });
}
if (!checked) throw new Error('No inline JavaScript was syntax checked.');

const bridgeTag = '<script src="/netease/desktop-bridge.js" defer>';
if (html.split(bridgeTag).length - 1 !== 1) throw new Error('Expected one canonical NetEase bridge entry.');
if (sw.includes('event.respondWith') ||
    sw.includes("addEventListener('fetch'") ||
    sw.includes('addEventListener("fetch"')) throw new Error('Service Worker must not rewrite HTML.');
if (!bridge.includes('window.__MIO_NETEASE_DESKTOP_BRIDGE_LOADED__')) throw new Error('Missing bridge init guard.');

console.log('Release invariants passed: UTF-8, ' + checked + ' inline scripts parsed, one bridge entry, no SW HTML injection, init guard, safe export template.');
