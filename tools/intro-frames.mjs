// Side-by-side frames: our intro (seeked via ?introDebug) vs a reference recording, at the same times
// after the intro starts. The loader overlay/logo fade is recreated at each time with the same easing.
//
// Usage: node tools/intro-frames.mjs <url> <recording> <t0 in recording, s> <times, s, comma list>
//        [--size 1494x833] [--dpr 2] [--out .measure/intro-compare.png] [--cols 4]
// t0 = moment the loader starts fading in the recording (the intro's time 0).
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'

const args = process.argv.slice(2)
const opt = (n, d) => (args.indexOf(`--${n}`) === -1 ? d : args[args.indexOf(`--${n}`) + 1])
const [url, recording, t0Arg, timesArg] = args
if (!timesArg) {
  console.error('usage: node tools/intro-frames.mjs <url> <recording> <t0> <t1,t2,...> [--size WxH] [--dpr 2] [--out file] [--cols 4]')
  process.exit(1)
}
const t0 = Number(t0Arg)
const times = timesArg.split(',').map(Number)
const [W, H] = opt('size', '1494x833').split('x').map(Number)
const dpr = Number(opt('dpr', 2))
const out = opt('out', '.measure/intro-compare.png')
const cols = Number(opt('cols', 4))
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'

// Serve the recording for seeking.
const abs = path.resolve(recording)
const server = http.createServer((req, res) => {
  if (req.url === '/') return res.end('<html><body></body></html>')
  const size = fs.statSync(abs).size
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '')
  const s = m ? +m[1] : 0
  const e = m && m[2] ? +m[2] : size - 1
  res.writeHead(m ? 206 : 200, { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': e - s + 1, ...(m ? { 'Content-Range': `bytes ${s}-${e}/${size}` } : {}) })
  fs.createReadStream(abs, { start: s, end: e }).pipe(res)
}).listen(0)
const base = `http://127.0.0.1:${server.address().port}`

const browser = await chromium.launch({ executablePath: CHROME })

// 1. Recording frames.
const rp = await browser.newPage()
await rp.goto(base + '/')
const recFrames = await rp.evaluate(async ({ src, ts, w }) => {
  const v = document.createElement('video')
  v.muted = true
  v.src = src
  await new Promise((r) => (v.onloadeddata = r))
  const c = document.createElement('canvas')
  c.width = w
  c.height = Math.round((w * v.videoHeight) / v.videoWidth)
  const x = c.getContext('2d')
  const outFrames = []
  for (const t of ts) {
    v.currentTime = t
    await new Promise((r) => (v.onseeked = r))
    // wait until the sought frame is painted (rVFC may not fire for a paused seek: cap the wait)
    await Promise.race([new Promise((r) => v.requestVideoFrameCallback(() => r())), new Promise((r) => setTimeout(r, 300))])
    x.drawImage(v, 0, 0, c.width, c.height)
    outFrames.push(c.toDataURL('image/jpeg', 0.85))
  }
  return outFrames
}, { src: base + '/video', ts: times.map((t) => t0 + t), w: W })

// 2. Our frames.
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr })
const sep = url.includes('?') ? '&' : '?'
await page.goto(url + sep + 'introDebug=seek')
await page.waitForFunction(() => window.__intro, null, { timeout: 30000 })
const ours = []
for (const t of times) {
  await page.evaluate((t) => {
    const { tl } = window.__intro
    tl.pause()
    tl.seek(t, false)
    // Loader at time t: logo fades 0→1s, then overlay 1→2.3s (same easings as src/intro/loader.js).
    const L = document.getElementById('loader')
    const eased = (from, dur, easing) => {
      const k = new KeyframeEffect(null, [{ opacity: 1 }, { opacity: 0 }], { duration: dur * 1000, easing, fill: 'both' })
      const a = new Animation(k, null)
      a.currentTime = Math.max(0, Math.min(dur, t - from)) * 1000
      return 1 - (k.getComputedTiming().progress ?? 1)
    }
    document.getAnimations().forEach((a) => {
      if (L.contains(a.effect?.target)) a.cancel()
    })
    L.removeAttribute('data-done')
    L.style.opacity = t <= 1 ? 1 : eased(1, 1.3, 'cubic-bezier(0.4, 0, 0.8, 1)')
    L.querySelector('.loader-logo').style.opacity = eased(0, 1, 'cubic-bezier(0.2, 0, 0.8, 1)')
    L.style.display = t >= 2.3 ? 'none' : ''
  }, t)
  await page.waitForTimeout(120)
  ours.push('data:image/png;base64,' + (await page.screenshot()).toString('base64'))
}

// 3. Sheet.
const sheet = await browser.newPage({ viewport: { width: 1600, height: 900 } })
const cell = (img, label) => `<figure style="margin:0"><img style="width:100%;display:block" src="${img}"><figcaption style="color:#fff;font:12px sans-serif;padding:2px 0">${label}</figcaption></figure>`
const pairs = times.map((t, i) => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px;background:#333;padding:2px">${cell(recFrames[i], `rec t0+${t.toFixed(2)}s`)}${cell(ours[i], `ours ${t.toFixed(2)}s`)}</div>`).join('')
await sheet.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px">${pairs}</body>`)
await sheet.waitForTimeout(500)
await sheet.screenshot({ path: out, fullPage: true })
console.log(`wrote ${out}`)
await browser.close()
server.close()
