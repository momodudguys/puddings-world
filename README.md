# Pudding's World
React + TypeScript + React Three Fiber + Vite. Static site, no backend; progress is saved in the browser (localStorage).
Mobile: touch joystick, swipe-to-look, pinch-zoom, Jump/Enter buttons and a Graphics setting (Low/Medium/High; phones default to Low).
Pudding's dialogue lives in `src/content.ts` (edit freely).
Run: `npm install && npm run dev`. Check: `npm run typecheck && npm run build && npm run preview`.
Deploy: push to `main`; `.github/workflows/deploy.yml` builds with the right base path and publishes to GitHub Pages.
Put future assets (models, textures, audio) in `public/` and load them with `import.meta.env.BASE_URL + 'file.glb'`.
