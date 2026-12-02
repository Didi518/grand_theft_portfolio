// The intro's 13 layers: 10 flying pieces, the wordmark's dark backing (live "logo hole"), the VI letters
// and the wordmark. VI letters + backing = `logo-vi` split by tools/split-logo-vi.mjs (exact split).
// Depths and reveal delays are the live site's (AGENTS.md Findings → Intro); each live piece is mapped to
// our piece in the same spot of the collage.
import d01 from '../assets/site/hero/desktop/shard-01.avif'
import d02 from '../assets/site/hero/desktop/shard-02.avif'
import d03 from '../assets/site/hero/desktop/shard-03.avif'
import d04 from '../assets/site/hero/desktop/shard-04.avif'
import d05 from '../assets/site/hero/desktop/shard-05.avif'
import d06 from '../assets/site/hero/desktop/shard-06.avif'
import d07 from '../assets/site/hero/desktop/shard-07.avif'
import d08 from '../assets/site/hero/desktop/shard-08.avif'
import d09 from '../assets/site/hero/desktop/shard-09.avif'
import d10 from '../assets/site/hero/desktop/shard-10.avif'
import dVi from '../assets/site/hero/desktop/logo-vi-letters.png'
import dHole from '../assets/site/hero/desktop/logo-hole.png'
import dGta from '../assets/site/hero/desktop/logo-gta.avif'
import m01 from '../assets/site/hero/mobile/shard-01.avif'
import m02 from '../assets/site/hero/mobile/shard-02.avif'
import m03 from '../assets/site/hero/mobile/shard-03.avif'
import m04 from '../assets/site/hero/mobile/shard-04.avif'
import m05 from '../assets/site/hero/mobile/shard-05.avif'
import m06 from '../assets/site/hero/mobile/shard-06.avif'
import m07 from '../assets/site/hero/mobile/shard-07.avif'
import m08 from '../assets/site/hero/mobile/shard-08.avif'
import m09 from '../assets/site/hero/mobile/shard-09.avif'
import m10 from '../assets/site/hero/mobile/shard-10.avif'
import mVi from '../assets/site/hero/mobile/logo-vi-letters.png'
import mHole from '../assets/site/hero/mobile/logo-hole.png'
import mGta from '../assets/site/hero/mobile/logo-gta.avif'

// Live time base: 140 frames over 2.6s. Timings below are written in these frames so they stay exact.
export const ENTER = 2.6
export const F = ENTER / 140

// Breakpoints the live site uses to pick a layer table (same as the hero's poster-box rules).
export const MQ = {
  portrait: '(max-aspect-ratio: 0.6)',
  square: '(min-aspect-ratio: 0.6) and (max-aspect-ratio: 1)',
  ultrawide: '(min-aspect-ratio: 2.25), (max-width: 767.98px) and (min-aspect-ratio: 2)',
}
// Square art is used for square and portrait boxes (same rule as the hero's <picture>).
export const SQUARE_ART = '(max-aspect-ratio: 1/1)'

// Draw order = row order (first = bottom). z = start depth; reveal = delay in frames before the piece's
// dark silhouette starts turning into art. Our 10th piece (small, centre, under the logo) has no live
// counterpart: it takes the next step of the live 5-frame reveal pattern and the logo layers' depth.
const WIDE = [
  { src: [d02], z: -4314, reveal: 25 },
  { src: [d01], z: -5337, reveal: 30 },
  { src: [d08], z: -6533, reveal: 35 },
  { src: [d06], z: -7760, reveal: 40 },
  { src: [d03], z: -9177, reveal: 45 },
  { src: [d07], z: -9440, reveal: 50 },
  { src: [d09], z: -19197, reveal: 55 },
  { src: [d04], z: -15243, reveal: 60 },
  { src: [d05], z: -16634, reveal: 65 },
  { src: [d10], z: -13435, reveal: 70 },
  { src: [dHole], z: -13435, role: 'hole' },
  { src: [dVi], z: -13435, role: 'vi' },
  { src: [dGta], z: -15853, role: 'gta' },
]
const SQUARE = [
  { src: [m02], z: -4314, reveal: 25 },
  { src: [m07], z: -5486, reveal: 30 },
  { src: [m05], z: -6533, reveal: 35 },
  { src: [m04], z: -7759, reveal: 40 },
  { src: [m03], z: -8923, reveal: 45 },
  { src: [m01], z: -10080, reveal: 50 },
  { src: [m09], z: -11246, reveal: 55 },
  { src: [m08], z: -12331, reveal: 60 },
  { src: [m10], z: -13335, reveal: 65 },
  { src: [m06], z: -13435, reveal: 70 },
  { src: [mHole], z: -13435, role: 'hole' },
  { src: [mVi], z: -13435, role: 'vi' },
  { src: [mGta], z: -15853, role: 'gta' },
]

// Colour of the poster's frame and gutters (flat; measured from poster.avif where no piece covers it).
export const FRAME_COLOR = '#1c012e'

export function layerTable() {
  const square = window.matchMedia(MQ.portrait).matches || window.matchMedia(MQ.square).matches
  return square ? SQUARE : WIDE
}

export function loadLayerImages(table) {
  return Promise.all(
    table.map(async (row) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = row.src[0]
      await img.decode()
      return img
    }),
  )
}
