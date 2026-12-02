// Smoke check the real Vite app (not the recording). Run with npm run dev in another terminal.
// Usage: node tools/check-intro.mjs [URL] ; CHROME_PATH overrides the installed Chrome path.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const url = process.argv[2] || 'http://localhost:5173/'
const debugUrl = new URL(url)
debugUrl.searchParams.set('introDebug', '')
const sizes = [[375, 667], [768, 1024], [1024, 768], [1440, 900], [1920, 1080], [2560, 1440], [844, 390], [667, 375]]
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
const state = (page) => page.evaluate(() => {
  const q = (s) => document.querySelector(s)
  const opacity = (s) => Number(getComputedStyle(q(s)).opacity)
  const box = (s) => { const { x, y, width, height } = q(s).getBoundingClientRect(); return [x, y, width, height] }
  return {
    done: q('#loader').hasAttribute('data-done'), locked: document.documentElement.classList.contains('is-locked'), inert: q('#root').inert,
    time: window.__intro?.tl.time(), duration: window.__intro?.tl.duration(),
    vi: window.__intro?.layers.at(-2).alpha, wordmark: window.__intro?.layers.at(-1).mask,
    shineIterations: window.__shineIterations, cue: opacity('.hero-scroll-cue'), nav: opacity('.nav'), cta: opacity('.hero-cta'), overlay: opacity('#loader'),
    fallback: !q('.hero-fallback').hidden, canvas: !q('.hero-canvas').hidden,
    boxes: ['.hero-poster', '.hero-cta', '.hero-fanmade', '.hero-scroll-cue'].map(box),
  }
})
async function finished(page) {
  await page.waitForFunction(() => !document.documentElement.classList.contains('is-locked'), null, { timeout: 60000 })
  const s = await state(page)
  assert(s.done && !s.inert && s.cue === 1 && s.cta === 1 && s.nav === 1, JSON.stringify(s))
  return s
}
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    window.__shineIterations = 0
    document.addEventListener('animationiteration', (event) => {
      if (event.animationName === 'loader-shine') window.__shineIterations++
    })
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  // Normal intro, then same page with cached resources.
  for (const cache of ['cold', 'warm']) {
    await page.goto(debugUrl.href, { waitUntil: 'commit' })
    await page.waitForFunction(() => window.__intro, null, { timeout: 60000 })
    const choreography = await page.evaluate(() => {
      const { tl } = window.__intro
      const start = (selector) => tl.getTweensOf(document.querySelector(selector))[0]?.startTime()
      return { duration: tl.duration(), logo: tl.labels.logo, finalUI: tl.labels.finalUI, cue: tl.labels.cue, buttonStart: start('.hero-cta'), cueStart: start('.hero-scroll-cue'), textStart: start('.hero-fanmade') }
    })
    const near = (a, b) => Math.abs(a - b) < 0.001
    assert(near(choreography.duration, 223 * 2.6 / 140))
    assert(near(choreography.logo, 90 * 2.6 / 140))
    assert(near(choreography.finalUI, 142 * 2.6 / 140))
    for (const key of ['buttonStart', 'textStart']) assert(near(choreography[key], choreography.finalUI), JSON.stringify(choreography))
    for (const key of ['cue', 'cueStart']) assert(near(choreography[key], choreography.duration - 0.5), JSON.stringify(choreography))
    const first = await state(page)
    assert(first.locked && first.inert && !first.done && first.cue === 0)
    // The three visual steps must occur in real time, not just in a seeked timeline.
    await page.waitForFunction(() => {
      const { tl, layers } = window.__intro
      return tl.time() > 0.8 && tl.time() < tl.labels.logo && layers.at(-2).alpha === 0 && +getComputedStyle(document.querySelector('.nav')).opacity > 0.1
    }, null, { timeout: 15000 })
    const poster = await state(page)
    assert(poster.locked && poster.vi === 0 && poster.wordmark === 0 && poster.cta === 0 && poster.cue === 0)
    assert(poster.shineIterations >= 1, 'Loader shine must complete one iteration')
    await page.waitForFunction(() => {
      const { tl, layers } = window.__intro
      return tl.time() < tl.labels.finalUI && layers.at(-2).alpha > 0.2
    }, null, { timeout: 15000 })
    const logo = await state(page)
    assert(logo.locked && logo.cta === 0 && logo.cue === 0)
    await page.waitForFunction(() => {
      const { tl } = window.__intro
      return tl.time() > tl.labels.finalUI && tl.time() < tl.labels.cue && +getComputedStyle(document.querySelector('.hero-cta')).opacity > 0.1 && +getComputedStyle(document.querySelector('.hero-scroll-cue')).opacity === 0
    }, null, { timeout: 15000 })
    const finalUI = await state(page)
    assert(finalUI.locked && finalUI.vi === 1 && finalUI.cue === 0 && finalUI.cta > 0.1)
    await page.waitForFunction(() => {
      const { tl } = window.__intro
      const cue = +getComputedStyle(document.querySelector('.hero-scroll-cue')).opacity
      return tl.time() >= tl.labels.cue && tl.time() < tl.duration() && cue > 0.1 && cue < 1
    }, null, { timeout: 15000 })
    const cue = await state(page)
    assert(cue.locked && cue.cta === 1 && cue.cue > 0.1 && cue.cue < 1)
    const last = await finished(page)
    assert(!last.fallback && Math.abs(last.time - last.duration) < 0.001)
    console.log(cache, 'stages', { poster: poster.time, logo: logo.time, finalUI: finalUI.time, cue: cue.time, shineIterations: poster.shineIterations, choreography })
    console.log(cache, last)
  }
  assert.deepEqual(errors, [])
  await page.close()
  for (const [width, height] of sizes) {
    const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
    await p.goto(url)
    const last = await finished(p)
    assert(!last.fallback)
    console.log(`${width}x${height} reduced`, last.boxes)
    await p.close()
  }
  const failure = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await failure.route('**/shard-03.avif*', (route) => route.abort())
  await failure.goto(url)
  const recovered = await finished(failure)
  assert(recovered.fallback && !recovered.canvas, 'Broken image should reveal the static fallback (use Vite dev, not hashed production URLs)')
  console.log('image failure recovered', recovered.boxes)
  await failure.close()
  const resize = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  await resize.goto(debugUrl.href)
  await resize.waitForFunction(() => window.__intro?.tl.time() > 0.5)
  await resize.setViewportSize({ width: 375, height: 667 })
  const resized = await state(resize)
  assert(resized.locked && resized.cue === 0, 'Resize must not skip the intro')
  await finished(resize)
  console.log('resize during intro recovered')
  await resize.close()
} finally {
  await browser.close()
}
