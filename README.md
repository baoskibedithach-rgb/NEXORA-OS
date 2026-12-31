# NEXORA OS v1.7.0 — Modular Codebase

This experimental branch reorganizes the v1.6.8 application into a static GitHub Pages layout.

## Structure

- `index.html`: full application document served directly by GitHub Pages.
- `assets/css/nexora.css`: consolidated CSS from the original 36 style blocks, in original cascade order.
- `assets/js/01-*.js` through `17-*.js`: extracted runtime scripts, loaded as classic scripts in their original document positions and order to preserve global functions and inline event handlers.
- `app.part01`–`app.part20`: retained as legacy source fragments for comparison and recovery; the new page does not load them.

## Deployment

The existing GitHub Pages workflow can publish the repository root; no runtime server is required.

## Compatibility note

This is a low-risk source-layout refactor, not a complete Blazor/C# port. Existing JavaScript behavior is retained intentionally while the app is split into maintainable files. A full framework migration should follow only after each feature has an equivalent component and passes tests.
