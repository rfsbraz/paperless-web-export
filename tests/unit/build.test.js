import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  FIREFOX_EXTENSION_ID,
  FIREFOX_MIN_VERSION,
  manifestFor,
  runtimeFiles
} from '../../scripts/build-multi.mjs';

test('browser packages share the source version and isolate Firefox background settings', () => {
  const source = JSON.parse(readFileSync('manifest.json'));
  for (const browser of ['chrome', 'edge', 'firefox']) {
    const manifest = manifestFor(browser, source);
    assert.equal(manifest.version, source.version);
    assert.deepEqual(manifest.permissions, source.permissions);
    assert.equal(manifest.host_permissions, undefined);
    if (browser === 'firefox') {
      assert.equal(manifest.background.page, 'background.html');
      assert.equal(manifest.minimum_chrome_version, undefined);
      assert.equal(manifest.browser_specific_settings.gecko.id, FIREFOX_EXTENSION_ID);
      assert.equal(
        manifest.browser_specific_settings.gecko.strict_min_version,
        FIREFOX_MIN_VERSION
      );
      assert.deepEqual(manifest.browser_specific_settings.gecko.data_collection_permissions, {
        required: ['none']
      });
    } else {
      assert.equal(manifest.background.service_worker, 'background.js');
      assert.equal(manifest.background.type, 'module');
      assert.equal(manifest.browser_specific_settings, undefined);
    }
  }
  const files = runtimeFiles();
  assert(files.includes('popup.js'));
  assert(files.includes('background.js'));
  assert(files.includes('src/adapters/index.js'));
  assert(files.includes('LICENSE'));
  assert(!files.some(file => /(^|\/)(tests?|package|node_modules)/.test(file)));
});
