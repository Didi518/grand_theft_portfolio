// npm run dev, then node tools/check-polish.mjs http://localhost:5173/
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const url = process.argv[2] || 'http://localhost:5173/'
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const sample = () => [...document.querySelectorAll('video')].map(v => ({
  section: v.closest('.services') ? 'services' : 'city', source: v.currentSrc, duration: v.duration,
  target: v.dataset.targetFrame === undefined ? null : +v.dataset.targetFrame,
  presented: v.dataset.presentedTime === undefined ? null : +v.dataset.presentedTime,
  frames: v.dataset.presentedFrames === undefined ? null : +v.dataset.presentedFrames,
  time: v.currentTime, ready: v.readyState, error: v.error?.message || null, paused: v.paused,
}))
let failures = 0
try {
  for (const [width, height, touch] of [[1440,900,false],[375,667,true],[844,390,true]]) {
    const page = await browser.newPage({ viewport: { width,height }, hasTouch: touch, isMobile: touch, reducedMotion: 'no-preference' })
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded' })
      await page.waitForFunction(() => !document.documentElement.classList.contains('is-locked'), null, { timeout: 30000 })
      await page.waitForTimeout(600)
      const glow = page.locator('.cursor-glow')
      if (!touch) {
        await page.mouse.move(width*.75,height*.2); await page.waitForTimeout(600)
        const box = await glow.boundingBox()
        assert.ok(Math.abs(box.x+box.width/2-width*.75)<2 && Math.abs(box.y+box.height/2-height*.2)<2)
        await page.locator('.hero-cta').hover(); await page.waitForTimeout(600)
        assert.ok(await glow.evaluate(e => +getComputedStyle(e).opacity)>.99)
        await page.mouse.move(2,height*.5); await page.waitForTimeout(600)
        assert.ok(Math.abs(await glow.evaluate(e => +getComputedStyle(e).opacity)-.5)<.02)
      } else assert.equal(await page.locator('.cursor-glow-layer').evaluate(e=>getComputedStyle(e).display),'none')
      const ranges = await page.evaluate(() => ['.services-scene','.city-stage'].map((s,i)=>{
        const a=document.querySelector(s),b=document.querySelector(i?'.miami-bio':'.services-cards');
        return [a.getBoundingClientRect().top+scrollY,b.getBoundingClientRect().top+scrollY]
      }))
      for (const [index,[start,end]] of ranges.entries()) {
        const samples=[]
        for (const progress of [0,.15,.35,.5,.75,.95,.6,.3,0]) {
          await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),start+(end-start)*progress)
          await page.waitForTimeout(350)
          samples.push((await page.evaluate(sample))[index])
        }
        const observed = samples.filter((s,i)=>!(i===0 && s.target===0 && s.presented===null))
        const valid=observed.filter(s=>s.ready>=2&&!s.error&&s.target!==null&&s.presented!==null)
        // At each settled point compare the actually displayed frame, not just currentTime.
        const errors=valid.map(s=>Math.abs(s.presented-s.target/24))
        console.log(`${width}x${height} ${index?'Miami':'Services'}`, { samples, maxPresentedError:errors.length?Math.max(...errors):null })
        if(valid.length<observed.length || errors.some(e=>e>2/24+0.005) || !samples.every(s=>s.paused)) failures++
      }
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'})); await page.waitForTimeout(650)
      assert.ok(await page.locator('.hero-wrap').evaluate(e=>+getComputedStyle(e).opacity)>.99)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=1))
    } finally { await page.close() }
  }
} finally { await browser.close() }
if(failures) { console.warn('Video presentation checks incomplete or outside tolerance:',failures); process.exitCode=1 }
