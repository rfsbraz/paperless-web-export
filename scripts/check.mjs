import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const manifest = JSON.parse(readFileSync('manifest.json'));
const pkg = JSON.parse(readFileSync('package.json'));

assert.equal(manifest.manifest_version, 3);
assert.equal(manifest.version, pkg.version);
assert.equal(manifest.name, 'Paperless Web Export');
assert.deepEqual(manifest.permissions, ['storage', 'activeTab']);
assert.equal(manifest.background.service_worker, 'background.js');
assert.equal(manifest.background.type, 'module');
assert.equal(manifest.content_scripts, undefined, 'Site adapters will register matches later');
assert.equal(
  manifest.host_permissions,
  undefined,
  'Do not request host access until a site adapter or Paperless upload needs it'
);
assert.equal(manifest.optional_host_permissions, undefined);

for (const path of Object.values(manifest.icons)) {
  assert(existsSync(path), `Missing icon ${path}`);
}

function jsFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === 'work') {
      continue;
    }
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      out.push(...jsFiles(path));
    } else if (name.endsWith('.js') || name.endsWith('.mjs')) {
      out.push(path);
    }
  }
  return out;
}

for (const file of jsFiles('.')) {
  execFileSync(process.execPath, ['--check', file]);
  const source = readFileSync(file, 'utf8');
  assert(!/\beval\s*\(|\.innerHTML\s*=/.test(source), `Unsafe execution or rendering in ${file}`);
}

console.log('Manifest, versions, permissions, icons and JavaScript checks passed.');
