// Split a hero `logo-vi` layer into the VI letters and the dark wordmark backing ("logo hole"), so the intro
// can show them at different times like the live site. Every pixel goes to exactly one output, so the two
// outputs stacked reproduce the input exactly (checked at the end).
//
// The backing is a flat dark colour: it is grown (flood fill) from the dark pixels under the wordmark layer,
// through connected pixels close to that colour, so dark details elsewhere in the VI art stay in the VI.
//
// Usage: node tools/split-logo-vi.mjs <logo-vi> <logo-gta> <out-vi.png> <out-hole.png> [--tol 40]
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const args = process.argv.slice(2)
const [viFile, gtaFile, outVi, outHole] = args
const tol = Number(args.includes('--tol') ? args[args.indexOf('--tol') + 1] : 40)
if (!outHole) {
  console.error('usage: node tools/split-logo-vi.mjs <logo-vi> <logo-gta> <out-vi.png> <out-hole.png> [--tol 40]')
  process.exit(1)
}
const dataUrl = (f) => `data:image/${f.endsWith('.png') ? 'png' : 'avif'};base64,${fs.readFileSync(f).toString('base64')}`

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await chromium.launch({ executablePath: CHROME })
const page = await browser.newPage()
const result = await page.evaluate(async ({ vi, gta, tol }) => {
  const load = async (src) => {
    const img = new Image()
    img.src = src
    await img.decode()
    const c = new OffscreenCanvas(img.naturalWidth, img.naturalHeight)
    const x = c.getContext('2d', { willReadFrequently: true })
    x.drawImage(img, 0, 0)
    return x.getImageData(0, 0, c.width, c.height)
  }
  const V = await load(vi)
  const G = await load(gta)
  const { width: w, height: h } = V
  const d = V.data
  const g = G.data

  // Backing colour = median of dark opaque pixels under the wordmark.
  const samples = []
  for (let i = 0; i < d.length; i += 4) if (g[i + 3] > 0 && d[i + 3] >= 250 && d[i] + d[i + 1] + d[i + 2] < 90) samples.push(i)
  const med = (k) => samples.map((i) => d[i + k]).sort((a, b) => a - b)[samples.length >> 1]
  const key = [med(0), med(1), med(2)]
  const near = (i) => d[i + 3] > 0 && Math.hypot(d[i] - key[0], d[i + 1] - key[1], d[i + 2] - key[2]) <= tol

  // Flood fill from the seeds through connected near-colour pixels.
  const hole = new Uint8Array(w * h)
  const stack = []
  for (const i of samples) {
    const p = i >> 2
    if (!hole[p]) {
      hole[p] = 1
      stack.push(p)
    }
  }
  while (stack.length) {
    const p = stack.pop()
    const x = p % w
    const y = (p / w) | 0
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx
      const ny = y + dy
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue
      const q = ny * w + nx
      if (!hole[q] && near(q * 4)) {
        hole[q] = 1
        stack.push(q)
      }
    }
  }
  // Anti-aliased rim: semi-transparent pixels touching the backing (and not near the VI colours) join it.
  for (let p = 0; p < w * h; p++) {
    const i = p * 4
    if (hole[p] || d[i + 3] === 0 || d[i + 3] >= 250) continue
    const x = p % w
    const y = (p / w) | 0
    const touches = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
      const nx = x + dx
      const ny = y + dy
      return nx >= 0 && ny >= 0 && nx < w && ny < h && hole[ny * w + nx] === 1
    })
    if (touches && d[i] + d[i + 1] + d[i + 2] < 140) hole[p] = 2
  }

  const viOut = new ImageData(new Uint8ClampedArray(d), w, h)
  const holeOut = new ImageData(new Uint8ClampedArray(d.length), w, h)
  let holeCount = 0
  for (let p = 0; p < w * h; p++) {
    if (!hole[p]) continue
    const i = p * 4
    for (let k = 0; k < 4; k++) {
      holeOut.data[i + k] = d[i + k]
      viOut.data[i + k] = 0
    }
    holeCount++
  }

  // Exactness check: the two parts are disjoint and together equal the input.
  let mismatches = 0
  for (let i = 0; i < d.length; i += 4) {
    const src = viOut.data[i + 3] ? viOut.data : holeOut.data
    for (let k = 0; k < 4; k++) if (src[i + k] !== d[i + k]) mismatches++
    if (viOut.data[i + 3] && holeOut.data[i + 3]) mismatches++
  }

  const toPng = async (im) => {
    const c = new OffscreenCanvas(w, h)
    c.getContext('2d').putImageData(im, 0, 0)
    const blob = await c.convertToBlob({ type: 'image/png' })
    const buf = new Uint8Array(await blob.arrayBuffer())
    let s = ''
    for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000))
    return btoa(s)
  }
  return { key, seeds: samples.length, holeCount, mismatches, vi: await toPng(viOut), hole: await toPng(holeOut) }
}, { vi: dataUrl(viFile), gta: dataUrl(gtaFile), tol })
await browser.close()

if (result.mismatches) {
  console.error(`split is not exact: ${result.mismatches} mismatching values; nothing written`)
  process.exit(1)
}
fs.writeFileSync(outVi, Buffer.from(result.vi, 'base64'))
fs.writeFileSync(outHole, Buffer.from(result.hole, 'base64'))
console.log(`backing colour rgb(${result.key}), seeds ${result.seeds}, backing pixels ${result.holeCount}; exact split ✓`)
console.log(`wrote ${outVi} (${fs.statSync(outVi).size} B), ${outHole} (${fs.statSync(outHole).size} B)`)
