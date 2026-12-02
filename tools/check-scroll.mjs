// Usage: node tools/check-scroll.mjs http://localhost:5173/
// Requires local Vite running, Lenis installed, and Chromium reachable via CHROME_PATH.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const url = process.argv[2] || 'http://localhost:5173/'
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const sizes = [[375,667],[768,1024],[1024,768],[1440,900],[1920,1080],[2560,1440],[844,390],[667,375]]
const sample = () => {
  const q = (s) => document.querySelector(s)
  const opacity = (s) => Number(getComputedStyle(q(s)).opacity)
  const y = (s) => q(s).getBoundingClientRect().top + window.scrollY
  const video = q('.services-video')
  const rect = q('.hero-poster').getBoundingClientRect()
  const canvas = q('.hero-canvas')
  // Measure rendered pixels as well as timeline state. A clear canvas must
  // have zero alpha even if the dataset claims the animation has finished.
  const probe = document.createElement('canvas')
  probe.width = probe.height = 96
  const ctx = probe.getContext('2d')
  if (!canvas.hidden) ctx.drawImage(canvas, 0, 0, probe.width, probe.height)
  const pixels = ctx.getImageData(0, 0, probe.width, probe.height).data
  let canvasAlpha = 0
  for (let i = 3; i < pixels.length; i += 4) canvasAlpha = Math.max(canvasAlpha, pixels[i] / 255)
  return {
    scroll: window.scrollY, hero: Number(q('.hero-canvas').dataset.posterOpacity ?? 1), logo: Number(q('.hero-canvas').dataset.logoOpacity ?? 1), canvasAlpha, fallback: canvas.hidden, fallbackLogo: opacity('.hero-fallback picture:last-child img'), cue: opacity('.hero-scroll-cue'),
    cta: opacity('.hero-cta'), pill: opacity('.nav-pill-wrap'), meet: opacity('.meet-scene-visual'), services: opacity('.services-visual'),
    meetTop: y('.meet-scene'), servicesTop: y('.services-scene'), servicesCardsTop: y('.services-cards'),
    video: { time: video.currentTime, duration: video.duration, paused: video.paused, ready: video.readyState, error: video.error?.message || null, seeking: video.seeking },
    overflow: document.documentElement.scrollWidth - innerWidth,
    locked: document.documentElement.classList.contains('is-locked'),
    motion: document.documentElement.classList.contains('gtd-scroll-motion'),
    box: [rect.x, rect.y, rect.width, rect.height],
  }
}
async function scroll(page, y) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)
  await page.waitForTimeout(650)
  return page.evaluate(sample)
}
let videoUnavailable = false
try {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    for (const [width, height] of sizes) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion })
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      try {
        await page.goto(url, { waitUntil: 'domcontentloaded' })
        await page.waitForFunction(() => !document.documentElement.classList.contains('is-locked'), null, { timeout: 30000 })
        await page.waitForTimeout(700)
        const first = await page.evaluate(sample)
        assert.equal(first.locked, false)
        assert.ok(first.overflow <= 1, 'horizontal overflow at rest')
        assert.ok(first.hero > .99 && first.cue > .98 && first.pill < .01, 'hero state at rest')
        if (reducedMotion === 'reduce') {
          assert.equal(first.motion, false)
          assert.ok(first.meet > .99 && first.services > .99)
          console.log(`${width}x${height} reduced`, first.box)
          continue
        }
        assert.equal(first.motion, true)
        assert.ok(first.meet < .01, 'scene leaks through at rest')
        const watermark = await scroll(page, height * .48)
        assert.ok(watermark.hero < .1 && Math.abs(watermark.logo - .25) < .02, 'logo persists after collage fade')
        assert.ok(watermark.fallback ? watermark.fallbackLogo > .2 : watermark.canvasAlpha > .18 && watermark.canvasAlpha < .4, 'translucent logo actually rendered')
        const exit = await scroll(page, height * .6)
        assert.ok(exit.hero < .2 && exit.pill > .9, 'hero fade / navbar reveal')
        const handoff = await scroll(page, height * .66)
        assert.ok(handoff.logo < .005 && handoff.meet > .99, 'logo gone at Meet handoff')
        assert.ok(handoff.fallback ? handoff.fallbackLogo < .005 : handoff.canvasAlpha < .005, 'logo pixels gone at handoff')
        const before = await scroll(page, first.servicesTop - height * .25)
        const middle = await scroll(page, (first.servicesTop + first.servicesCardsTop) / 2)
        const end = await scroll(page, first.servicesCardsTop - 2)
        const back = await scroll(page, first.servicesTop)
        const restored = await scroll(page, 0)
        assert.ok(restored.hero > .99 && restored.logo > .99 && restored.pill < .01 && restored.cue > .98, 'reverse hero')
        assert.ok([exit,before,middle,end,back,restored].every((s) => s.overflow <= 1))
        if (Number.isFinite(end.video.duration) && end.video.ready >= 2 && !end.video.error) {
          assert.ok(end.video.paused && middle.video.paused && back.video.paused, 'video must not autoplay')
          assert.ok(end.video.time > before.video.time && end.video.time > back.video.time, 'video seeks in both directions')
        } else { videoUnavailable = true; console.warn('Cloudinary not ready: video test skipped, poster fallback only', end.video) }
        console.log(`${width}x${height} motion`, { first, watermark, exit, handoff, before, middle, end, back, restored })
      } finally { await page.close(); assert.deepEqual(errors, [], 'browser exceptions') }
    }
  }
} finally { await browser.close() }
if (videoUnavailable) { console.warn('Some video checks could not run.'); process.exitCode = 1 }
