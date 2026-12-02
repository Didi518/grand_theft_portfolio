// Measure computed styles + boxes of named elements at one or more viewport sizes.
//
// Usage:
//   node tools/measure.mjs <url> --sizes 375x667,1440x900 --selectors "nav=nav,logo=nav a" [options]
// Options:
//   --sizes      comma list of WxH (default 1440x900). Presets: "all" = 375x667,768x1024,1024x768,1440x900,1920x1080,2560x1440,844x390,667x375
//   --selectors  comma list of name=css (or bare css). First match is measured; prefix the css with ! to take the first *visible* match
//   --props      extra CSS properties to read (comma list)
//   --vars       custom properties to resolve on <body> (comma list)
//   --wait       ms to wait after load (default 1500)
//   --dismiss    css selector to click after load (e.g. the cookie banner's reject button)
//   --inject     css text added to the page before measuring
//   --scroll     scrollY to measure at (default 0)
//   --scroll-step  sample every N px (e.g. 50), including final scroll position
//   --scroll-max   cap scroll sampling at this Y (optional)
//   --locale     e.g. en-US
//   --out        JSON output (default .measure/measure.json); --shot saves a PNG per size next to it
//   --quiet      don't print the JSON
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const url = args[0]
const opt = (name, def) => (args.indexOf(`--${name}`) === -1 ? def : args[args.indexOf(`--${name}`) + 1])
const flag = (name) => args.includes(`--${name}`)
if (!url || url.startsWith('--')) {
  console.error('usage: node tools/measure.mjs <url> --sizes 375x667,1440x900 --selectors "name=css,..." [--props a,b] [--vars --x,--y] [--wait ms] [--dismiss css] [--inject css] [--scroll y] [--locale en-US] [--out file] [--shot]')
  process.exit(1)
}
const PRESET_ALL = '375x667,768x1024,1024x768,1440x900,1920x1080,2560x1440,844x390,667x375'
const sizesArg = opt('sizes', '1440x900')
const sizes = (sizesArg === 'all' ? PRESET_ALL : sizesArg).split(',').map((s) => s.split('x').map(Number))
const selectors = opt('selectors', 'html,body').split(',').map((s) => {
  const i = s.indexOf('=')
  return i === -1 ? [s.trim(), s.trim()] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]
})
const PROPS = [
  'display', 'position', 'top', 'left', 'z-index', 'opacity', 'visibility',
  'padding', 'margin', 'gap', 'background-color', 'color', 'border-radius', 'box-shadow', 'text-shadow',
  'font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-transform', 'text-align',
  'object-fit', 'object-position', 'aspect-ratio', 'outline',
  ...opt('props', '').split(',').filter(Boolean),
]
const VARS = opt('vars', '').split(',').filter(Boolean)
const wait = Number(opt('wait', 1500))
const dismiss = opt('dismiss', null)
const inject = opt('inject', null)
const scrollY = Number(opt('scroll', 0))
const scrollStep = Number(opt('scroll-step', 0))
const scrollMax = Number(opt('scroll-max', Infinity))
const locale = opt('locale', undefined)
const out = opt('out', '.measure/measure.json')

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
// Software GL: the live site's loader waits on WebGL and never finishes in headless without it.
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...(locale ? [`--lang=${locale}`] : [])],
})
const results = []
for (const [width, height] of sizes) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    locale,
    extraHTTPHeaders: locale ? { 'Accept-Language': `${locale},en;q=0.9` } : {},
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  })
  const page = await ctx.newPage()
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {})
  if (dismiss) {
    const el = await page.waitForSelector(dismiss, { timeout: 8000 }).catch(() => null)
    if (el) await el.click().catch(() => {})
  }
  if (inject) await page.addStyleTag({ content: inject })
  await page.waitForTimeout(wait)
  const maxY = Math.min(scrollMax, await page.evaluate(() => document.documentElement.scrollHeight - innerHeight))
  const positions = scrollStep > 0 ? [...new Set([...Array.from({ length: Math.floor(maxY / scrollStep) + 1 }, (_, i) => i * scrollStep), maxY])] : [scrollY]
  for (const y of positions) {
    if (y || scrollStep > 0) {
      await page.evaluate((value) => window.scrollTo({ top: value, behavior: 'instant' }), y)
      await page.waitForTimeout(500)
    }
    const data = await page.evaluate(({ selectors, PROPS, VARS }) => {
    const pick = (el) => {
      const cs = getComputedStyle(el)
      const r = el.getBoundingClientRect()
      return {
        box: { x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) },
        styles: Object.fromEntries(PROPS.map((p) => [p, cs.getPropertyValue(p)])),
        text: el.children.length === 0 ? el.textContent.trim().slice(0, 60) : undefined,
        src: el.currentSrc || undefined,
      }
    }
    const elements = {}
    for (const [name, sel] of selectors) {
      const visibleOnly = sel.startsWith('!')
      const all = [...document.querySelectorAll(visibleOnly ? sel.slice(1) : sel)]
      const el = visibleOnly ? all.find((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }) : all[0]
      elements[name] = el ? pick(el) : null
    }
    const bs = getComputedStyle(document.body)
    const vars = Object.fromEntries(VARS.map((v) => [v, bs.getPropertyValue(v).trim()]))
    return { elements, vars, scrollHeight: document.documentElement.scrollHeight, scrollY: window.scrollY }
  }, { selectors, PROPS, VARS })
    if (flag('shot')) {
      fs.mkdirSync(path.dirname(out), { recursive: true })
      await page.screenshot({ path: out.replace(/\.json$/, `-${width}x${height}${scrollStep > 0 ? `-y${y}` : ''}.png`) })
    }
    results.push({ width, height, ...data })
  }
  await ctx.close()
}
await browser.close()
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify({ url, results }, null, 2))
if (!flag('quiet')) console.log(JSON.stringify(results, null, 2))
console.error(`wrote ${out}`)
