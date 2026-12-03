import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const workflow = readFileSync('.github/workflows/release.yml', 'utf8').replace(/\r\n/g, '\n');
const ci = readFileSync('.github/workflows/ci.yml', 'utf8');

test('release-please creates GitHub releases with browser zip packages', () => {
  assert.match(workflow, /googleapis\/release-please-action@v4/);
  assert.match(workflow, /secrets\.RELEASE_PLEASE_TOKEN/);
  assert.match(workflow, /softprops\/action-gh-release@v3/);
  assert.match(workflow, /files: dist\/\*-\*\.zip/);
  assert.match(workflow, /dist\/\*-chrome\.zip/);
  assert.match(workflow, /dist\/\*-firefox\.zip/);
  assert.match(workflow, /dist\/\*-edge\.zip/);
});

test('release and CI do not publish to extension stores or use store credentials', () => {
  const combined = workflow + '\n' + ci;
  assert.doesNotMatch(
    combined,
    /chrome-extension-upload|CHROME_REFRESH_TOKEN|CHROME_CLIENT_SECRET/
  );
  assert.doesNotMatch(combined, /AMO_|WEB_EXT_|edge-addon|EDGE_API_KEY|EDGE_CLIENT_ID/);
  assert.doesNotMatch(combined, /publish-to-chrome|publish-to-firefox|publish-to-edge/);
  assert.doesNotMatch(combined, /store-listing|store-credentials|store-drift/);
});
