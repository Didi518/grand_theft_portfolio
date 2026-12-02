// Canvas renderer for the hero intro. Every layer is a full-canvas image (same size as the poster art),
// drawn centred on the canvas; the camera scales the stack so that at rest it covers the poster box exactly.
// Per-layer state is tweened by GSAP (timeline.js); this file only draws it.
//
// Speed: each piece only covers a small part of its canvas, so layers are cropped once to their visible
// bounds, and their page-colour silhouette and glow tint are cached. Per frame, only the wordmark's wipe
// is recomposited (on its cropped bounds).
const PERSPECTIVE = 5000
const PAGE_BG = '#0c0d1b'

export class Layer {
  z = 0
  alpha = 1
  reveal = 0 // 1 = solid page-colour silhouette, 0 = the art
  mask = 1 // top-to-bottom wipe: 0 = hidden, 1 = fully shown
  maskSoftness = 200 // px (image space) of soft edge at the bottom of the wipe
  shadowColor = 'rgba(0,0,0,0)'
  shadowOpacity = 0
  shadowBlur = 0
  constructor(img, order) {
    this.img = img
    this.order = order
  }
}

function canvas2d(w, h) {
  const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(Math.max(1, w), Math.max(1, h)) : document.createElement('canvas')
  c.width = Math.max(1, w)
  c.height = Math.max(1, h)
  return [c, c.getContext('2d', { willReadFrequently: false })]
}

// Visible bounds of an image (alpha > 0), found on a 1/4-size copy and padded by one step.
function opaqueBounds(img) {
  const step = 4
  const w = Math.ceil(img.naturalWidth / step)
  const h = Math.ceil(img.naturalHeight / step)
  const [c, x] = canvas2d(w, h)
  x.drawImage(img, 0, 0, w, h)
  const d = x.getImageData(0, 0, w, h).data
  let x0 = w, y0 = h, x1 = -1, y1 = -1
  for (let y = 0; y < h; y++)
    for (let i = 0; i < w; i++)
      if (d[(y * w + i) * 4 + 3] > 0) {
        if (i < x0) x0 = i
        if (i > x1) x1 = i
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
  c.width = c.height = 1
  if (x1 < 0) return { x: 0, y: 0, w: 1, h: 1 }
  const bx = Math.max(0, (x0 - 1) * step)
  const by = Math.max(0, (y0 - 1) * step)
  return { x: bx, y: by, w: Math.min(img.naturalWidth, (x1 + 2) * step) - bx, h: Math.min(img.naturalHeight, (y1 + 2) * step) - by }
}

function tint(source, color) {
  const [c, x] = canvas2d(source.width, source.height)
  x.drawImage(source, 0, 0)
  x.globalCompositeOperation = 'source-in'
  x.fillStyle = color
  x.fillRect(0, 0, c.width, c.height)
  return c
}

export class Stage {
  constructor(canvas, images) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    if (!this.ctx) throw new Error('Canvas 2D unavailable')
    this.natW = images[0].naturalWidth
    this.natH = images[0].naturalHeight
    this.camera = 1
    this.clip = null
    this.box = { width: 0, height: 0 }
    // The poster's frame/gutter colour, drawn as a box-sized rectangle under the layers (tweened alpha).
    this.frame = { color: '#000', alpha: 0 }
    // Per image: cropped art + its offset in the full canvas, and lazily cached tints.
    this.sprites = new Map(
      images.map((img) => {
        const b = opaqueBounds(img)
        const [art, ax] = canvas2d(b.w, b.h)
        ax.drawImage(img, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h)
        return [img, { ...b, art, tints: new Map() }]
      }),
    )
    const maxW = Math.max(...[...this.sprites.values()].map((s) => s.w))
    const maxH = Math.max(...[...this.sprites.values()].map((s) => s.h))
    ;[this.scratch, this.sctx] = canvas2d(maxW, maxH)
  }

  tintOf(sprite, color) {
    if (!sprite.tints.has(color)) sprite.tints.set(color, tint(sprite.art, color))
    return sprite.tints.get(color)
  }

  // Size the backing store to the canvas's CSS size × DPR, and fit the art to the poster box (cover).
  // When the box's aspect differs from the art's (portrait / ultrawide), clip the overflowing axis to the box
  // so the last frame matches the cropped poster.
  fit(box) {
    this.scrollCache = null
    const dpr = window.devicePixelRatio || 1
    const { canvas } = this
    canvas.width = Math.round(canvas.clientWidth * dpr)
    canvas.height = Math.round(canvas.clientHeight * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    // Downscaling quality closer to the browser's own <img> scaling (the static poster).
    this.ctx.imageSmoothingQuality = 'high'
    this.box = { width: box.width, height: box.height }
    const sx = box.width / this.natW
    const sy = box.height / this.natH
    this.camera = Math.max(sx, sy)
    this.clip = Math.abs(sx - sy) / this.camera > 0.005 ? { w: box.width, h: box.height, axis: sx > sy ? 'y' : 'x' } : null
  }

  // Top-to-bottom wipe of the cropped art: rows below the edge (mask × image height) cleared, with a soft
  // edge. One gradient fill from the image top to the edge (solid, then fading over `softness` rows):
  // `destination-in` clears everything outside the filled shape, so this must be a single fill.
  wiped(s, mask, softness) {
    const { sctx, scratch, natH } = this
    const full = Math.round(natH * mask) // edge in full-image rows
    const edge = full - s.y // edge in sprite rows
    sctx.clearRect(0, 0, scratch.width, scratch.height)
    if (edge <= 0) return null
    const rows = Math.min(edge, s.h)
    sctx.drawImage(s.art, 0, 0, s.w, rows, 0, 0, s.w, rows)
    const soft = Math.min(Math.round(softness), full, natH / 2)
    if (soft > 0) {
      const g = sctx.createLinearGradient(0, -s.y, 0, edge)
      g.addColorStop(0, 'rgba(255,255,255,1)')
      g.addColorStop(Math.max(full - soft, 0) / full, 'rgba(255,255,255,1)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      sctx.save()
      sctx.globalCompositeOperation = 'destination-in'
      sctx.fillStyle = g
      sctx.fillRect(0, 0, s.w, rows)
      sctx.restore()
    }
    return scratch
  }

  // At rest the art and logo can be composited independently without touching
  // the intro layer state. Cache just the poster rectangle at backing-store
  // resolution; applying opacity to each whole group avoids translucent seams
  // and keeps the wordmark/backing/VI looking like a single logo.
  drawScroll(layers, table, posterAlpha, logoAlpha) {
    if (posterAlpha === 1 && logoAlpha === 1) {
      this.draw(layers)
      return
    }
    const { canvas, ctx } = this
    if (!this.scrollCache) {
      const dpr = window.devicePixelRatio || 1
      const x = Math.max(0, Math.floor((canvas.clientWidth - this.box.width) * dpr / 2) - 2)
      const y = Math.max(0, Math.floor((canvas.clientHeight - this.box.height) * dpr / 2) - 2)
      const right = Math.min(canvas.width, Math.ceil((canvas.clientWidth + this.box.width) * dpr / 2) + 2)
      const bottom = Math.min(canvas.height, Math.ceil((canvas.clientHeight + this.box.height) * dpr / 2) + 2)
      const w = Math.max(1, right - x)
      const h = Math.max(1, bottom - y)
      const capture = () => {
        const [copy, cx] = canvas2d(w, h)
        cx.drawImage(canvas, x, y, w, h, 0, 0, w, h)
        return copy
      }
      this.draw(layers.filter((_, i) => !table[i].role))
      const poster = capture()
      const frameAlpha = this.frame.alpha
      this.frame.alpha = 0
      try {
        this.draw(layers.filter((_, i) => table[i].role))
        this.scrollCache = { x, y, poster, logo: capture() }
      } finally {
        this.frame.alpha = frameAlpha
      }
    }
    const { x, y, poster, logo } = this.scrollCache
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (posterAlpha > 0) {
      ctx.globalAlpha = posterAlpha
      ctx.drawImage(poster, x, y)
    }
    if (logoAlpha > 0) {
      ctx.globalAlpha = logoAlpha
      ctx.drawImage(logo, x, y)
    }
    ctx.restore()
  }

  draw(layers) {
    const { ctx, canvas, natW, natH, camera, clip } = this
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const cx = w / 2
    const cy = h / 2
    const x0 = Math.round(-natW / 2)
    const y0 = Math.round(-natH / 2)
    ctx.clearRect(0, 0, w, h)
    ctx.save()
    if (clip) {
      ctx.beginPath()
      if (clip.axis === 'x') ctx.rect(cx - clip.w / 2, 0, clip.w, h)
      else ctx.rect(0, cy - clip.h / 2, w, clip.h)
      ctx.clip()
    }
    if (this.frame.alpha > 0) {
      ctx.save()
      ctx.globalAlpha = this.frame.alpha
      ctx.fillStyle = this.frame.color
      ctx.fillRect(cx - this.box.width / 2, cy - this.box.height / 2, this.box.width, this.box.height)
      ctx.restore()
    }
    ctx.translate(cx, cy)
    ctx.scale(camera, camera)
    for (const l of layers) {
      if (l.alpha <= 0) continue
      const s = this.sprites.get(l.img)
      const k = PERSPECTIVE / (PERSPECTIVE + Math.max(l.z, -(PERSPECTIVE - 1)))
      const px = x0 + s.x
      const py = y0 + s.y
      ctx.save()
      ctx.globalAlpha = l.alpha
      if (k !== 1) ctx.scale(k, k)
      if (l.shadowOpacity > 0) {
        ctx.save()
        ctx.globalAlpha = l.shadowOpacity
        ctx.filter = l.shadowBlur > 0 ? `blur(${l.shadowBlur}px)` : 'none'
        ctx.drawImage(this.tintOf(s, l.shadowColor), px, py)
        ctx.restore()
      }
      const m = Math.max(0, Math.min(1, l.mask))
      if (m <= 0) {
        ctx.restore()
        continue
      }
      if (m >= 1) ctx.drawImage(s.art, px, py)
      else {
        const part = this.wiped(s, m, l.maskSoftness)
        if (part) ctx.drawImage(part, 0, 0, s.w, s.h, px, py, s.w, s.h)
      }
      if (l.reveal > 0) {
        ctx.save()
        ctx.globalAlpha = l.reveal
        ctx.drawImage(this.tintOf(s, PAGE_BG), px, py)
        ctx.restore()
      }
      ctx.restore()
    }
    ctx.restore()
  }
}
