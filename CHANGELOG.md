# Changelog

## 0.2.0 — Visual & systems rebuild (Stages 1–4 of the brief + Comfort House)

> Status honesty: this was written **without being able to run `npm install` / `vite build`** (no network in the authoring sandbox).
> Syntax of every file was checked, a stubbed type-check was clean, and the pure-logic modules (terrain, paths, scatter, collisions) were executed under Node.
> **The 3D rendering has not been seen running.** Expect to fix a few small runtime issues on first launch — see "First run checklist".

### Files to DELETE
- `src/world/Terrain.tsx`  (replaced by `Flora.tsx` + `Water.tsx` + `Props.tsx`)
- `src/world/Plants.tsx`   (replaced by `Flora.tsx`)

### Files to ADD
`src/math.ts`, `src/tex.ts`, `src/world/Flora.tsx`, `src/world/Water.tsx`, `src/world/Props.tsx`, `src/world/Post.tsx`, `src/scenes/Comfort.tsx`, `CHANGELOG.md`

### Files REWRITTEN / MODIFIED
`package.json` (+`@react-three/postprocessing`, `postprocessing`), `index.html` (Google Fonts), `README.md`, `src/App.tsx`, `src/store.ts`, `src/fx.ts`, `src/audio.ts`, `src/content.ts`, `src/Player.tsx`, `src/Pudding.tsx`, `src/ui.css`, `src/ui/HUD.tsx`, `src/scenes/{World,Paris,Fireflies}.tsx`, `src/world/{terrain.ts,DayNight,Sky,House,Portal,Life,Precip,Gems}.tsx`
Unchanged: `main.tsx`, `styleGuide.ts`, `vite.config.ts`, `tsconfig.json`, the deploy workflow.

### What changed

**Art direction / rendering**
- No asset files: procedural canvas textures (plaster, planks, stone, roof tiles, bark, cobblestone, woven rug) with bump maps; instanced geometry throughout.
- Terrain rebuilt: rolling hills, carved stream, waterfall hill, observatory hill, vertex-coloured by slope/height/paths/wet soil, detail-textured; layered distant mountain ranges for atmospheric depth.
- Real shaders: water (sky-reflecting fresnel, sun glints, ripples, rain rings, flow + foam), cloud-and-moon sky dome, swirl portals.
- Vegetation: tufted blade grass, flower meadows, sculpted lumpy-canopy broadleaf + pine trees, rocks, reeds, lily pads. All wind-animated.
- Bloom + vignette + ACES tone mapping (Medium/High). Procedural environment reflections.
- Weather is physical: surfaces get **wet** (darker, glossier) in rain and **snow accumulates / melts** on terrain, roofs, trees, rocks. All weather fades smoothly; storms flash lightning + thunder.

**World**
- Plaza with a tiered fountain (animated jets), six benches you can sit on, lantern-lined paths with night glow, walkable arched wooden bridge over the stream, waterfall with mist, pond with ducks, Heart Tree with hanging lights, hilltop observatory + telescope (look at the stars → night), secret garden (hedge ring, rose gate), 3 treasure chests, 12 stars, rabbits, butterflies, birds, fireflies, falling leaves.
- Six houses, each with a different design: Parisian townhouse, timber cottage, circus-tower playhouse, pink cottage with heart window, grass-domed home, mossy stone dream gate. Windows glow at night.
- Collisions with houses, trees, rocks, fountain, benches; deep water blocked; world boundary.

**Portals / cinematics**
- Press E: player walks into the portal, camera dollies in with a FOV warp, portal flares and its light blooms, letterbox bars slide in, then a **per-house transition** (vortex / bloom / warp / dissolve) and an arrival camera pull-back on the other side.
- Date House → Paris, Comfort House → Comfort interior, Playhouse → Firefly garden. Every destination has a glowing return portal.

**Player & camera**
- New articulated character with blended procedural animation (idle breathing/blink, walk↔run blend, jump tuck, sitting, wave, dance). Collision-aware smooth follow camera, sensitivity, zoom.

**Pudding (redesigned)**
- Original flan-and-caramel creature: lathe-modelled custard body, glossy caramel drip-cap, springy cherry, glossy eyes, blush, jelly squash/stretch.
- Moods (Happy/Curious/Sleepy/Playful/Excited/Relaxed) driven by what is happening; follows you, sits, sleeps by the fire/at night/in rain, sniffs around, **chases butterflies**, shelters under a leaf umbrella in rain. Talk (E) gives mood/place/weather-aware lines; Pet (F) spawns hearts. Dialogue is in `src/content.ts`.

**Destinations**
- **Paris (blue hour):** textured Haussmann facades with lit windows + balconies, mansard roofs, lattice Eiffel Tower that sparkles (button or every ~90 s), walkable arched bridge over the Seine, lamp-lit boulevard, café (sit, order drinks), bakery, flower stall, Art-Nouveau metro gate (return portal), photo spot.
- **Comfort House:** fireplace you can tend, sofa/armchair/floor cushion, rug, bookshelf, plants, windows that show the **real time of day and weather** (rain streaks on the glass), 4 hidden notes to find and read (text in `content.ts`).
- **Firefly garden:** moonlit terrain, glowing flora, pond; catch fireflies by swinging a net (E); 60 s, best score saved.

**UI / audio / progression**
- New dark-glass HUD with SVG icons, contextual prompt cards with key caps, speech card, settings, interactive **map** (tap a discovered place to travel), **journal** (stars, chests, notes, photos, discoveries, achievements, gentle daily idea — no streaks/penalties), parchment letter reader.
- Audio (all synthesized): wind, rain (muffled indoors), flowing water by proximity, daytime birds, night crickets, fire crackle, café murmur, thunder, generative music pad with its own slider. Master/Music/Ambience/Effects + mute. Nothing plays before first interaction.

### NOT done yet (so you know exactly what is missing)
Stages 5–7 are only partly done. **Not built:** Santorini, Venice, Rome, Beach, Stargazing hill, Japanese garden, snowy cabin, flower garden date, rainy café, lakeside picnic, movie night, rooftop dinner, forest cabin · Playhouse mini-games other than fireflies (fishing, memory, treasure hunt, puzzle room, bowling, mini golf, racing, rhythm, cooking, platformer, hide-and-seek) · Pudding's Home interior (rooms, feeding, decorating) · Dream Portal islands · Little Things House interior (those two houses are shown "Sealed — not built yet") · dressing/feeding/ball for Pudding · caves · real GLB models · physics engine · camera occlusion against buildings in the village · true voice/animal sounds for Pudding (it uses tonal blips, not recordings).

### First run checklist
1. `npm install` (adds postprocessing) → `npm run dev`.
2. Open the browser console. If anything is red, send me the first error and I'll fix it.
3. If it is slow: Menu → Graphics → Medium/Low.
4. `npm run typecheck` (real types exist once installed; I could only type-check against stubs).
