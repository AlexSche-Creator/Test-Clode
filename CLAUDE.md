# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Self-improvement protocol
- После любой моей коррекции ты обязан предложить лаконичное правило и дописать его в этот CLAUDE.md в подходящую секцию.
- Формат правила: одно императивное предложение, без обоснования и без примеров, если случай не двусмысленный.
- Перед добавлением правила выполни поиск по этому файлу. Если уже есть правило, покрывающее этот случай, не дублируй, а уточни существующее.
- Держи общий объём CLAUDE.md в пределах 2500 токенов. При превышении объедини пересекающиеся правила и удали устаревшие.
- После фикса бага записывай правило про класс корневой причины, а не про конкретный симптом.
- Никогда не пиши правила про единичный инцидент. Всегда обобщай до класса ошибок.
- Если правило начинает противоречить более раннему, явно укажи это и предложи мне выбор, какое оставить.
- Раз в неделю при первой сессии прогоняй CLAUDE.md и сообщай: какие правила ни разу не сработали, какие пересекаются, какие можно удалить.

## Bug fix protocol
- При фиксе бага сначала сформулируй корневую причину одной строкой до правок кода.
- После успешного фикса предложи правило в Self-improvement protocol про класс этой ошибки.
- Если фикс получился плохой и я попросил переделать, не патчь поверх. Откати и реализуй заново с учётом нового понимания.
- Если воспроизводимость бага неполная, сначала добавь тест, который его ловит, потом фикси.

## File hygiene
- Не раздувай CLAUDE.md. Лучше короткое плотное правило, чем абзац.
- Группируй правила по секциям: Architecture, Style, Bug fix protocol, Self-improvement protocol, Project-specific.
- Перед коммитом любых правок CLAUDE.md показывай мне diff и жди подтверждения.

## Commands

```bash
# Serve the app (no build step — pure static + importmap)
python3 -m http.server 8765
# then open http://localhost:8765/ or http://<lan-ip>:8765/ from iPhone

# Run tests (Node 18+, ESM) — each file is self-contained, no test runner
node tests/parser.test.mjs
node tests/primitives.test.mjs
```

There is no package.json, bundler, linter, or transpiler. Three.js (`three`, `three/addons/`) loads from `unpkg.com` via the `<script type="importmap">` block in `index.html`. Any change to the three.js version must be made in that importmap — the test mock and the runtime import the bare specifier `'three'`, so the versions are decoupled but the API surface must stay compatible.

`tests/primitives.test.mjs` writes its THREE mock into a `.three-mock-*/` directory in the cwd; that pattern is in `.gitignore`. Run tests from the repo root so the temp dir lands where the gitignore matches.

## Architecture

The pipeline is **text prompt → parsed items → primitive meshes → scene group → (render | STL)**:

1. **`js/parser.js`** turns a free-form RU/EN string into an array of `{ shape, color, sizeMul, count, arrangement }` items. It splits on `,`, ` и `, ` and `, `;`, `плюс`, `plus`, then tokenises each clause and looks up words in fixed dictionaries:
   - `SHAPE_SYNONYMS` — canonical primitive names map to lists of inflected synonyms (Russian needs multiple cases: «куб/кубик/кубов/куба», «башня/башней»). When adding a new shape or arrangement, you must add **every inflected form** users might type, since matching is exact-token equality, not stemmed.
   - `COLOR_MAP`, `SIZE_WORDS`, `COUNT_WORDS`, `ARRANGEMENT_WORDS` work the same way. Colors also support `#rrggbb` literals.
   - `layoutPositions(count, arrangement, spacing)` is a pure function — extend it here when adding new arrangements (currently row/circle/tower/grid/random).

2. **`js/primitives.js`** is the **only place that touches three.js geometry/material constructors**. Each exported factory (`Primitives.cube`, `.sphere`, …) returns a configured `THREE.Mesh` with shadows enabled and a `MeshStandardMaterial`. The `finalize()` helper applies position/rotation/scale/name uniformly — use it for any new primitive instead of building the mesh manually. `createPrimitive(name, opts)` is the dynamic dispatcher used by `app.js`.

3. **`js/app.js`** owns the scene, camera, lights, ground/grid, `OrbitControls`, the resize loop, and the build/clear/export buttons. Key behaviours:
   - `lift()` offsets each mesh so its bounding-box bottom sits on `y=0` — skip lifting for `plane` and `ring` (they're floor-coplanar). It reads `mesh.scale.y`, so call it **after** setting scale.
   - `buildScene()` distributes multiple clauses along X via `groupOffset`; each clause's internal layout comes from `layoutPositions()` and the two spacings compose.
   - `frameScene()` auto-fits the camera to `objectGroup`'s bbox after every build, and adjusts `camera.near`/`far` to the scene scale.
   - `clearObjects()` must `dispose()` geometry and material(s) — preserve that when adding any object lifecycle.
   - STL export serialises the **`objectGroup`**, not the whole scene — keep helpers (lights, ground, grid, hemisphere/directional lights) outside that group, otherwise they'll leak into the exported mesh.
   - `controls.maxPolarAngle = Math.PI * 0.49` keeps the camera from going under the ground; don't relax it without re-checking the shadow setup.
   - On load, `buildScene('красный куб и синяя сфера')` runs as a smoke check; the in-app help text is populated from `PARSER_INFO`, so new shapes/colors/arrangements appear automatically.
   - `Cmd/Ctrl+Enter` in the textarea triggers Build — preserve this shortcut.

4. **`tests/primitives.test.mjs`** runs in Node with a hand-rolled THREE mock injected via `node:module.register()` — it rewrites the `'three'` specifier to a temp file that exposes stub geometry/material/mesh classes. This lets the primitives module be exercised without WebGL. If you add a new geometry class used by primitives, add a matching stub class to the `mockSource` string. `tests/parser.test.mjs` has no three.js dependency and runs directly.

## iPhone / Mobile constraints

The UI is iPhone-first (the user runs it from Safari on their phone). Keep these working:
- Textarea `font-size: 16px` minimum — iOS Safari auto-zooms anything smaller on focus.
- Canvas has `touch-action: none` so OrbitControls' pointer handling isn't fought by the browser.
- `viewport-fit=cover` plus `env(safe-area-inset-*)` padding on `body` and the help panel — don't reintroduce hard-coded paddings on those containers.
- STL download uses a synthetic `<a download>` click; on iOS this surfaces the share sheet → Files. Don't switch to `window.open` or a popup.

## Git workflow

Development must happen on branch `claude/3d-viewer-text-prompts-OZmpI`. The remote is the local proxy at `http://127.0.0.1:45127/git/AlexSche-Creator/Test-Clode`. Push with `git push -u origin <branch>`. Don't create PRs unless explicitly asked.
