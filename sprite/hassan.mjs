// Pixel Hassan: a 32x32 arcade sprite drawn from his photo: short black hair, light beard and
// moustache, white thobe. Each frame is drawn from a few shapes, then outlined.
// Run `node scripts/build-sprite.mjs` to write public/sprite/hassan.png.

export const SIZE = 32

const C = {
  K: [27, 25, 30], // outline
  H: [30, 24, 22], // hair
  h: [72, 58, 52], // hair highlight
  S: [156, 104, 70], // skin
  s: [126, 80, 52], // skin shade
  l: [182, 128, 92], // skin light
  B: [64, 44, 34], // beard and brows
  M: [110, 52, 44], // mouth
  E: [24, 20, 22], // eye
  W: [250, 250, 250], // eye glint, teeth
  T: [255, 255, 255], // thobe
  t: [222, 219, 212], // thobe shade
  u: [196, 192, 184], // thobe deep shade
  F: [62, 46, 36], // shoes
}

const blank = () => Array.from({ length: SIZE }, () => Array(SIZE).fill(null))

function draw(o = {}) {
  const { bob = 0, lf = { x: 0, up: 0 }, rf = { x: 0, up: 0 }, la = 0, ra = 0, blink = false, wave = null, smile = false } = o
  const g = blank()
  const px = (x, y, c) => {
    if (x >= 0 && x < SIZE && y >= 0 && y < SIZE) g[y][x] = c
  }
  const row = (y, x0, x1, c) => {
    for (let x = x0; x <= x1; x++) px(x, y, c)
  }
  const b = bob

  // Feet first, so the hem covers a raised foot.
  const foot = (x0, f) => {
    const y = 29 - f.up
    row(y, x0 + f.x, x0 + f.x + 2, 'F')
    row(y + 1, x0 + f.x, x0 + f.x + 3, 'F')
  }
  foot(12, lf)
  foot(17, rf)

  // Thobe: the hem stays on row 28 while the body bobs, so the cloth stretches instead of splitting.
  row(18 + b, 13, 19, 'T')
  for (let y = 19 + b; y <= 28; y++) {
    row(y, 11, 21, 'T')
    px(20, y, 't')
    px(21, y, 'u')
  }
  row(28, 11, 21, 't')
  // Collar and placket
  px(14, 18 + b, 't')
  px(18, 18 + b, 't')
  for (let y = 19; y <= 23; y++) px(16, y + b, 't')
  px(16, 20 + b, 'u')
  px(16, 22 + b, 'u')

  // Arms. la/ra move each hand up or down a pixel as it swings.
  for (let y = 19; y <= 25; y++) px(10, y + b, y > 23 ? 't' : 'T')
  px(10, 26 + b + la, 'S')
  if (!wave) {
    for (let y = 19; y <= 25; y++) px(22, y + b, y > 23 ? 'u' : 't')
    px(22, 26 + b + ra, 's')
  } else {
    // Right arm raised out to the side, hand open above the shoulder
    for (const [x, y] of [[22, 19], [23, 19], [23, 18], [24, 18], [24, 17], [25, 17], [24, 16], [25, 16], [25, 15], [26, 15], [25, 14], [26, 14]]) px(x, y + b, x > 24 ? 't' : 'T')
    px(25 + wave, 12 + b, 'S')
    px(26 + wave, 12 + b, 'S')
    px(25 + wave, 13 + b, 'S')
    px(26 + wave, 13 + b, 's')
  }

  // Neck
  row(17 + b, 15, 17, 's')

  // Face, with a light side (left) and a shaded side (right)
  const face = { 7: [12, 20], 15: [12, 20], 16: [13, 19] }
  for (let y = 7; y <= 16; y++) {
    const [x0, x1] = face[y] ?? [11, 21]
    row(y + b, x0, x1, 'S')
    px(x1, y + b, 's')
  }
  for (let y = 9; y <= 12; y++) px(12, y + b, 'l')
  // Ears
  for (const y of [10, 11, 12]) {
    px(10, y + b, 'S')
    px(22, y + b, 's')
  }

  // Short black hair, rounded on top with a soft highlight, faded at the sides
  const hair = { 2: [13, 19], 3: [11, 21], 4: [10, 22], 5: [10, 22], 6: [10, 22] }
  for (const [y, [x0, x1]] of Object.entries(hair)) row(+y + b, x0, x1, 'H')
  row(7 + b, 10, 12, 'H')
  row(7 + b, 20, 22, 'H')
  px(16, 7 + b, 'H')
  for (const y of [8, 9]) {
    px(10, y + b, 'H')
    px(11, y + b, 'H')
    px(21, y + b, 'H')
    px(22, y + b, 'H')
  }
  row(3 + b, 13, 15, 'h')
  row(4 + b, 12, 13, 'h')
  px(17, 3 + b, 'h')

  // Brows and eyes
  row(8 + b, 13, 15, 'B')
  row(8 + b, 18, 20, 'B')
  if (blink) {
    row(11 + b, 13, 14, 'E')
    row(11 + b, 18, 19, 'E')
  } else {
    for (const x of [13, 18]) {
      row(10 + b, x, x + 1, 'E')
      row(11 + b, x, x + 1, 'E')
      px(x, 10 + b, 'W')
    }
  }
  // Nose, moustache, mouth, light beard on the chin and jaw
  px(17, 12 + b, 's')
  row(13 + b, 15, 19, 'B')
  if (smile) {
    row(14 + b, 15, 19, 'M')
    row(14 + b, 16, 18, 'W')
  } else {
    row(14 + b, 16, 18, 'M')
  }
  px(11, 13 + b, 'B')
  px(21, 13 + b, 'B')
  px(12, 14 + b, 'B')
  px(20, 14 + b, 'B')
  row(15 + b, 14, 18, 'B')
  row(16 + b, 15, 17, 'B')

  outline(g)
  return g
}

function outline(g) {
  const add = []
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      if (g[y][x]) continue
      const n = [g[y - 1]?.[x], g[y + 1]?.[x], g[y]?.[x - 1], g[y]?.[x + 1]]
      if (n.some((c) => c && c !== 'K')) add.push([x, y])
    }
  for (const [x, y] of add) g[y][x] = 'K'
}

const up = (x = 0) => ({ x, up: 1 })
const down = (x = 0) => ({ x, up: 0 })

// Frame order in the sheet. PixelHassan.tsx reads these names and counts.
export const FRAMES = {
  idle: [draw(), draw({ blink: true })],
  walk: [
    draw({ lf: down(1), rf: down(0), la: 1, ra: -1 }),
    draw({ bob: -1, lf: up(1), rf: down(0) }),
    draw({ bob: -1, lf: down(0), rf: up(0), la: -1, ra: 1 }),
    draw({ lf: down(0), rf: down(1), la: -1, ra: 1 }),
    draw({ bob: -1, lf: down(0), rf: up(1) }),
    draw({ bob: -1, lf: up(0), rf: down(0), la: 1, ra: -1 }),
  ],
  jump: [draw({ bob: -1, lf: up(0), rf: up(0), la: -2, ra: -2, smile: true })],
  wave: [draw({ wave: 0, smile: true }), draw({ wave: 1, smile: true })],
}

export const ORDER = ['idle', 'walk', 'jump', 'wave']
export const COLORS = C
