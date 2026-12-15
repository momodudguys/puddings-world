# Changelog

## 0.3.0 — The rest of the world (all remaining destinations, games and companions)

> Same honesty note as 0.2.0: I still cannot run `npm install` / `vite build` where I write this. Every file passes a syntax check and a stubbed type-check;
> the terrain/paths/collision logic and the golf/bowling ball physics were **executed under Node** (e.g. 325 random golf shots: 0 left the course; holes are sinkable).
> **Nothing has been seen rendering.** Treat 0.3.0 as "complete but untested": expect a first-run bug list and send me the console errors.

### New files (add all of these)
`src/scenes/meta.ts` (names, bounds, spawns, ground/collision registry) · `kit.tsx` (stage lighting, primitives, exits, sign-portals) · `helpers.tsx` (instancing, particles, terrain patch, fire, countdown, 2D ball physics) ·
`hubs.tsx` · `dates1.tsx` · `dates2.tsx` · `games1.tsx` · `games2.tsx` · `games3.tsx` · `personal.tsx` · `index.tsx` (scene registry)

### Modified
`store.ts` (new saved state: game bests, trophies, crystals, wardrobe, home config, decorations, flowers, gifts, notes, treats) · `Player.tsx` (per-scene bounds/spawns, void respawn, input lock, R/T keys) · `Pudding.tsx` · `audio.ts` · `ui/HUD.tsx` · `ui.css` · `App.tsx` · `content.ts` · `world/terrain.ts` · `world/Props.tsx` · `world/House.tsx` · `scenes/World.tsx`, `Paris.tsx`, `Fireflies.tsx`

### Date House → 3D destination terrace → 14 destinations
A sunset terrace ringed by 14 physical portal arches. Paris, **Santorini** (cliffside village, blue domes, infinity pool), **Venice** (canals, walkable arched bridges, gondolas, dinner tables), **Rome** (piazza, fountain you can toss a coin into, colonnade), **Beach** (surf foam, palms, picnic, shells), **Stargazing hill** (real hill, Milky Way band, shooting stars, telescope, blankets), **Japanese garden** (walkable red bridge over a koi pond, torii, lanterns, blossoms, tea house), **Snowy cabin** (snowfall, fire pit, snowman), **Flower garden** (1,500 flowers, rose trellises, gazebo), **Rainy-day café** (real rain on the glass, counter, drinks), **Lakeside picnic** (dock, rowing boat, blanket), **Movie night** (shader-animated projector screen you can start/pause, bean bags), **Rooftop dinner** (city skyline with lit windows, candles), **Forest cabin** (pines, fire pit, hammock, light shafts). Each has seats, a photo spot and a small interaction; Paris/each returns to the terrace.

### Playhouse fairground → 12 playable 3D games
Ferris-wheel fairground with 12 portals. Every game has a start pad + 3-2-1 countdown, a gameplay loop, a completion message, a saved best score, a trophy in the journal and a return portal.
**Fireflies** (net swing) · **Fishing** (cast → wait → bite window → reel, six fish with rarity, 60 s) · **Memory** (12 physical cards, flip animation, matching, move count) · **Treasure hunt** (Easy sparkle / Medium warmer-colder / Hard clue-only, 5 chests, 10 landmarks) · **Puzzle chamber** (turn statues to match the mural → door opens → repeat a light sequence on floor plates → chest) · **Bowling** (aim sweep → power sweep → 10-pin physics, 3 frames) · **Mini golf** (3 holes: straight, dogleg wall, bumpers) · **Footrace** (oval track, checkpoints, 3 AI runners with rubber-banding, 2 laps) · **Rhythm** (4 lanes D F J K or on-screen pads, synthesized drums, combo/accuracy) · **Cooking** (fetch → stir ×7 → pour → flip-timing → serve, 3 orders) · **Sky platforms** (static, rising and blinking platforms, 5 stars, void respawn) · **Hide & seek** (Pudding really hides in one of 8 spots; hints; 3 rounds).

### Personal houses
- **Pudding's Home** — living room, bedroom, kitchen, play area, garden with a door that opens. Change style of sofa/rug/table/bed/lamp/plant, 3 lighting moods, place up to 16 decorations anywhere, tuck Pudding into bed, fill the food bowl, throw a ball, wardrobe mirror.
- **Little Things House** — writing desk (letters + pin your own note to the cork board; saved), Wall of Memories, Gift Room (4 gifts, opened state saved), Message Room, flower garden (plant/replant, saved), Surprise Chest that unlocks after every gift. **All text is in `src/content.ts`.**
- **Dream Portal** — six floating islands; 14 crystals; bridges appear at 1/3/5/8/11 crystals; falling respawns you. Ruins, hidden garden, glow forest, waterfall isle, star observatory.
- **Hidden cave** — new rock-arch entrance on the waterfall hill → glowing crystal cavern, underground pool, stalactites, a 4th treasure chest.

### Pudding
- **R** throws a ball — Pudding fetches it and brings it back. **T** gives a treat. Wardrobe (Menu): bow, scarf, glasses, flower, party hat, crown — unlocked by stars, photos, chests, trophies.
- New **voice**: synthesized "mrrp/bwip" syllables whose pitch, speed and contour change with mood.

### Camera
- Houses, trees and rocks now **occlude** the camera correctly in the village (it pulls in front of anything between you and the camera).

### Still not done (honest list)
- **No GLB models.** I cannot author binary 3D model files here; everything is procedural geometry. If you supply GLBs I can wire in a loader.
- **No physics engine library.** Ball games use a small custom 2D collision sim (tested above); movement/collisions elsewhere are custom.
- Footrace is on foot (not karts). Dream islands are one scene, not separate scenes. Date destinations beyond Paris are smaller compositions than Paris (fewer fine details). No snow/wet accumulation inside the new destination scenes. Pudding's voice is synthesized, not recorded animal audio.
- Visual polish pass (Stage 7) and real-device testing (Stage 8) are not possible from here — that is what the first-run bug list is for.

---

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
