// Keep the loader visible until the first Canvas frame and fonts/images are ready. The normal
// handoff keeps the final Canvas frame; existing static art is only used for error recovery.
import { gsap } from 'gsap'
import { assetsReady, endLoader, hideLoader } from './loader.js'
import { layerTable, loadLayerImages } from './layers.js'
import { Stage } from './renderer.js'
import { buildIntro, restingLayers } from './timeline.js'

let started = false

const unlockScroll = () => {
  document.documentElement.classList.remove('is-locked')
  document.getElementById('root')?.removeAttribute('inert')
}

export async function startIntro(refs) {
  if (started) return // React StrictMode runs effects twice in dev
  started = true
  const el = Object.fromEntries(Object.entries(refs).map(([k, r]) => [k, r.current]))
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const boxOf = () => ({ width: el.poster.offsetWidth, height: el.poster.offsetHeight })
  const dom = {
    stack: el.stack,
    button: [el.button],
    ui: [el.top, el.left, el.tags, el.fanMade].filter(Boolean),
    nav: el.nav,
    cue: el.cue,
  }
  const ui = [...dom.button, ...dom.ui, dom.nav, dom.cue].filter(Boolean)
  const fallbackImages = [...el.fallback.querySelectorAll('img')]
  let table, images, stage, layers, intro
  let loaderDone = false
  let introDone = false
  let failed = false
  let pending = 0
  let revision = 0
  // The scroll transition owns the final composite only, never the intro
  // layers. Preserve both opacities when resizing/rebuilding the canvas.
  let scrollPosterAlpha = 1
  let scrollLogoAlpha = 1
  const drawResting = () => {
    if (!introDone || !loaderDone || failed || !layers || !stage) return
    stage.drawScroll(layers, table, scrollPosterAlpha, scrollLogoAlpha)
  }
  el.canvas.addEventListener('hero:scroll-opacity', (event) => {
    const { poster, logo } = event.detail || {}
    if (!Number.isFinite(poster) || !Number.isFinite(logo)) return
    const nextPoster = Math.max(0, Math.min(1, poster))
    const nextLogo = Math.max(0, Math.min(1, logo))
    if (nextPoster === scrollPosterAlpha && nextLogo === scrollLogoAlpha) return
    scrollPosterAlpha = nextPoster
    scrollLogoAlpha = nextLogo
    drawResting()
  })
  const maybeUnlock = () => {
    if (loaderDone && introDone) unlockScroll()
  }
  const finishIntro = () => {
    introDone = true
    // A breakpoint crossed mid-flight may need a different final artwork. Do not
    // fast-forward the reveal: finish it first, then settle the art before unlock.
    if (!failed && table !== layerTable()) {
      introDone = false
      void settle().finally(() => { introDone = true; maybeUnlock() })
    } else maybeUnlock()
  }
  const showStatic = async () => {
    failed = true
    intro?.kill()
    // Decode the currently selected <picture> sources, including after an orientation change.
    await Promise.allSettled(fallbackImages.map((img) => img.decode()))
    el.fallback.hidden = false
    el.canvas.hidden = true
    gsap.set(dom.stack, { clearProps: 'opacity,visibility,transform' })
    // Do not clear transform/translate on the disclaimer: CSS uses translate for its midpoint.
    gsap.set(ui, { clearProps: 'opacity,visibility' })
    finishIntro()
  }
  const settle = async () => {
    const id = ++revision
    try {
      const next = layerTable()
      if (next !== table) {
        const imgs = await loadLayerImages(next)
        if (id !== revision || failed) return
        const nextStage = new Stage(el.canvas, imgs)
        table = next
        images = imgs
        stage = nextStage
      }
      if (id !== revision || failed) return
      layers = restingLayers(table, images, stage)
      stage.fit(boxOf())
      stage.drawScroll(layers, table, scrollPosterAlpha, scrollLogoAlpha)
    } catch (error) {
      if (id === revision) {
        console.warn('Hero resize: showing static poster.', error)
        await showStatic()
      }
    }
  }
  const onResize = () => {
    if (failed) return
    // A resize (including mobile browser chrome changes) must not skip the reveal.
    cancelAnimationFrame(pending)
    pending = requestAnimationFrame(() => {
      if (failed) return
      if (intro && intro.progress() < 1) {
        stage.fit(boxOf())
        stage.draw(layers)
      } else if (introDone) void settle()
    })
  }
  const onMotionChange = () => {
    if (reduced.matches && intro && intro.progress() < 1) intro.progress(1)
  }

  const ready = assetsReady(fallbackImages)
  try {
    // Select again if the viewport crosses the art breakpoint during decoding.
    do {
      table = layerTable()
      ;[images] = await Promise.all([loadLayerImages(table), ready])
    } while (table !== layerTable())
    stage = new Stage(el.canvas, images)
    stage.fit(boxOf())

    if (reduced.matches) {
      layers = restingLayers(table, images, stage)
      stage.draw(layers)
      finishIntro()
    } else {
      gsap.set(ui, { autoAlpha: 0 })
      const built = buildIntro({ table, images, stage, dom, onDone: finishIntro })
      intro = built.tl
      layers = built.layers
      // No expensive advance/rewind on the main thread during the loader sweep.
      // The first frame is prepared behind the opaque overlay.
      intro.seek(0, true)
      stage.draw(layers)
    }
    window.addEventListener('resize', onResize)
    reduced.addEventListener('change', onMotionChange)

    const debug = new URLSearchParams(window.location.search).get('introDebug')
    if (debug !== null && intro) window.__intro = { tl: intro, stage, layers }
    // Deterministic frame comparisons can own the timeline and overlay (never in normal navigation).
    if (debug === 'seek' && intro) return

    await endLoader({
      reducedMotion: reduced.matches,
      onFadeout: () => {
        if (!intro || introDone || failed) return
        if (reduced.matches) intro.progress(1)
        else intro.play()
      },
    })
    loaderDone = true
    maybeUnlock()
  } catch (error) {
    console.warn('Hero intro unavailable: showing the static poster.', error)
    await ready.catch(() => {})
    await showStatic()
    try {
      await endLoader({ reducedMotion: true })
    } finally {
      hideLoader()
      loaderDone = true
      maybeUnlock()
    }
  }
}
