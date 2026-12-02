// Run with the Vite development server up: node tools/check-rest.mjs http://localhost:5173/
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const url = process.argv[2] || 'http://localhost:5173/'
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const sizes = [[375,667],[768,1024],[1024,768],[1440,900],[1920,1080],[2560,1440],[844,390],[667,375]]
const sample = () => {
  const q = (s) => document.querySelector(s)
  const opacity = (s) => Number(getComputedStyle(q(s)).opacity)
  const y = (s) => q(s).getBoundingClientRect().top + scrollY
  const video = q('.city-video')
  return { scroll: scrollY, cityTop: y('.city-stage'), bioTop: y('.miami-bio'), footerTop: y('.site-footer'),
    city: opacity('.city-visual'), hero: opacity('.hero-wrap'), pill: opacity('.nav-pill-wrap'),
    motion: document.documentElement.classList.contains('gtd-scroll-motion'), overflow: document.documentElement.scrollWidth - innerWidth,
    counts: ['.highlight-card','.client-card','.blog-card'].map(s => document.querySelectorAll(s).length),
    cardsFit: [...document.querySelectorAll('.highlight-card,.client-card')].every(card => { const a = card.getBoundingClientRect(), b = card.querySelector('.feature-copy').getBoundingClientRect(); return b.top >= a.top - 1 && b.bottom <= a.bottom + 1 }),
    tracks: [...document.querySelectorAll('.collection-track')].map(e => ({ viewport: e.clientWidth, total: e.scrollWidth, left: e.scrollLeft })),
    video: { time: video.currentTime, duration: video.duration, ready: video.readyState, paused: video.paused, seeking: video.seeking, error: video.error?.message || null },
  }
}
async function scroll(page, y) {
  await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), y)
  await page.waitForTimeout(650)
  return page.evaluate(sample)
}
let videoUnavailable = false
try {
  for (const reducedMotion of ['no-preference','reduce']) {
    for (const [width,height] of sizes) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      try {
        await page.goto(url, { waitUntil: 'domcontentloaded' })
        await page.waitForFunction(() => !document.documentElement.classList.contains('is-locked'), null, { timeout: 30000 })
        await page.waitForTimeout(700)
        const first = await page.evaluate(sample)
        assert.deepEqual(first.counts,[3,2,3])
        assert.ok(first.overflow <= 1 && first.cardsFit, 'cards fit without horizontal page overflow')
        assert.ok(first.hero > .99 && first.pill < .01)
        assert.ok(first.video.paused, 'city video never autoplays')
        if (reducedMotion === 'reduce') { assert.equal(first.motion,false); console.log(`${width}x${height} reduced`,first); continue }
        assert.equal(first.motion,true)
        const start = await scroll(page,first.cityTop)
        const middle = await scroll(page,(first.cityTop+first.bioTop)/2)
        const end = await scroll(page,first.bioTop-2)
        const back = await scroll(page,first.cityTop)
        if (Number.isFinite(end.video.duration) && end.video.ready >= 2 && !end.video.error) {
          assert.ok([start,middle,end,back].every(s => s.video.paused))
          assert.ok(middle.video.time > start.video.time && end.video.time > middle.video.time && back.video.time < middle.video.time,'city seeks forward and back')
        } else { videoUnavailable = true; console.warn('City video not ready; only layout verified',end.video) }
        // Mobile carousel must be navigable with an actual button; native touch/keyboard scroll remains available.
        for (const id of ['client-cards','blog-cards']) {
          const track = page.locator(`#${id}`)
          const next = page.locator(`button[aria-controls="${id}"]`).last()
          const overflow = await track.evaluate(e => e.scrollWidth > e.clientWidth+1)
          if (overflow) {
            await next.scrollIntoViewIfNeeded(); await next.click(); await page.waitForTimeout(650)
            assert.ok(await track.evaluate(e => e.scrollLeft > 1),`${id} next card`)
            await page.locator(`button[aria-controls="${id}"]`).first().click(); await page.waitForTimeout(650)
            assert.ok(await track.evaluate(e => e.scrollLeft < 2),`${id} previous card`)
          }
        }
        const footer = await scroll(page,first.footerTop)
        const restored = await scroll(page,0)
        assert.ok([start,middle,end,back,footer,restored].every(s=>s.overflow<=1))
        assert.ok(restored.hero > .99 && restored.pill < .01)
        console.log(`${width}x${height} motion`,{first,start,middle,end,back,footer,restored})
      } finally { await page.close(); assert.deepEqual(errors,[],'browser exceptions') }
    }
  }
} finally { await browser.close() }
if(videoUnavailable) { console.warn('Some city video tests were skipped'); process.exitCode=1 }
