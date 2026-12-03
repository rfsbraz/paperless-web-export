/**
 * Site adapters are plugins that know how to find documents on one site.
 * This scaffold ships with an empty registry. Add a module under
 * src/adapters/, export an adapter, and register it here when it is ready.
 *
 * An adapter is:
 *   {
 *     id: 'unique-id',
 *     name: 'Site name',
 *     matches(url): boolean,          // url is a URL
 *     detect({ url, document }): []   // returns document candidates
 *   }
 *
 * A candidate is:
 *   { title: string, url: string, kind: 'pdf' | 'statement' | 'report' | 'document', mimeType?: string }
 *
 * Do not put Paperless upload logic in an adapter. Detection only.
 */

const REQUIRED = ['id', 'name', 'matches', 'detect'];

export function assertAdapter(adapter) {
  if (adapter == null || typeof adapter !== 'object') {
    throw new Error('Adapter must be an object');
  }
  for (const key of REQUIRED) {
    if (adapter[key] == null) {
      throw new Error(`Adapter is missing ${key}`);
    }
  }
  if (typeof adapter.id !== 'string' || adapter.id.trim() === '') {
    throw new Error('Adapter id must be a non-empty string');
  }
  if (typeof adapter.name !== 'string' || adapter.name.trim() === '') {
    throw new Error('Adapter name must be a non-empty string');
  }
  if (typeof adapter.matches !== 'function' || typeof adapter.detect !== 'function') {
    throw new Error('Adapter matches and detect must be functions');
  }
  return adapter;
}

export function createRegistry(initial = []) {
  const adapters = [];
  const registry = {
    register(adapter) {
      const next = assertAdapter(adapter);
      if (adapters.some(existing => existing.id === next.id)) {
        throw new Error(`Adapter id already registered: ${next.id}`);
      }
      adapters.push(next);
      return registry;
    },
    list() {
      return adapters.slice();
    },
    detect(url, context = {}) {
      const target = url instanceof URL ? url : new URL(String(url));
      const payload = { ...context, url: target };
      const candidates = [];
      for (const adapter of adapters) {
        if (!adapter.matches(target)) {
          continue;
        }
        const found = adapter.detect(payload);
        if (found == null) {
          continue;
        }
        if (!Array.isArray(found)) {
          throw new Error(`Adapter ${adapter.id} detect() must return an array`);
        }
        candidates.push(...found);
      }
      return candidates;
    }
  };
  for (const adapter of initial) {
    registry.register(adapter);
  }
  return registry;
}

// Built-in adapters will be registered here as each site plugin lands.
export const builtinAdapters = [];

export const registry = createRegistry(builtinAdapters);
