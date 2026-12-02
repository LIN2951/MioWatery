import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

const files = ['index.html', 'sw.js', 'netease/desktop-bridge.js'];
for (const file of files) {
  const bytes = readFileSync(file);
  new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

const html = readFileSync('index.html', 'utf8');
const sw = readFileSync('sw.js', 'utf8');
const bridge = readFileSync('netease/desktop-bridge.js', 'utf8');

const exportStart = html.indexOf("const html='<!DOCTYPE html>");
const exportEnd = html.indexOf("xsjDl(new Blob", exportStart);
if (exportStart < 0 || exportEnd < 0) {
  throw new Error('Could not locate the chat HTML export template for script-terminator validation.');
}
const exportTemplate = html.slice(exportStart, exportEnd);
if (exportTemplate.includes('</script')) {
  throw new Error('Chat HTML export template contains an unescaped </script> that can terminate the parent inline script.');
}
if (!exportTemplate.includes('<\\/script')) {
  throw new Error('Chat HTML export template must escape every embedded script closing tag.');
}

// Walk HTML script elements as the HTML parser does: never scan for a new
// opening tag until the current raw-text script element has ended.
const scriptElements = [];
let cursor = 0;
while (true) {
  const start = html.indexOf('<script', cursor);
  if (start < 0) break;
  const openEnd = html.indexOf('>', start);
  const closeStart = html.indexOf('</script', openEnd + 1);
  if (openEnd < 0 || closeStart < 0) {
    throw new Error('Unclosed script element found in index.html.');
  }
  const tag = html.slice(start, openEnd + 1);
  const attrs = tag.slice('<script'.length, -1);
  const source = html.slice(openEnd + 1, closeStart);
  scriptElements.push({ tag, attrs, source });
  cursor = html.indexOf('>', closeStart) + 1;
}

let checkedInlineScripts = 0;
for (const element of scriptElements) {
  if (/\bsrc\s*=/.test(element.attrs) || /\btype\s*=\s*["']application\/json["']/i.test(element.attrs)) continue;
  checkedInlineScripts++;
  new Script(element.source, { filename: 'index.html:inline-script-' + checkedInlineScripts });
}
if (!checkedInlineScripts) throw new Error('No inline JavaScript blocks were syntax-checked.');

const tags = scriptElements
  .map(element => element.tag)
  .filter(tag => tag.includes('netease/desktop-bridge.js'));
if (tags.length !== 1 || tags[0] !== '<script src="/netease/desktop-bridge.js" defer>') {
  throw new Error('Expected exactly one canonical deferred NetEase bridge tag; found ' + tags.length + ': ' + tags.join(' | '));
}
if (sw.includes('event.respondWith') ||
    sw.includes("addEventListener('fetch'") ||
    sw.includes('addEventListener("fetch"')) {
  throw new Error('Service Worker must not rewrite/inject HTML; bridge loading belongs to index.html only.');
}
if (!bridge.includes('window.__MIO_NETEASE_DESKTOP_BRIDGE_LOADED__')) {
  throw new Error('NetEase bridge is missing its duplicate-initialization guard.');
}
console.log('Release invariants passed: UTF-8, single bridge entry, no SW HTML injection, init guard, escaped export scripts, and ' + checkedInlineScripts + ' inline script syntax checks.');
