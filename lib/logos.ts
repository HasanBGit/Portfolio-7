import info from '@/content/logos.json'

type Info = { ratio: number; density: number }
const logos = info as Record<string, Info>

/**
 * The square symbol of a logo, for small round avatars (made by scripts/build-logos.py).
 * Anything that is not one of our own PNG logos is returned as it is.
 */
export const mark = (src: string | null | undefined) => (src && /^\/logos\/[^/]+\.png$/.test(src) ? src.replace('/logos/', '/logos/marks/') : src ?? null)

// Corrections made by eye on the logo wall, on top of the measured sizing (1 = no change).
const BY_EYE: Record<string, number> = {
  'mawhub.png': 1.1,
  'lucidya.png': 1.1,
  'namaa.png': 1.15,
  'smartmethods.png': 0.85,
  'kaust.png': 1.3,
  'alfaisal.png': 1.25,
  'uqu.png': 0.95,
  'ai-mdpi.png': 1.15,
  'arxiv.png': 0.85,
}

/**
 * Width and height that make logos look the same size on the wall. A logo with little ink
 * (thin lines, small text) gets more room, a dense block gets less, and wide wordmarks get
 * shorter so they do not take over the row. Then BY_EYE fine-tunes what still looks off.
 */
export function evenSize(src: string, area = 3000, maxH = 60, maxW = 150) {
  const file = src.split('/').pop()!
  const { ratio: r, density: d } = logos[file] ?? { ratio: 1, density: 0.25 }
  const a = area * Math.pow(0.25 / Math.max(d, 0.08), 0.6) * (BY_EYE[file] ?? 1) ** 2
  let h = Math.sqrt(a / r)
  h = Math.min(h, maxH, maxW / r)
  return { width: Math.round(h * r), height: Math.round(h) }
}
