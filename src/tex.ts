// Procedural, tileable textures (canvas-generated, no asset files). Each returns a colour map + a matching bump map.
import {CanvasTexture, RepeatWrapping, SRGBColorSpace, Texture} from 'three'
import {rand} from './math'

type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void
const mk = (w: number, h: number, draw: Draw, srgb: boolean) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d')!, w, h)
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8
  if (srgb) t.colorSpace = SRGBColorSpace
  return t
}
// draw a shape at 9 offsets so it wraps seamlessly
const wrap = (w: number, h: number, x: number, y: number, r: number, f: (x: number, y: number) => void) => {
  for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const X = x + ox, Y = y + oy; if (X > -r && X < w + r && Y > -r && Y < h + r) f(X, Y) }
}
const speckle = (g: CanvasRenderingContext2D, w: number, h: number, n: number, seed: number, lo: number, hi: number, rmin: number, rmax: number) => {
  for (let i = 0; i < n; i++) {
    const x = rand(seed + i * 3) * w, y = rand(seed + i * 3 + 1) * h, r = rmin + rand(seed + i * 3 + 2) * (rmax - rmin), v = lo + rand(seed + i * 7) * (hi - lo)
    wrap(w, h, x, y, r, (X, Y) => { g.fillStyle = `rgba(${v},${v},${v},.35)`; g.beginPath(); g.arc(X, Y, r, 0, 6.283); g.fill() })
  }
}
const D: Record<string, {map: Texture; bump: Texture}> = {}
const make = (name: string, w: number, h: number, color: Draw, bump: Draw) => {
  if (!D[name]) D[name] = {map: mk(w, h, color, true), bump: mk(w, h, bump, false)}
  return D[name]
}
const rep = (t: Texture, x: number, y: number) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c }
export const tiled = (name: string, x: number, y = x) => { const s = D[name]; return {map: rep(s.map, x, y), bump: rep(s.bump, x, y)} }

export const baseTex = {
  plaster: () => make('plaster', 256, 256,
    (g, w, h) => { g.fillStyle = '#ece4d2'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, 1, 190, 255, 1, 5); speckle(g, w, h, 300, 5000, 120, 170, 2, 9) },
    (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); speckle(g, w, h, 1200, 11, 60, 200, 1, 4) }),
  planks: () => make('planks', 256, 256,
    (g, w, h) => {
      const n = 8, bw = w / n
      for (let i = 0; i < n; i++) {
        const l = 34 + rand(i * 9) * 16; g.fillStyle = `hsl(${24 + rand(i) * 8},${38 + rand(i + 3) * 12}%,${l}%)`; g.fillRect(i * bw, 0, bw, h)
        for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(30,15,5,${.06 + rand(i * 31 + k) * .12})`; g.lineWidth = .6 + rand(k + i) * 1.2; const x = i * bw + rand(i * 7 + k * 2) * bw; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 3, h * .3, x - 3, h * .6, x + 1, h); g.stroke() }
        g.fillStyle = 'rgba(15,8,3,.7)'; g.fillRect(i * bw, 0, 2, h)
      }
    },
    (g, w, h) => { g.fillStyle = '#999'; g.fillRect(0, 0, w, h); const bw = w / 8; for (let i = 0; i < 8; i++) { g.fillStyle = '#222'; g.fillRect(i * bw, 0, 3, h) } speckle(g, w, h, 500, 77, 90, 170, 1, 3) }),
  stone: () => make('stone', 256, 256,
    (g, w, h) => {
      g.fillStyle = '#5b574f'; g.fillRect(0, 0, w, h)
      for (let y = 0; y < 6; y++) { let x = -(y % 2) * 24; let i = 0; while (x < w) { const bw = 36 + rand(y * 17 + i) * 30, l = 52 + rand(y * 5 + i * 3) * 22; g.fillStyle = `hsl(${34 + rand(i + y) * 10},${5 + rand(i) * 8}%,${l}%)`; g.fillRect(x + 2, y * 42 + 2, bw - 3, 38); x += bw; i++ } }
      speckle(g, w, h, 600, 21, 70, 200, 1, 3)
    },
    (g, w, h) => { g.fillStyle = '#ddd'; g.fillRect(0, 0, w, h); for (let y = 0; y < 6; y++) { g.fillStyle = '#222'; g.fillRect(0, y * 42, w, 3) } speckle(g, w, h, 800, 31, 100, 230, 1, 4) }),
  roof: () => make('roof', 256, 256,
    (g, w, h) => {
      const rows = 8, th = h / rows, cols = 8, tw = w / cols
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const l = 42 + rand(y * 13 + x) * 18, ox = (y % 2) * tw / 2
        g.fillStyle = `hsl(0,0%,${l * 1.6}%)`; g.beginPath(); g.roundRect(x * tw + ox + 1, y * th, tw - 2, th * 1.25, [0, 0, 8, 8]); g.fill()
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x * tw + ox, y * th + th - 3, tw, 4)
      }
      speckle(g, w, h, 300, 41, 90, 220, 1, 3)
    },
    (g, w, h) => { g.fillStyle = '#aaa'; g.fillRect(0, 0, w, h); const th = h / 8; for (let y = 0; y < 8; y++) { g.fillStyle = '#333'; g.fillRect(0, y * th + th - 4, w, 5) } }),
  bark: () => make('bark', 128, 256,
    (g, w, h) => { g.fillStyle = '#6d5238'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = rand(i) * w, l = 20 + rand(i + 9) * 40; g.strokeStyle = `hsla(28,30%,${l}%,.55)`; g.lineWidth = 1 + rand(i + 4) * 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rand(i + 7) - .5) * 8, h); g.stroke() } },
    (g, w, h) => { g.fillStyle = '#999'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = rand(i + 3) * w; g.strokeStyle = `rgba(0,0,0,.5)`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rand(i) - .5) * 10, h); g.stroke() } }),
  ground: () => make('ground', 256, 256,
    (g, w, h) => { g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h); speckle(g, w, h, 1400, 51, 150, 255, 1, 6); speckle(g, w, h, 500, 91, 90, 170, 2, 8) },
    (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); speckle(g, w, h, 1600, 61, 40, 220, 1, 5) }),
  cobble: () => make('cobble', 256, 256,
    (g, w, h) => {
      g.fillStyle = '#3d3a35'; g.fillRect(0, 0, w, h)
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const l = 40 + rand(x * 9 + y * 3) * 26; g.fillStyle = `hsl(${30 + rand(x + y) * 12},${5 + rand(y) * 8}%,${l}%)`; g.beginPath(); g.roundRect(x * 32 + (y % 2) * 16 + 2, y * 32 + 2, 27 + rand(x + y) * 2, 27, 8); g.fill() }
      speckle(g, w, h, 400, 71, 80, 200, 1, 3)
    },
    (g, w, h) => { g.fillStyle = '#222'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(0,0%,${60 + rand(x * 3 + y) * 30}%)`; g.beginPath(); g.roundRect(x * 32 + (y % 2) * 16 + 3, y * 32 + 3, 26, 26, 9); g.fill() } }),
  weave: () => make('weave', 256, 256,
    (g, w, h) => { g.fillStyle = '#7a3b32'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = i % 4 === 0 ? '#e0c48a' : i % 4 === 2 ? '#3f5a48' : '#7a3b32'; g.fillRect(0, i * 16, w, 6) } speckle(g, w, h, 1500, 81, 80, 220, 1, 2) },
    (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); speckle(g, w, h, 2500, 83, 60, 220, 1, 2) }),
}
Object.keys(baseTex).forEach(k => ((baseTex as any)[k]())) // pre-warm lazily on first import
export const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(.6, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new CanvasTexture(c)
})()
export const heartTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!
  g.fillStyle = '#ff7a9c'; g.beginPath(); g.moveTo(32, 54); g.bezierCurveTo(4, 34, 10, 8, 32, 20); g.bezierCurveTo(54, 8, 60, 34, 32, 54); g.fill()
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(20, 20, 5, 3, -.6, 0, 6.28); g.fill()
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t
})()
