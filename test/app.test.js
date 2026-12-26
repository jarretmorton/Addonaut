// Small checks on the files themselves. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const exists = (path) => existsSync(new URL(`../${path}`, import.meta.url));
const html = read('index.html');
const script = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];

test('the version is the same everywhere', () => {
  const version = script.match(/APP_VERSION = "([\d.]+)"/)[1];
  const stamped = [...script.matchAll(/from "\.\/[\w.]+\?v=([\d.]+)"/g)].map((m) => m[1]);
  assert.deepEqual(stamped, [version, version], 'the gemini.js and backup.js imports carry ?v=');
});

test('the script parses', () => {
  execFileSync(process.execPath, ['--input-type=module', '--check'], { input: script, stdio: ['pipe', 'pipe', 'inherit'] });
});

test('every name used from the shared files is exported there', async () => {
  const gemini = await import('../gemini.js');
  const backup = await import('../backup.js');
  const used = [...new Set([...script.matchAll(/\bG\.(\w+)/g)].map((m) => m[1]))];
  assert.ok(used.length);
  for (const name of used) assert.ok(name in gemini, `gemini.js exports ${name}`);
  const named = script.match(/import \{([^}]+)\} from "\.\/backup\.js/)[1].split(',').map((n) => n.trim());
  for (const name of named) assert.ok(name in backup, `backup.js exports ${name}`);
});

test('every element looked up by id is on the page', () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const [, id] of script.matchAll(/\bid:"([^"]+)"/g)) ids.add(id);   // built by the script
  const wanted = [...script.matchAll(/\$\("#([\w-]+)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(wanted)].filter((id) => !ids.has(id)), []);
});

test('the icons and manifest exist', () => {
  const { icons } = JSON.parse(read('manifest.webmanifest'));
  const linked = [...html.matchAll(/<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(icons.length && linked.length);
  for (const path of [...icons.map((i) => i.src), ...linked]) assert.ok(exists(path), path);
});
