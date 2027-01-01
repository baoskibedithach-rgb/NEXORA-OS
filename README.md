# NEXORA OS v1.6.10

NEXORA OS v1.6.10 static web app. `index.html` loads the app source in ordered text chunks (`app.part01`–`app.part07`) for GitHub Pages.

## v1.6.10 updates
- Optimized Night Ward's offline 3D renderer with camera-frustum culling before per-triangle processing.
- Cached per-mesh transform bases so trigonometric transforms are calculated once per mesh rather than once per vertex.
- Corrected and optimized near/far clipping with a fast path for triangles fully inside the visible depth range.
- Preserved a conservative bounding sphere for walls so close walls remain visible while off-screen geometry is skipped.
- Retains the measured FPS display and 40 FPS target with adaptive render quality.

The measured FPS depends on the user's device, browser, and graphics support; 40 is the target, not a guaranteed frame rate on every device.
