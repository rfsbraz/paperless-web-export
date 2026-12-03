# Architecture

Paperless Web Export is a Manifest V3 browser extension. Chrome and Edge use a module service worker. Firefox uses `background.html` to load the same module, because this build does not rely on Chrome-only APIs.

```
popup  -->  background  -->  site adapter registry
                                  \
                                   each adapter detects candidates on one site
```

## Layers

- `popup.html` / `popup.js` show the current adapter count and that upload is not implemented. They talk to the background with `chrome.runtime.sendMessage`.
- `background.js` is the message router. It lists adapters and can run `detect` against the registry. It does not send files anywhere.
- `src/adapters/` is the plugin hook. `createRegistry()` keeps a list of adapters. `builtinAdapters` is empty until a site plugin is added.

## Adding a site

A site adapter implements `id`, `name`, `matches(url)` and `detect({ url, document })`. Register it in `builtinAdapters`. Host permissions and content scripts should be added only with that adapter, for that site. Keep Paperless upload in a later shared module, not in the adapter.

## Builds

`scripts/build-multi.mjs` copies the runtime files, writes a per-browser manifest, and zips `dist/paperless-web-export-<version>-<browser>.zip`. `scripts/sync-version.mjs` copies the version from `package.json` into `manifest.json`. Release Please also updates `manifest.json` through `release-please-config.json`.
