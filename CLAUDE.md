# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Serve the app (no build step — pure static + importmap)
python3 -m http.server 8765
# then open http://localhost:8765/ or http://<lan-ip>:8765/ from iPhone

# Run tests (Node 18+, ESM)
node tests/parser.test.mjs
node tests/primitives.test.mjs
```

There is no package.json, bundler, linter, or transpiler. Three.js loads from `unpkg.com` via the `<script type="importmap">` block in `index.html`. Any change to the three.js version must be made in that importmap.

## Architecture

The pipeline is **text prompt → parsed items → primitive meshes → scene group → (render | STL)**:

1. **`js/parser.js`** turns a free-form RU/EN string into an array of `{ shape, color, sizeMul, count, arrangement }` items. It splits on `,`, ` и `, ` and `, `;`, `плюс`, `plus`, then tokenises each clause and looks up words in fixed dictionaries:
   - `SHAPE_SYNONYMS` — canonical primitive names map to lists of inflected synonyms (Russian needs multiple cases: «куб/кубик/кубов/куба», «башня/башней»). When adding a new shape or arrangement, you must add **every inflected form** users might type, since matching is exact-token equality, not stemmed.
   - `COLOR_MAP`, `SIZE_WORDS`, `COUNT_WORDS`, `ARRANGEMENT_WORDS` work the same way. Colors also support `#rrggbb` literals.
   - `layoutPositions(count, arrangement, spacing)` is a pure function — extend it here when adding new arrangements (currently row/circle/tower/grid/random).

2. **`js/primitives.js`** is the **only place that touches three.js geometry/material constructors**. Each exported factory (`Primitives.cube`, `.sphere`, …) returns a configured `THREE.Mesh` with shadows enabled and a `MeshStandardMaterial`. The `finalize()` helper applies position/rotation/scale/name uniformly — use it for any new primitive instead of building the mesh manually. `createPrimitive(name, opts)` is the dynamic dispatcher used by `app.js`.

3. **`js/app.js`** owns the scene, camera, lights, ground/grid, `OrbitControls`, the resize loop, and the build/clear/export buttons. The `lift()` helper offsets each mesh so its bounding-box bottom sits on `y=0` — skip lifting for `plane` and `ring` (they're floor-coplanar). `frameScene()` auto-fits the camera to the current `objectGroup`'s bbox after every build. STL export serialises the **`objectGroup`**, not the whole scene — keep helpers (lights, ground, grid) outside that group.

4. **`tests/primitives.test.mjs`** runs in Node with a hand-rolled THREE mock injected via `node:module.register()` — it rewrites the `'three'` specifier to a temp file that exposes stub geometry/material/mesh classes. This lets the primitives module be exercised without WebGL. If you add a new geometry class used by primitives, add a matching stub class to the `mockSource` string.

## iPhone / Mobile constraints

The UI is iPhone-first (the user runs it from Safari on their phone). Keep these working:
- Textarea `font-size: 16px` minimum — iOS Safari auto-zooms anything smaller on focus.
- Canvas has `touch-action: none` so OrbitControls' pointer handling isn't fought by the browser.
- `viewport-fit=cover` plus `env(safe-area-inset-*)` padding on `body` and the help panel — don't reintroduce hard-coded paddings on those containers.
- STL download uses a synthetic `<a download>` click; on iOS this surfaces the share sheet → Files. Don't switch to `window.open` or a popup.

## Git workflow

Development must happen on branch `claude/3d-viewer-text-prompts-OZmpI`. The remote is the local proxy at `http://127.0.0.1:45127/git/AlexSche-Creator/Test-Clode`. Push with `git push -u origin <branch>`. Don't create PRs unless explicitly asked.
