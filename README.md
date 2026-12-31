# NEXORA OS — Engine v2 preview

This branch is an experimental, compatibility-first rewrite track for NEXORA OS.

## What changed in this preview

- Added `assets/js/00-nexora-engine-core.js`: event bus, guarded storage adapter, cleanup lifecycle, window focus service, runtime error reporting, and a lightweight performance sampler.
- Kept the existing feature UI and script contracts while the migration is in progress.
- Reworked the offline 3D renderer's WebGL frame buffer to reuse a growing `Float32Array` instead of allocating a fresh JavaScript number array and typed array on every frame.
- Added Canvas2D fallback quality levels, shorter render-distance and face budgets, and faster adaptive resolution changes when render time is high.
- Night Ward FPS readout identifies the active renderer backend (`WebGL` or `Canvas2D`), so the UI no longer hides the actual path.

## Important

This is **not yet a complete rewrite of every feature**. It is the first engine migration milestone. The UI and many feature routines remain compatible with the v1.6.8 code while their internals are ported into separate services. Do not merge this branch into `main` until the full browser smoke-test matrix passes.

## Test

The validation workflow runs `node --check` over every JavaScript file and verifies that all runtime script and stylesheet references in `index.html` exist.


## Additional feature extraction

- The Screen Recorder has been moved into `assets/js/features/screen-recorder.js`.
- Public function names remain unchanged so the existing recorder controls and inline handlers keep their contract.
- The recorder module loads immediately after the desktop runtime and before user interaction is possible.


## Night Ward extraction

- Night Ward gameplay and its bundled offline 3D renderer now live in `assets/js/features/night-ward-3d.js`.
- The Night Ward feature is loaded before the desktop runtime because the game registry references `playHorror3D` during startup.
- The desktop runtime keeps its existing game registry and calls the same public feature function.
