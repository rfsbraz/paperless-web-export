import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  assertAdapter,
  builtinAdapters,
  createRegistry,
  registry
} from '../../src/adapters/index.js';
import { handleMessage } from '../../background.js';

const example = {
  id: 'example-org',
  name: 'Example',
  matches(url) {
    return url.hostname === 'example.org';
  },
  detect({ url }) {
    return [{ title: 'Statement', url: new URL('/statement.pdf', url).href, kind: 'statement' }];
  }
};

test('the built-in registry starts empty', () => {
  assert.deepEqual(builtinAdapters, []);
  assert.deepEqual(registry.list(), []);
  assert.deepEqual(registry.detect('https://example.org/billing'), []);
});

test('register rejects an incomplete adapter', () => {
  const local = createRegistry();
  assert.throws(() => local.register({}), /missing id/);
  assert.throws(
    () => assertAdapter({ id: 'x', name: 'X', matches() {}, detect: 1 }),
    /must be functions/
  );
});

test('a registered adapter is used only on matching URLs', () => {
  const local = createRegistry();
  local.register(example);
  assert.deepEqual(
    local.list().map(adapter => adapter.id),
    ['example-org']
  );
  assert.deepEqual(local.detect('https://other.example/billing'), []);
  assert.deepEqual(local.detect('https://example.org/billing'), [
    { title: 'Statement', url: 'https://example.org/statement.pdf', kind: 'statement' }
  ]);
});

test('list returns a shallow copy', () => {
  const local = createRegistry([example]);
  const listed = local.list();
  listed.pop();
  assert.equal(local.list().length, 1);
});

test('duplicate adapter ids are rejected', () => {
  const local = createRegistry([example]);
  assert.throws(() => local.register({ ...example }), /already registered/);
});

test('background message handlers list adapters and run detect', () => {
  assert.deepEqual(handleMessage({ type: 'adapters:list' }), { adapters: [] });
  assert.deepEqual(handleMessage({ type: 'adapters:detect', url: 'https://example.org/' }), {
    candidates: []
  });
  assert.equal(handleMessage({ type: 'unknown' }), undefined);
});
