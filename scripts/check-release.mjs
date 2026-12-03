import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { releaseNotes } from './changelog.mjs';
const version = JSON.parse(readFileSync('package.json')).version;
const released = JSON.parse(readFileSync('.release-please-manifest.json'))['.'];
assert.equal(released, version, 'The release PR must keep the Release Please manifest in sync.');
assert(releaseNotes(readFileSync('CHANGELOG.md', 'utf8'), version));
console.log(`Version ${version} and its changelog notes are present.`);
if (process.env.GITHUB_BASE_REF) {
  const base = JSON.parse(
    execFileSync('git', ['show', `origin/${process.env.GITHUB_BASE_REF}:package.json`], {
      encoding: 'utf8'
    })
  ).version;
  const parts = version.split('.').map(Number);
  const previous = base.split('.').map(Number);
  const changed = parts.findIndex((value, index) => value !== previous[index]);
  assert(
    changed >= 0 && parts[changed] > previous[changed],
    `Version ${version} must be greater than base version ${base}.`
  );
}
