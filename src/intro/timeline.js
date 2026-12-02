// The hero intro as one GSAP timeline. Durations/eases come from the live site;
// reveal offsets are adapted for our portfolio (AGENTS.md). Time unit: F = 2.6s / 140.
import { gsap } from 'gsap'
import { ENTER, F, FRAME_COLOR, MQ } from './layers.js'
import { Layer } from './renderer.js'

// The poster at rest (= the intro's last frame): every layer landed and fully shown, frame filled.
export function restingLayers(table, images, stage) {
  stage.frame.color = FRAME_COLOR
  stage.frame.alpha = 1
  return table.map((_, i) => new Layer(images[i], i))
}

export function buildIntro({ table, images, stage, dom, onDone }) {
  const layers = table.map((row, i) => new Layer(images[i], i))
  const shards = layers.filter((_, i) => !table[i].role)
  const hole = layers[table.findIndex((r) => r.role === 'hole')]
  const vi = layers[table.findIndex((r) => r.role === 'vi')]
  const gta = layers[table.findIndex((r) => r.role === 'gta')]

  const tl = gsap.timeline({
    paused: true,
    defaults: { duration: ENTER, ease: 'power3.inOut' },
    onUpdate: () => stage.draw(layers),
    onComplete: onDone,
  })

  // Pieces fly in from in front of the camera (z → 0); they appear as half-transparent page-colour
  // silhouettes, turn into art, then reach full opacity once landed.
  table.forEach((row, i) => {
    const layer = layers[i]
    layer.alpha = row.role === 'gta' ? 1 : 0
    layer.z = row.z
    tl.to(layer, { z: 0 }, 0)
    if (!row.role) {
      tl.set(layer, { alpha: 0.5 }, 30 * F)
      layer.reveal = 1
      tl.to(layer, { reveal: 0, duration: ENTER - row.reveal * F }, row.reveal * F)
    }
  })
  // Start the logo while the pieces are still landing, at the original 90F.
  // Only the phase offsets change; keep all individual motion durations and eases.
  tl.addLabel('logo', 90 * F)
  // VI: fades in, then a pink glow swells. Wordmark: wipes in top to bottom.
  tl.to(vi, { alpha: 1, duration: 30 * F, ease: 'none' }, 90 * F)
  tl.fromTo(vi, { shadowColor: '#FFACFD', shadowOpacity: 0, shadowBlur: 18 }, { shadowOpacity: 1, shadowBlur: 108, duration: 50 * F, ease: 'none' }, 110 * F)
  gta.mask = 0
  const wipeFrames = window.matchMedia(MQ.ultrawide).matches ? 80 : 115
  tl.to(gta, { mask: 1, duration: wipeFrames * F, ease: 'power1.out' }, 90 * F)
  tl.fromTo(gta, { shadowColor: '#FFD398', shadowOpacity: 0, shadowBlur: 15 }, { shadowOpacity: 1, duration: 30 * F, ease: 'none' }, 133 * F)
  tl.to(hole, { alpha: 1, duration: 25 * F, ease: 'sine.inOut' }, 130 * F)
  tl.to([vi, gta], { shadowOpacity: 0, duration: 60 * F, ease: 'power2.in' }, 163 * F)
  tl.to(shards, { alpha: 1, duration: 60 * F, ease: 'sine.inOut' }, ENTER)
  // Ours: the poster's frame colour fills in with the landed pieces (the live poster image carries it).
  stage.frame.color = FRAME_COLOR
  stage.frame.alpha = 0
  tl.to(stage.frame, { alpha: 1, duration: 60 * F, ease: 'sine.inOut' }, ENTER)

  // Phase 1: the navbar and collage appear under the fading overlay.
  tl.fromTo(dom.stack, { scale: 1.4286 }, { scale: 1, duration: 190 * F, ease: 'power2.inOut' }, 0)
  tl.fromTo(dom.stack, { autoAlpha: 0 }, { autoAlpha: 1, duration: ENTER / 2, ease: 'power1.in' }, 0)
  if (dom.nav) tl.fromTo(dom.nav, { autoAlpha: 0 }, { autoAlpha: 1, duration: 81 * F, ease: 'power1.inOut' }, 0)

  // Phase 3: overlap the final UI with the tail of the logo reveal.
  // 142F + 81F = 223F, so the UI and logo glow finish together.
  const finalUI = 142 * F
  tl.addLabel('finalUI', finalUI)
  tl.fromTo(dom.button, { autoAlpha: 0 }, { autoAlpha: 1, duration: 42 * F, ease: 'power1.in' }, 'finalUI')
  tl.fromTo(dom.ui, { autoAlpha: 0 }, { autoAlpha: 1, duration: 81 * F, ease: 'power1.inOut' }, 'finalUI')

  // Reveal the cue last, finishing with the final UI without extending the intro.
  const cueDuration = 0.5
  tl.addLabel('cue', finalUI + 81 * F - cueDuration)
  if (dom.cue) tl.fromTo(dom.cue, { autoAlpha: 0 }, { autoAlpha: 1, duration: cueDuration, ease: 'sine.inOut' }, 'cue')

  // Portfolio playback: shorten the intro without changing its choreography.
  tl.timeScale(1.38)

  return { tl, layers }
}
