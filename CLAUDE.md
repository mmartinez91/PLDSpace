# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

An independent fan-made 3D reconstruction of PLD Space's MIURA 1 SN1 test flight (7 October 2023, El Arenosillo). It is not affiliated with PLD Space. The app lives in `miura1-web/` (React 19, Vite 7, React Three Fiber, Drei, Three.js). User-facing copy and the docs in `docs/` are in Spanish. `AGENTS.md` holds the shared contributor rules: commit style is `type: description`, and `dist/` and `node_modules/` are excluded from commits.

## Commands

Run these from `miura1-web/`:

```sh
npm ci
npm run dev          # Vite dev server
npm run lint         # ESLint (flat config, eslint.config.js)
npm test             # node --test tests/*.test.js
npm run build
npm run preview      # serve dist/ after build
```

To run a single test file, use `node --test tests/flightModel.test.js`. To run a single test by name, use `node --test --test-name-pattern="<regex>" tests/*.test.js`.

On Windows, the global npm launcher may be broken even though dependencies are installed. In that case, call the tools directly: `node node_modules/vite/bin/vite.js`, `node node_modules/eslint/bin/eslint.js .`, and `node node_modules/vite/bin/vite.js build`.

Before submitting, run tests, lint and build. Then check these by hand: model loading, playback, seeking backwards, `#t=` share links, narrow-screen overlays and browser console errors.

## Architecture

**A single clock drives everything.** `src/utils/missionStore.js` is a small hand-written external store (not Zustand). It holds `{ time, playing, rate, view, inspect, ready }`. React reads it through `useMission(selector)` (`useSyncExternalStore`). Always pass a selector that returns a primitive or a stable reference, such as `s => s.view` or `s => sampleFlight(s.time).chapter`. Without one, the component re-renders on every clock tick. Keep per-frame readouts in small leaf components, like `Altitude` in `Overlay.jsx`. R3F frame loops read `missionStore.getSnapshot()` directly and never need re-renders. Mission time runs from −10 s to 306 s. It is always clamped with `sanitizeTime`. The initial time is read from the URL hash (`#t=170`), and `App.jsx` updates it again on `hashchange`.

**Rendering is on demand.** `App.jsx` lazy-loads `components/Scene.jsx` (Canvas, `Experience` and `Loader`), so three.js, R3F and drei stay out of the initial chunk. Don't import them from `App`, `Overlay` or `Timeline`. The Canvas uses `frameloop="demand"`. `Experience.jsx` subscribes the store to `invalidate()` and advances time in a `useFrame` at priority −2, only while playing. Anything that changes visual state outside the store must call `invalidate()`, or it won't render. Because only one frame renders after a paused seek, a `useFrame` that moves something drei's `Html` projects must run at a negative priority, as in `RegionalMap.jsx`. Hiding the tab pauses the mission, and the store ignores `toggle`/`tick` until the scene sets `ready`.

**The flight state is a pure function of time.** `sampleFlight(t)` in `src/utils/flightModel.js` returns altitude, chapter, engine state, parachute inflation, tilt, downrange position, lat/lon, ECEF position, the local-frame `y`, the route displacement `track` and the body `yaw`. Every component derives its pose from this, so seeking backwards must stay exact. Altitude comes from Hermite segments over knots set by `flightEvents` in `missionData.js`. `vehiclePose.js` keeps the 12.5 m STL envelope above sea level. The tests check this against the actual STL vertices.

**The scene has two coordinate systems, and the view selects one.**
- `cinematic` / `wide`: a local frame in metres, with axes [east, up, south] as in `toLocal`. The rocket sits at the origin, and the ground (`LaunchSite`) moves by `-track`. Rotation is `(0, yaw, tilt)`, so the body leans along `route.bearingDeg`.
- `spain` / `regional`: a spherical Earth patch (`geography.js`, R = 6 371 km) scaled by `MAP_SCALE = 100 / EARTH_RADIUS_M` (`regionalMap.js`). OrbitControls are enabled, and the camera's near/far planes are reset whenever the view changes.

`RegionalMap.jsx` builds the same [east, up, south] basis at the vehicle's ground point, so the tilt and yaw values are shared by both scenes. `Experience.jsx` switches between the `local` and `map` groups and sets the camera on each view change.

**Data vs. presentation.** `src/data/missionData.js` holds published outcomes, sources, the Spanish chapter text, and the illustrative `animation`/`route`/`recovery` parameters. Put mission content there, not in components. Read figures such as apogee, duration and start time from it rather than writing them into JSX. The view list is `VIEWS` / `isGeographic` in `missionStore.js`. `Overlay.jsx` shows the narration, instruments and sources dialog. `Timeline.jsx` holds the transport controls and chapter navigation.

**Styling:** all styles are hand-written CSS in `src/index.css`. Tailwind v4 (`@import "tailwindcss"`) is kept only for its preflight reset; no utility classes are used. Removing it would change the page, for example by bringing back default list bullets and margins. There is no Tailwind config file, and vendor prefixes aren't needed: Vite 7 targets Chrome 107, Firefox 104 and Safari 16.

## Conventions that aren't obvious

- **Imports in `src/utils/` and `src/data/` must use explicit `.js` extensions.** Node's test runner imports these modules directly, without Vite. Components may omit extensions, and tests must not import JSX.
- STL models load from `public/` via `useLoader(STLLoader, import.meta.env.BASE_URL + '<file>.stl')`. The root-level STL files and `MIURA1_Payload_Users_Guide.pdf` are reference material only. Playback makes no requests to map providers; textures are served locally, and their provenance is recorded in `public/textures/README.md`.
- **Keep published facts and reconstruction parameters separate.** The published outcomes are a 46 km apogee, 306 s of flight, and launch at 00:19 UTC (02:19 CEST). The payload guide's 153 km / 750 s profile is a *nominal example*, not SN1 data. These values are illustrative approximations and must be labelled that way, never presented as telemetry: the interior knots (including T+103 s engine cutoff), attitude, the 40 km southwest route, the launch coordinates, and the parachute timing and size. Don't imply the vehicle was successfully recovered. Read `docs/flight-reconstruction.md` before changing data or adding MIURA 5. `docs/fidelity-audit.md` tracks open fidelity defects and validation gates.
