// Grab frames from a reference recording with headless Chrome (no ffmpeg needed).
// Usage: node tools/frame.mjs <video> <t1,t2,...seconds> [--out .measure/frames] [--sample x,y;x,y]
// Prints the video's size/duration and, per frame, the RGB at each sample point (fractions 0..1 of width/height).
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'

const args = process.argv.slice(2)
const [video, times] = args
const opt = (n, d) => (args.indexOf(`--${n}`) === -1 ? d : args[args.indexOf(`--${n}`) + 1])
if (!video || !times) {
  console.error('usage: node tools/frame.mjs <video> <t1,t2> [--out dir] [--sample "0.5,0.5;0.02,0.98"]')
  process.exit(1)
}
const outDir = opt('out', '.measure/frames')
const samples = opt('sample', '0.5,0.5;0.02,0.02;0.02,0.98').split(';').map((p) => p.split(',').map(Number))
fs.mkdirSync(outDir, { recursive: true })

// Serve the file over http so Chrome can seek it.
const abs = path.resolve(video)
const server = http.createServer((req, res) => {
  if (req.url === '/') return res.end('<html><body></body></html>')
  const size = fs.statSync(abs).size
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '')
  const start = m ? Number(m[1]) : 0
  const end = m && m[2] ? Number(m[2]) : size - 1
  res.writeHead(m ? 206 : 200, {
    'Content-Type': abs.endsWith('.mov') ? 'video/quicktime' : 'video/mp4',
    'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1,
    ...(m ? { 'Content-Range': `bytes ${start}-${end}/${size}` } : {}),
  })
  fs.createReadStream(abs, { start, end }).pipe(res)
}).listen(0)
const base = `http://127.0.0.1:${server.address().port}`

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await chromium.launch({ executablePath: CHROME, headless: true })
const page = await browser.newPage()
await page.goto(base + '/')
const ts = times.split(',').map(Number)
const result = await page.evaluate(async ({ src, ts, samples }) => {
  const v = document.createElement('video')
  v.muted = true; v.src = src; v.preload = 'auto'
  await new Promise((r, j) => { v.onloadeddata = r; v.onerror = () => j(new Error('cannot decode video')) })
  const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight
  const ctx = c.getContext('2d', { willReadFrequently: true })
  const frames = []
  for (const t of ts) {
    v.currentTime = t
    await new Promise((r) => (v.onseeked = r))
    ctx.drawImage(v, 0, 0)
    const px = samples.map(([x, y]) => [...ctx.getImageData(Math.floor(x * (c.width - 1)), Math.floor(y * (c.height - 1)), 1, 1).data].slice(0, 3))
    frames.push({ t, png: c.toDataURL('image/png'), px })
  }
  return { w: v.videoWidth, h: v.videoHeight, duration: v.duration, frames }
}, { src: base + '/video', ts, samples })

const name = path.basename(video).replace(/\.\w+$/, '')
console.log(`${name}: ${result.w}x${result.h}, ${result.duration.toFixed(2)}s`)
for (const f of result.frames) {
  const file = path.join(outDir, `${name}-t${f.t}.png`)
  fs.writeFileSync(file, Buffer.from(f.png.split(',')[1], 'base64'))
  console.log(`t=${f.t}s ${file}  ` + f.px.map((p, i) => `(${samples[i]}): rgb(${p})`).join('  '))
}
await browser.close()
server.close()
