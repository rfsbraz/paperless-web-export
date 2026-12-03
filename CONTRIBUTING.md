# Contributing

Thanks for considering a contribution. Please use a pull request against `main`.

## Setup

```bash
git clone https://github.com/rfsbraz/paperless-web-export.git
cd paperless-web-export
npm install
```

Node 22 or newer is required (see `.nvmrc`).

## Checks

```bash
npm run lint
npm run lint:fix
npm run format:check
npm run format
npm run check
npm test
npm run build:all
npm run test:e2e
```

To try the extension, load the unpacked build as described in the README.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` new behaviour
- `fix:` a bug fix
- `docs:` documentation only
- `chore:` maintenance
- `refactor:` a change that does not fix a bug or add a feature
- `test:` tests only
- `ci:` workflow changes

Pull request titles use the same format. Follow the pull request template.

## Site adapters

New sites belong under `src/adapters/` as plugins. Read [src/adapters/README.md](src/adapters/README.md) before adding one. Do not add broad host permissions, Paperless upload, or store publishing in the same change unless that is the agreed scope.

The extension does not ship runtime npm dependencies. Development tools are pinned in `package-lock.json`. Include lockfile changes in the same commit as the dependency change.

## Releases

Release Please versions the Node package and keeps `manifest.json` in sync. GitHub Releases attach the Chrome, Firefox and Edge zip packages. Store submissions are out of scope for this repository at the moment.
