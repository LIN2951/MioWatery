import { readFileSync } from 'node:fs';

for (const file of ['index.html', 'sw.js', 'netease/desktop-bridge.js']) {
  new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(file));
}

const html = readFileSync('index.html', 'utf8');
const sw = readFileSync('sw.js', 'utf8');
const bridge = readFileSync('netease/desktop-bridge.js', 'utf8');

// Check the HTML parser boundary before validating any feature-specific code.
const openScriptCount = (html.match(/<script\\b/gi) || []).length;
const closeScriptCount = (html.match(/<\\/script\\s*>/gi) || []).length;
if (openScriptCount !== closeScriptCount) {
  throw new Error('HTML script tag count mismatch: ' + openScriptCount + ' opening / ' + closeScriptCount + ' closing.');
}

const scriptTags = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script\\s*>/gi)];
if (scriptTags.length !== openScriptCount) {
  throw new Error('Could not safely parse every HTML script element.');
}

// Parse every classic inline JavaScript block. JSON/data script elements are not executable.
for (let i = 0; i < scriptTags.length; i++) {
  const attrs = scriptTags[i][1];
  const body = scriptTags[i][2];
  if (/\\bsrc\\s*=/i.test(attrs) || !body.trim()) continue;
  const type = (attrs.match(/\\btype\\s*=\\s*["']?([^"'\\s>]+)/i) || [])[1] || '';
  if (type && !/^(?:text|application)\\/(?:java|ecma)script$/i.test(type)) continue;
  try {
    new Function(body);
  } catch (error) {
    throw new Error('Inline script #' + (i + 1) + ' has a syntax error: ' + error.message);
  }
}

const exportStart = html.indexOf("const html='<!DOCTYPE html>");
const exportEnd = html.indexOf('xsjDl(new Blob', exportStart);
if (exportStart < 0 || exportEnd < 0) {
  throw new Error('Chat HTML export template not found.');
}
const exportTemplate = html.slice(exportStart, exportEnd);
for (const forbidden of ['</script', '<script', 'netease/desktop-bridge.js']) {
  if (exportTemplate.includes(forbidden)) {
    throw new Error('Unsafe HTML parser token in chat export template: ' + forbidden);
  }
}
if (!exportTemplate.includes("+'<'+'script type=\\"application/json\\"") ||
    !exportTemplate.includes('<\\\\/script')) {
  throw new Error('Exported JSON script tags are not safely assembled.');
}

const bridgeTag = '<script src="/netease/desktop-bridge.js" defer>';
const bridgeTagCount = html.split(bridgeTag).length - 1;
if (bridgeTagCount !== 1) {
  throw new Error('Expected exactly one canonical NetEase bridge entry; found ' + bridgeTagCount);
}

const scriptSources = [...html.matchAll(/<script\\b([^>]*)\\bsrc\\s*=\\s*["']([^"']+)["'][^>]*>/gi)]
  .map(match => match[2]);
if (new Set(scriptSources).size !== scriptSources.length) {
  throw new Error('Duplicate external script source detected.');
}

if (sw.includes('event.respondWith') ||
    sw.includes("addEventListener('fetch'") ||
    sw.includes('addEventListener("fetch"')) {
  throw new Error('Service Worker must not rewrite/inject HTML.');
}
if (!bridge.includes('window.__MIO_NETEASE_DESKTOP_BRIDGE_LOADED__')) {
  throw new Error('Missing NetEase bridge initialization guard.');
}

console.log('Release invariants passed: UTF-8, HTML script boundaries, inline JavaScript syntax, safe export template, one bridge entry, unique script sources, no SW HTML injection, and init guard.');
