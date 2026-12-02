// Build public/favicon.ico from our own logo (the live site ships one 48x48 favicon.ico).
// Usage: node tools/make-favicon.mjs [source=src/assets/brand/logo-poster.png] [size=48] [out=public/favicon.ico]
// The logo is fitted whole into a transparent square (never upscaled), then wrapped as a PNG-in-ICO.
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const [src = 'src/assets/brand/logo-poster.png', sizeArg = '48', out = 'public/favicon.ico'] = process.argv.slice(2)
const size = Number(sizeArg)
const mime = src.endsWith('.avif') ? 'image/avif' : src.endsWith('.svg') ? 'image/svg+xml' : 'image/png'
const dataUrl = `data:${mime};base64,${fs.readFileSync(src).toString('base64')}`

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await chromium.launch({ executablePath: CHROME, headless: true })
const page = await browser.newPage()
const pngB64 = await page.evaluate(async ({ dataUrl, size }) => {
  const img = new Image()
  img.src = dataUrl
  await img.decode()
  // Downscale in halving steps for a clean small icon.
  let cur = img, w = img.naturalWidth, h = img.naturalHeight
  const scale = Math.min(1, size / Math.max(w, h))
  const tw = Math.round(w * scale), th = Math.round(h * scale)
  while (w / 2 >= tw) {
    const c = new OffscreenCanvas(Math.round(w / 2), Math.round(h / 2))
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cur, 0, 0, c.width, c.height)
    cur = c; w = c.width; h = c.height
  }
  const c = document.createElement('canvas'); c.width = size; c.height = size
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'
  x.drawImage(cur, Math.round((size - tw) / 2), Math.round((size - th) / 2), tw, th)
  return c.toDataURL('image/png').split(',')[1]
}, { dataUrl, size })
await browser.close()

const png = Buffer.from(pngB64, 'base64')
const header = Buffer.alloc(22)
header.writeUInt16LE(0, 0) // reserved
header.writeUInt16LE(1, 2) // type: icon
header.writeUInt16LE(1, 4) // image count
header.writeUInt8(size >= 256 ? 0 : size, 6)
header.writeUInt8(size >= 256 ? 0 : size, 7)
header.writeUInt8(0, 8) // palette
header.writeUInt8(0, 9) // reserved
header.writeUInt16LE(1, 10) // colour planes
header.writeUInt16LE(32, 12) // bits per pixel
header.writeUInt32LE(png.length, 14)
header.writeUInt32LE(22, 18) // offset
fs.writeFileSync(out, Buffer.concat([header, png]))
fs.writeFileSync(out.replace(/\.ico$/, '.preview.png'), png)
console.log(`${out}: ${size}x${size}, ${png.length + 22} bytes`)
