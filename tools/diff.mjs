// Compare two measure.mjs outputs (e.g. live vs localhost) element by element, size by size.
// Usage: node tools/diff.mjs <live.json> <local.json> [--names a,b,c] [--rel "a,b:parent"] [--props font-size,gap] [--tol 1]
//   --names  element names to compare (default: every name present in both)
//   --rel    compare these elements' y relative to <parent>'s y (e.g. when one page has a strip pushing the nav down)
//   --props  computed styles to compare as numbers (px values) besides the box
//   --tol    px tolerance (default 1); a value also passes if within 1% of the live value
// Exit code 1 when anything is out of tolerance.
import fs from 'node:fs'

const args = process.argv.slice(2)
const opt = (n, d) => (args.indexOf(`--${n}`) === -1 ? d : args[args.indexOf(`--${n}`) + 1])
const [livePath, localPath] = args
if (!livePath || !localPath) {
  console.error('usage: node tools/diff.mjs <live.json> <local.json> [--names a,b] [--rel "a,b:parent"] [--props p,q] [--tol 1]')
  process.exit(2)
}
const live = JSON.parse(fs.readFileSync(livePath, 'utf8')).results
const local = JSON.parse(fs.readFileSync(localPath, 'utf8')).results
const tol = Number(opt('tol', 1))
const props = opt('props', '').split(',').filter(Boolean)
const rel = {}
for (const group of opt('rel', '').split(';').filter(Boolean)) {
  const [kids, parent] = group.split(':')
  for (const k of kids.split(',')) rel[k] = parent
}

let failures = 0
for (const L of live) {
  const M = local.find((r) => r.width === L.width && r.height === L.height && (r.scrollY ?? 0) === (L.scrollY ?? 0))
  if (!M) continue
  const names = opt('names', null)?.split(',') ?? Object.keys(L.elements).filter((n) => n in M.elements)
  const rows = []
  for (const n of names) {
    const a = L.elements[n]
    const b = M.elements[n]
    if (!a || !b) {
      rows.push(`  ${n.padEnd(10)} missing on ${!a ? 'live' : 'local'}`)
      continue
    }
    const visA = a.box.w > 0 && a.box.h > 0
    const visB = b.box.w > 0 && b.box.h > 0
    if (!visA && !visB) continue
    const diffs = []
    const check = (key, va, vb) => {
      const d = vb - va
      if (Math.abs(d) > tol && Math.abs(d) > Math.abs(va) * 0.01) diffs.push(`${key} ${va.toFixed(1)}→${vb.toFixed(1)} (${d > 0 ? '+' : ''}${d.toFixed(1)})`)
    }
    const yA = rel[n] && L.elements[rel[n]] ? a.box.y - L.elements[rel[n]].box.y : a.box.y
    const yB = rel[n] && M.elements[rel[n]] ? b.box.y - M.elements[rel[n]].box.y : b.box.y
    check('x', a.box.x, b.box.x)
    check(rel[n] ? 'y*' : 'y', yA, yB)
    check('w', a.box.w, b.box.w)
    check('h', a.box.h, b.box.h)
    for (const p of props) {
      const va = parseFloat(a.styles[p])
      const vb = parseFloat(b.styles[p])
      if (!Number.isNaN(va) && !Number.isNaN(vb)) check(p, va, vb)
    }
    failures += diffs.length
    rows.push(`  ${diffs.length ? '✗' : '✓'} ${n.padEnd(10)} ${diffs.join('  ')}`)
  }
  console.log(`== ${L.width}x${L.height} @ y=${L.scrollY ?? 0}`)
  console.log(rows.join('\n'))
}
console.log(failures ? `\n${failures} value(s) out of tolerance` : '\nall within tolerance')
process.exit(failures ? 1 : 0)
