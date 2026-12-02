import { readFileSync } from 'node:fs';

for (const file of ['index.html', 'sw.js', 'netease/desktop-bridge.js']) {
  new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(file));
}

const html = readFileSync('index.html', 'utf8');
const sw = readFileSync('sw.js', 'utf8');
const bridge = readFileSync('netease/desktop-bridge.js', 'utf8');

// Follow the HTML parser's raw-text behavior: while inside a script element,
// only a real </script> token closes it. Do not count tag-like text in JS strings.
function readScriptElements(source) {
  const elements = [];
  let cursor = 0;
  while (cursor < source.length) {
    const start = source.toLowerCase().indexOf('<script', cursor);
    if (start < 0) break;
    const boundary = source[start + 7];
    if (boundary && !/[\s/>]/.test(boundary)) {
      cursor = start + 7;
      continue;
    }
    const openEnd = source.indexOf('>', start + 7);
    if (openEnd < 0) throw new Error('Unclosed <script> opening tag.');
    const closeStart = source.toLowerCase().indexOf('</script', openEnd + 1);
    if (closeStart < 0) throw new Error('A <script> element has no closing </script> token.');
    const closeBoundary = source[closeStart + 8];
    if (closeBoundary && !/[\s>]/.test(closeBoundary)) {
      throw new Error('Malformed script closing token.');
    }
    const closeEnd = source.indexOf('>', closeStart + 8);
    if (closeEnd < 0) throw new Error('Malformed script closing tag.');
    elements.push({
      attrs: source.slice(start + 7, openEnd),
      body: source.slice(openEnd + 1, closeStart)
    });
    cursor = closeEnd + 1;
  }
  return elements;
}

const scriptTags = readScriptElements(html);
if (scriptTags.length === 0) throw new Error('No application script elements found.');

const scriptSources = [];
for (let i = 0; i < scriptTags.length; i++) {
  const attrs = scriptTags[i].attrs;
  const src = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
  if (src) {
    scriptSources.push(src[1]);
    continue;
  }

  const body = scriptTags[i].body;
  if (!body.trim()) continue;
  const type = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1] || '';
  if (type && !/^(?:text|application)\/(?:java|ecma)script$/i.test(type)) continue;

  try {
    new Function(body);
  } catch (error) {
    throw new Error('Inline script #' + (i + 1) + ' has a syntax error: ' + error.message);
  }
}

if (new Set(scriptSources).size !== scriptSources.length) {
  throw new Error('Duplicate external script source detected.');
}

const bridgeTag = '<script src="/netease/desktop-bridge.js" defer>';
const bridgeTagCount = html.split(bridgeTag).length - 1;
if (bridgeTagCount !== 1) {
  throw new Error('Expected exactly one canonical NetEase bridge entry; found ' + bridgeTagCount);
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
if (!exportTemplate.includes("+'<'+'script type=")) {
  throw new Error('Exported JSON script opener is not assembled safely.');
}
if (!exportTemplate.includes('<\\/script>')) {
  throw new Error('Exported JSON script closer is not escaped safely.');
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
