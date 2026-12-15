# Pudding's World
React + TypeScript + React Three Fiber + Vite. Static site, no backend; progress is saved in the browser (localStorage).

- **Run:** `npm install && npm run dev`  ·  **Check:** `npm run typecheck && npm run build && npm run preview`
- **Deploy:** push to `main`; `.github/workflows/deploy.yml` builds with the right base path and publishes to GitHub Pages.
- **Edit the words:** all of Pudding's dialogue and every note/letter lives in `src/content.ts`. Nothing else needs touching.
- **Controls:** WASD move · Shift run · Space jump · drag to look · scroll to zoom · E interact · F second action (Pet / Order / Watch sparkle) · R throw ball · T treat · M map · J journal · 1 wave · 2 dance · Esc menu. Mobile: joystick, swipe-look, pinch-zoom, context buttons.
- **Graphics:** Low / Medium / High in the menu (Low disables bloom + shadows; phones default to Low).
- **Assets:** everything is generated in code (procedural textures, geometry, synthesized audio). Put future models/textures/audio in `public/` and load with `import.meta.env.BASE_URL + 'file.glb'`.

See `CHANGELOG.md` for what is built and what is still to do.

**Adding a destination:** write a component in `src/scenes/`, register it in `scenes/index.tsx`, give it a name/bounds/spawn in `scenes/meta.ts`, and add a `SignPortal` to `hubs.tsx`.
