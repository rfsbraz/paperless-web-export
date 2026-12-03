# Paperless Web Export

Browser extension that finds documents, reports, PDFs and statements on websites and exports them to Paperless-ngx. The main use is pages that have no automatic export.

This repository is a scaffold. It builds a Manifest V3 extension for Chrome, Firefox and Edge, but it does not ship any site adapters yet and it does not upload to Paperless-ngx yet. Later sites can be added as plugins; see [src/adapters/README.md](src/adapters/README.md).

## Load an unpacked build

```bash
npm install
npm run build:all
```

- Chrome, Edge, or other Chromium browsers: open the extensions page, turn on developer mode, load unpacked, and choose `dist/chrome` or `dist/edge`.
- Firefox: open `about:debugging#/runtime/this-firefox`, load a temporary add-on, and choose `dist/firefox/manifest.json`.

## Development

```bash
npm run lint
npm run format:check
npm run check
npm test
npm run build:all
npm run test:e2e
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for commit style and the pull request template.

## Documentation

- [Architecture](docs/architecture.md)
- [Privacy](PRIVACY.md)
- [Security](SECURITY.md)
