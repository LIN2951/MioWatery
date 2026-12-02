import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = resolve(root, 'index.html');
const html = readFileSync(htmlPath, 'utf8');

const failures = [];
const opens = (html.match(/<script\b/gi) || []).length;
const closes = (html.match(/<\/script\s*>/gi) || []).length;
if (opens !== closes) {
  failures.push('script tag count mismatch: ' + opens + ' opening, ' + closes + ' closing');
}

if (/^(<<<<<<<|=======|>>>>>>>)(?: .*?)?$/m.test(html)) {
  failures.push('unresolved Git conflict marker found in index.html');
}

const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
const inline = scripts.filter(([, attrs]) => {
  if (/\bsrc\s*=/.test(attrs)) return false;
  const type = attrs.match(/\btype\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
  return !type || type === 'text/javascript' || type === 'application/javascript' || type === 'module';
});

if (!inline.length) failures.push('no inline JavaScript blocks found');

for (let i = 0; i < inline.length; i += 1) {
  try {
    new Script(inline[i][2], { filename: 'index.html:inline-script-' + (i + 1) });
  } catch (error) {
    failures.push('inline script ' + (i + 1) + ': ' + error.message);
  }
}

try {
  // Classic inline script tags share one global lexical scope in the browser.
  // Compile them together as well, so duplicate top-level let/const declarations
  // introduced by a merge are caught before deployment.
  new Script(inline.map(([, , body]) => body).join('\n;\n'), {
    filename: 'index.html:combined-inline-scripts'
  });
} catch (error) {
  failures.push('combined inline scripts: ' + error.message);
}

const required = [
  ['chat message list', 'id="msgs"'],
  ['chat input', 'id="ta"'],
  ['send control', 'id="send"'],
  ['image upload input', 'id="chat-image-file"'],
  ['audio/video upload input', 'id="chat-clip-file"'],
  ['audio/video menu action', 'id="pm-clip"'],
  ['MCP content panel', 'id="mc-body"'],
  ['existing chat database', 'xiaoshouji-v62-store'],
  ['audio/video attachment store', 'xsj-clips'],
  ['NetEase module', 'netease']
];

for (const [label, marker] of required) {
  if (!html.includes(marker)) failures.push('required MioWatery feature marker missing: ' + label + ' (' + marker + ')');
}

if (failures.length) {
  console.error('MioWatery merge guard FAILED');
  for (const failure of failures) console.error('- ' + failure);
  process.exitCode = 1;
} else {
  console.log('MioWatery merge guard PASSED: ' + inline.length + ' inline scripts parsed; critical chat, media, storage and NetEase markers present.');
}
