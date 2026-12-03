# Site adapters

Site adapters are plugins. Each one knows how to find documents, reports, PDFs or statements on one website.

This repository has no site adapters yet, and it does not upload to Paperless-ngx yet.

## How to add one

1. Add a module next to this file, for example `src/adapters/example-org.js`.
2. Export an adapter object with `id`, `name`, `matches(url)` and `detect({ url, document })`.
3. Register it in `builtinAdapters` in `index.js`.
4. Add unit tests for `matches` and `detect`. Use HTML fixtures, not live credentials.
5. Host access (`host_permissions` or `content_scripts`) should be added only for that site, in the same change.

`detect` must only describe candidates (`title`, `url`, `kind`, optional `mimeType`). Leave Paperless upload to a later, shared export module.
