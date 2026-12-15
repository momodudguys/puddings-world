// Light-weight per-scene data (no component imports, so Player/Pudding/HUD can use it without import cycles).
type B = {x: [number, number]; z: [number, number]}
export const NAMES: Record<string, string> = {
  world: 'Pudding\u2019s Village', paris: 'Paris \u00b7 Blue Hour', fireflies: 'Moonlit Garden', comfort: 'Comfort House', datehub: 'Date House \u00b7 Destinations', playhub: 'Playhouse \u00b7 Game Hall',
  santorini: 'Santorini \u00b7 Sunset', venice: 'Venice \u00b7 Canals', rome: 'Rome \u00b7 Piazza', beach: 'Tropical Beach', stargaze: 'Stargazing Hill', japan: 'Japanese Garden', snowcabin: 'Snowy Mountain Cabin', flowergarden: 'Flower Garden',
  rainycafe: 'Rainy-Day Caf\u00e9', lakeside: 'Lakeside Picnic', movienight: 'Movie Night', rooftop: 'Rooftop Dinner', forestcabin: 'Forest Cabin',
  fishing: 'Fishing Pond', memory: 'Memory Room', treasure: 'Treasure Island', puzzle: 'Puzzle Chamber', bowling: 'Bowling Alley', minigolf: 'Mini Golf', racing: 'Footrace', rhythm: 'Rhythm Stage', cooking: 'Cooking Kitchen', platformer: 'Sky Platforms', hideseek: 'Hide & Seek',
  home: 'Pudding\u2019s Home', little: 'Little Things House', dream: 'Dream Portal', cave: 'Hidden Cave',
}
export const BOUNDS: Record<string, B> = {
  paris: {x: [-26, 26], z: [-84, 34]}, fireflies: {x: [-26, 26], z: [-28, 26]}, comfort: {x: [-6.3, 6.3], z: [-4.3, 4.7]},
  datehub: {x: [-30, 30], z: [-30, 26]}, playhub: {x: [-26, 26], z: [-26, 22]}, santorini: {x: [-30, 30], z: [-30, 30]}, venice: {x: [-24, 24], z: [-40, 28]}, rome: {x: [-26, 26], z: [-26, 26]}, beach: {x: [-34, 34], z: [-18, 28]},
  stargaze: {x: [-22, 22], z: [-22, 22]}, japan: {x: [-24, 24], z: [-24, 24]}, snowcabin: {x: [-28, 28], z: [-28, 28]}, flowergarden: {x: [-26, 26], z: [-26, 26]}, rainycafe: {x: [-7, 7], z: [-6, 6.2]}, lakeside: {x: [-28, 28], z: [-24, 28]},
  movienight: {x: [-20, 20], z: [-20, 20]}, rooftop: {x: [-9, 9], z: [-9, 9]}, forestcabin: {x: [-28, 28], z: [-28, 28]},
  fishing: {x: [-22, 22], z: [-16, 18]}, memory: {x: [-9, 9], z: [-8, 9]}, treasure: {x: [-40, 40], z: [-40, 40]}, puzzle: {x: [-12, 12], z: [-14, 12]}, bowling: {x: [-5, 5], z: [-26, 8]}, minigolf: {x: [-36, 36], z: [-14, 16]},
  racing: {x: [-34, 34], z: [-34, 34]}, rhythm: {x: [-7, 7], z: [-4, 8]}, cooking: {x: [-8, 8], z: [-7, 8]}, platformer: {x: [-60, 60], z: [-10, 60]}, hideseek: {x: [-24, 24], z: [-24, 24]},
  home: {x: [-12, 12], z: [-14, 14]}, little: {x: [-18, 18], z: [-14, 14]}, dream: {x: [-80, 80], z: [-80, 80]}, cave: {x: [-22, 22], z: [-30, 14]},
}
export const SPAWN: Record<string, [number, number]> = {
  paris: [0, 20], fireflies: [0, 14], comfort: [-2.8, 1.2], datehub: [0, 18], playhub: [0, 14], santorini: [0, 22], venice: [-7.5, 18], rome: [0, 18], beach: [0, 20], stargaze: [0, 12], japan: [0, 18], snowcabin: [0, 16], flowergarden: [0, 18], rainycafe: [0, 4], lakeside: [0, 20],
  movienight: [0, 14], rooftop: [0, 6], forestcabin: [0, 18], fishing: [0, 12], memory: [0, 6], treasure: [0, 30], puzzle: [0, 9], bowling: [0, 5], minigolf: [-30, 0], racing: [0, 26], rhythm: [0, 5], cooking: [0, 5], platformer: [0, 4], hideseek: [0, 18],
  home: [0, 10], little: [0, 9], dream: [0, 0], cave: [0, 10],
}
// scenes with terrain / platforms register a ground function (x, z, currentY) here
export const GROUND: Record<string, (x: number, z: number, y: number) => number> = {}
// scenes with solid furniture/walls register axis-aligned boxes [x0, z0, x1, z1]
export const COLL: Record<string, () => number[][]> = {}
// y below which the player respawns at the scene's spawn point
export const VOID: Record<string, number> = {dream: -25, platformer: -20}
