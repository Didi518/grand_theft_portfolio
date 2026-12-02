// Read a video's real length, frame count and frame rate from its MP4/MOV container (no ffmpeg needed).
// Usage: node tools/video-info.mjs <file.mp4|.mov> [more files...]
// Prints, per video track: size, timescale, duration, frame count, average fps, and whether frame durations vary.
import fs from 'node:fs'

const CONTAINERS = new Set(['moov', 'trak', 'mdia', 'minf', 'stbl', 'edts'])

function* boxes(buf, start, end) {
  let p = start
  while (p + 8 <= end) {
    let size = buf.readUInt32BE(p)
    const type = buf.toString('latin1', p + 4, p + 8)
    let header = 8
    if (size === 1) {
      size = Number(buf.readBigUInt64BE(p + 8))
      header = 16
    } else if (size === 0) size = end - p
    if (size < header) return
    yield { type, start: p, body: p + header, end: p + size }
    p += size
  }
}

function find(buf, start, end, path) {
  const [head, ...rest] = path
  for (const b of boxes(buf, start, end)) {
    if (b.type !== head) continue
    if (!rest.length) return b
    const hit = find(buf, b.body, b.end, rest)
    if (hit) return hit
  }
  return null
}

function readMoov(file) {
  // moov can sit at the end of large files: scan top-level boxes without loading the whole file.
  const fd = fs.openSync(file, 'r')
  const size = fs.fstatSync(fd).size
  const head = Buffer.alloc(16)
  let p = 0
  while (p < size) {
    fs.readSync(fd, head, 0, 16, p)
    let len = head.readUInt32BE(0)
    const type = head.toString('latin1', 4, 8)
    if (len === 1) len = Number(head.readBigUInt64BE(8))
    else if (len === 0) len = size - p
    if (type === 'moov') {
      const buf = Buffer.alloc(len)
      fs.readSync(fd, buf, 0, len, p)
      fs.closeSync(fd)
      return buf
    }
    p += len
  }
  fs.closeSync(fd)
  throw new Error('no moov box')
}

for (const file of process.argv.slice(2)) {
  const moov = readMoov(file)
  for (const trak of boxes(moov, 8, moov.length)) {
    if (trak.type !== 'trak') continue
    const hdlr = find(moov, trak.body, trak.end, ['mdia', 'hdlr'])
    if (!hdlr || moov.toString('latin1', hdlr.body + 8, hdlr.body + 12) !== 'vide') continue
    const mdhd = find(moov, trak.body, trak.end, ['mdia', 'mdhd'])
    const v = moov.readUInt8(mdhd.body)
    const timescale = moov.readUInt32BE(mdhd.body + (v === 1 ? 20 : 12))
    const duration = v === 1 ? Number(moov.readBigUInt64BE(mdhd.body + 24)) : moov.readUInt32BE(mdhd.body + 16)
    const stts = find(moov, trak.body, trak.end, ['mdia', 'minf', 'stbl', 'stts'])
    const n = moov.readUInt32BE(stts.body + 4)
    let frames = 0
    const deltas = new Set()
    for (let i = 0; i < n; i++) {
      const count = moov.readUInt32BE(stts.body + 8 + i * 8)
      const delta = moov.readUInt32BE(stts.body + 12 + i * 8)
      frames += count
      deltas.add(delta)
    }
    const tkhd = find(moov, trak.body, trak.end, ['tkhd'])
    const tv = moov.readUInt8(tkhd.body)
    const wOff = tkhd.body + (tv === 1 ? 88 : 76)
    const w = moov.readUInt32BE(wOff) / 65536
    const h = moov.readUInt32BE(wOff + 4) / 65536
    const seconds = duration / timescale
    console.log(
      `${file}: ${w}x${h}, ${seconds.toFixed(3)}s, ${frames} frames, ${(frames / seconds).toFixed(2)} fps avg, ` +
        `frame durations ${deltas.size === 1 ? 'constant' : `variable (${deltas.size} distinct)`} (timescale ${timescale})`,
    )
  }
}
