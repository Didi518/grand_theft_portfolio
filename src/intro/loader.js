import loaderLogo from '../assets/brand/loader-logo.svg'

// The first sweep must be visible even on a warm cache. Start the clock after the
// actual loader mask decodes, independently of the hero assets.
let firstPulse
const paint = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

function preparePulse() {
  if (firstPulse) return firstPulse
  firstPulse = (async () => {
    const image = new Image()
    image.src = loaderLogo
    try { await image.decode() } catch { return }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const logo = document.querySelector('.loader-logo')
    if (!logo) return
    const animations = logo.getAnimations({ subtree: true })
    const sweep = animations.find((a) => a.animationName === 'loader-shine')
    if (!sweep) return
    // Reset a partly elapsed cycle: the mask may not have been visible before decode.
    for (const a of animations) a.currentTime = 0
    await paint()
    const duration = Number(sweep.effect.getTiming().duration)
    if (!(duration > 0)) return
    // Observe the actual shine iteration, not an unrelated child animation event.
    await new Promise((resolve) => {
      const finish = () => {
        clearTimeout(timer)
        logo.removeEventListener('animationiteration', iteration)
        sweep.removeEventListener('cancel', finish)
        resolve()
      }
      const iteration = (event) => { if (event.animationName === 'loader-shine') finish() }
      const timer = setTimeout(finish, duration + 150)
      logo.addEventListener('animationiteration', iteration)
      sweep.addEventListener('cancel', finish, { once: true })
      if (Number(sweep.currentTime) >= duration) finish()
    })
  })()
  return firstPulse
}

// The saved reference fades the logo for 1s, then the overlay for 1.3s. This project
// now starts its fly-in at the overlay fade (user-requested staging), not behind an
// entirely opaque overlay during the preceding logo fade.
export async function endLoader({ onFadeout, reducedMotion = false } = {}) {
  const overlay = document.getElementById('loader')
  if (!overlay || overlay.hasAttribute('data-done')) {
    onFadeout?.()
    return
  }
  const logo = overlay.querySelector('.loader-logo')
  if (!reducedMotion) await preparePulse()
  logo.getAnimations({ subtree: true }).forEach((a) => a.pause())
  const fade = (target, frames, options) => target.animate(frames, { ...options, fill: 'forwards' }).finished
  if (reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    onFadeout?.()
    await fade(overlay, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'linear' })
  } else {
    await fade(logo, [{ opacity: 1 }, { opacity: 0 }], { duration: 1000, easing: 'cubic-bezier(0.2, 0, 0.8, 1)' })
    onFadeout?.()
    await fade(overlay, [{ opacity: 1 }, { opacity: 0 }], { duration: 1300, easing: 'cubic-bezier(0.4, 0, 0.8, 1)' })
  }
  hideLoader()
}

export function hideLoader() {
  const overlay = document.getElementById('loader')
  if (!overlay) return
  overlay.removeAttribute('data-loading')
  overlay.setAttribute('data-done', '')
}

// Wait for actual decoding, including the loader's SVG and the static recovery images. A rejected
// font is a browser fallback, not a reason to leave the page locked. Layer failures are handled by startIntro.
export async function assetsReady(images) {
  const faces = ['400 16px Outfit', '500 16px Outfit', '600 16px Outfit', '700 16px Outfit', '700 16px "Barlow Condensed"', '900 16px "Barlow Condensed"']
  // Run the shine cycle in parallel with image/font decoding, not after them.
  void preparePulse()
  const results = await Promise.allSettled([...faces.map((f) => document.fonts.load(f)), ...images.map((img) => img.decode())])
  await document.fonts.ready
  if (results.some((r) => r.status === 'rejected')) console.warn('Some initial assets could not load; browser fallbacks will be used.')
}
