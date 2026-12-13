// Writes public/sprite/hassan.png: every frame of sprite/hassan.mjs side by side, 32 px each.
// Pass --preview <file> to also write an 8x enlarged copy for checking the art.
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { FRAMES, ORDER, COLORS, SIZE } from '../sprite/hassan.mjs'

const frames = ORDER.flatMap((k) => FRAMES[k])

function png(w, h, rgba) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    return c >>> 0
  })
  const crc = (buf) => {
    let c = 0xffffffff
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
    return (c ^ 0xffffffff) >>> 0
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length)
    const td = Buffer.concat([Buffer.from(type), data])
    const c = Buffer.alloc(4)
    c.writeUInt32BE(crc(td))
    return Buffer.concat([len, td, c])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0)
  ihdr.writeUInt32BE(h, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  const raw = Buffer.alloc((w * 4 + 1) * h)
  for (let y = 0; y < h; y++) rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4)
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function sheet(scale, bg) {
  const gap = bg ? 4 : 0
  const w = frames.length * (SIZE * scale + gap)
  const h = SIZE * scale
  const buf = Buffer.alloc(w * h * 4)
  for (let i = 0; i < w * h; i++) bg && buf.set([...bg, 255], i * 4)
  frames.forEach((g, f) => {
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const c = g[y][x]
        if (!c) continue
        for (let dy = 0; dy < scale; dy++)
          for (let dx = 0; dx < scale; dx++) {
            const X = f * (SIZE * scale + gap) + x * scale + dx
            const Y = y * scale + dy
            buf.set([...COLORS[c], 255], (Y * w + X) * 4)
          }
      }
  })
  return png(w, h, buf)
}

writeFileSync(new URL('../public/sprite/hassan.png', import.meta.url), sheet(1))
const i = process.argv.indexOf('--preview')
if (i > 0) writeFileSync(process.argv[i + 1], sheet(8, [236, 232, 224]))
console.log(`hassan.png: ${frames.length} frames (${ORDER.map((k) => `${k} ${FRAMES[k].length}`).join(', ')})`)
