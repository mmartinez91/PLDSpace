# Repository Guidelines

## Project Structure & Module Organization

The application lives in `miura1-web/`: a React application built with Vite, Three.js, React Three Fiber, Drei, and Tailwind CSS (used only for its base reset; styles are hand-written in `src/index.css`).

- `src/App.jsx` assembles the 3D canvas and interface; `src/main.jsx` is the entry point.
- `src/components/` contains rocket, launch tower, timeline, and overlay components. `src/components/World/` contains world and launch-site elements.
- `src/data/missionData.js` holds mission specifications, sources, and chapters; `src/utils/flightModel.js` and `missionStore.js` control deterministic flight and playback.
- `src/index.css` contains global styles.
- `public/` contains the favicon and map textures. The rocket and tower are generated at runtime by `src/utils/vehicleGeometry.js`, `src/utils/vehiclePaint.js` and `src/components/LaunchTower.jsx`.

## Build, Test, and Development Commands

Run commands from `miura1-web/` (`cd miura1-web`):

- `npm ci` installs dependencies from the committed lockfile.
- `npm run dev` starts the Vite development server with hot reload.
- `npm run build` creates the production bundle in `dist/`.
- `npm run preview` serves the production build locally; build first.
- `npm run lint` checks JavaScript and JSX with ESLint.
- `npm test` runs Node's built-in regression tests in `tests/`.

## Coding Style & Naming Conventions

Use JavaScript ES modules and functional React components. Name component files in PascalCase, such as `RocketFlame.jsx`; use camelCase for helpers, variables, and data modules, such as `missionData.js`. Match the surrounding file's indentation, quotes, and semicolon usage; existing entry-point and configuration files use two-space indentation.

ESLint enforces recommended JavaScript, React Hooks, and React Refresh rules. No dedicated formatter is configured. Keep mission content in the data module and reusable scene behavior in components or utilities.

## Testing Guidelines

Run tests, lint, and build before submitting changes. Tests use Node's built-in runner and `*.test.js` naming; no coverage threshold is configured. Check model loading, playback, seeking backwards, shared time links, responsive overlays, and browser console errors manually. Include screenshots for visual changes. Consult `docs/flight-reconstruction.md`: published outcomes and illustrative flight parameters must stay distinct.

## Commit & Pull Request Guidelines

The single existing commit uses `chore: install project dependencies.` Follow that type-prefixed style with concise, descriptive messages, for example `fix: correct rocket orientation`.

Pull requests should explain the change and its purpose, link related issues when available, list validation performed, and include visual evidence for interface or scene changes. Preserve unrelated working changes and exclude generated `dist/` and `node_modules/` files.
