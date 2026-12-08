# Web Games Hub

A hub of browser games for PC and mobile. Make 10, Sudoku, and Color Lines remain standalone HTML/CSS/JavaScript pages. FLUXWELL (Tetris) alone uses React, TypeScript, Tailwind CSS and Vite.

## Deploy on GitHub Pages

1. Copy the project files into the existing Git repository (including the hidden `.github/workflows/deploy.yml` and `.gitignore`). Keep the repository's existing `.git` directory; it is not part of this source distribution.
2. In the GitHub repository, open **Settings > Pages > Build and deployment** and select **GitHub Actions** as the source.
3. Commit all changed files, including `package.json` and `package-lock.json`, and push to `main`.
4. Open the **Actions** tab to see the build and deployment. The workflow also checks pull requests and can be started manually via **Run workflow**.

Expected site for the original repository: <https://marcelzelent.github.io/WebGames/>

You do not need to install Node.js locally to deploy changes through GitHub. GitHub Actions installs the locked dependencies, type-checks Tetris, builds it with Vite, copies the static games, and publishes `dist/`. Do not commit `node_modules/` or `dist/`.

## Local development (optional)

Use Node.js 24 (or a compatible Node.js version supported by Vite 7, such as 22.12 or later).

```sh
npm ci
npm run dev
```

Open the local address displayed by Vite. The game menu is `/`, and the Tetris development page is `/tetris.html`. Edit the three classic games directly in their HTML files; edit FLUXWELL in `src/`.

To build and test the actual deployed website, including the service worker:

```sh
npm run build
npm run preview
```

`npm run typecheck` runs only the TypeScript checks. If you deliberately change dependencies, run `npm install` and commit the updated lock file.

## How the production build works

- Vite builds only `tetris.html`, with relative paths for the GitHub Pages project subdirectory.
- `scripts/prepare-site.mjs` copies the hub, the three classic HTML games, manifest and icons into `dist/` without modifying the games or overwriting compiled Tetris.
- The script generates a content-versioned service worker and precaches every deployed game and local asset. The cache updates automatically when the site's content changes. The worker does not cache development files when running Vite locally.
- After the first successful online visit and service worker installation, the local game files are available offline. FLUXWELL's externally hosted Google Fonts may fall back to system fonts offline.
- If an older installed PWA still shows outdated content after deployment, close and reopen its tabs or use the browser's developer tools to unregister the old service worker and reload while online. Avoid clearing all site data unless necessary; that may erase saved scores.

## Project layout

```text
.github/workflows/deploy.yml  GitHub Actions CI/CD
index.html                   Game selection menu
make10.html                  Standalone game
sudoku.html                  Standalone game
balls.html                   Standalone Color Lines game
tetris.html                  FLUXWELL Vite entry page
src/                         FLUXWELL React/TypeScript code
vite.config.ts               Tetris-only Vite configuration
tsconfig.json                 TypeScript checks
scripts/prepare-site.mjs      Copies static pages and generates offline cache
sw.js                         Service worker source template
manifest.json, icons/         PWA metadata and icons
dist/                        Generated deployable site (not committed)
```
