# Building Vetro from source

Requirements: Node.js 20+ and npm (any OS).

```bash
# 1. Extract this source archive, then in its root:
npm ci          # installs exact dependency versions from package-lock.json
npm run build   # builds the extension into dist/
```

The resulting `dist/` directory contains exactly the files shipped in the
submitted extension package (`manifest.json` at the root, `assets/`, `icons/`,
`index.html`).

Notes for reviewers:

- The build tool is Vite (bundler + minifier). All application sources are in `src/`.
- No code is fetched from the network or generated during the build beyond
  installing the pinned npm dependencies.
- The extension makes no use of remote code at runtime; the only external
  requests are data APIs (openweathermap.org with the user's own key,
  api.coingecko.com, user-added RSS feed URLs) and fonts.googleapis.com.
- Optional: `npm test` runs the unit test suite (101 tests), `npm run lint`
  runs ESLint.
