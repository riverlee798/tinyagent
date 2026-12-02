# Publishing `@tinyagent/core` to npm

The TypeScript package lives in [`core/`](../core/). Published artifacts are the compiled `dist/` output and [`core/README.md`](../core/README.md).

## Prerequisites

- An npm account with permission to publish `@tinyagent/core` (create the `@tinyagent` scope org on npm if needed).
- Log in locally: `npm login`
- Version bumped in [`core/package.json`](../core/package.json) when releasing.

## Build and verify locally

From the repository root:

```bash
npm test --prefix core
```

This runs `tsc` and the Node test suite (`test/*.test.mjs` against `dist/`).

## Dry run (recommended)

```bash
cd core
npm pack --dry-run
```

Confirm the tarball only includes `dist/`, `README.md`, and `package.json`.

## Publish

```bash
cd core
npm publish
```

`prepublishOnly` runs `npm run build` automatically before upload.

`publishConfig.access` is set to `"public"` so the scoped package installs without `--access public`.

## After publish

- Tag the release in git if your workflow uses version tags.
- Update root docs or changelogs if the version changed.
- Smoke-install elsewhere: `npm install @tinyagent/core@<version>`

## Notes

- No `bin` entry — consumers import the library via `import { TinyAgent, … } from "@tinyagent/core"`.
- Subpath exports: `@tinyagent/core/patterns/react`, `reflect`, `multi`.