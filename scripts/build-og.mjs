// Draws the link-preview images (LinkedIn, X, WhatsApp, Slack...) at 1200x630:
//   public/og.png          for the home page
//   public/og-journey.png  for /journey
// It writes a small HTML page per image and screenshots it with headless Chrome.
// Run: node scripts/build-og.mjs   (set CHROME=/path/to/chrome if it is not found)
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { tmpdir, homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve(import.meta.dirname, '..')
const journey = JSON.parse(readFileSync(join(root, 'content/journey.json'), 'utf8'))

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME
  const pw = join(homedir(), 'Library/Caches/ms-playwright')
  if (existsSync(pw)) {
    for (const d of readdirSync(pw).filter((d) => d.startsWith('chromium_headless_shell')).sort().reverse()) {
      for (const sub of readdirSync(join(pw, d))) {
        const bin = join(pw, d, sub, 'chrome-headless-shell')
        if (existsSync(bin)) return bin
      }
    }
  }
  for (const p of ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']) if (existsSync(p)) return p
  throw new Error('No Chrome found. Set CHROME=/path/to/chrome')
}

const font = pathToFileURL(join(root, 'node_modules/next/dist/client/components/react-dev-overlay/font/geist-latin.woff2')).href
const sprite = pathToFileURL(join(root, 'public/sprite/hassan.png')).href
const PX = 32 * 8 // the sprite at 8x, crisp

// The same profile icons as the hero: Lucide LinkedIn, Simple Icons for the rest.
const si = await import(pathToFileURL(join(root, 'node_modules/simple-icons/index.mjs')).href)
const brand = (path) => `<svg viewBox="0 0 24 24" fill="currentColor"><path d="${path}"/></svg>`
const linkedin = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`
const icons = [brand(si.siGithub.path), linkedin, brand(si.siGooglescholar.path), brand(si.siHuggingface.path), brand(si.siX.path)]

// Laid out like the site's hero: big greeting, one line, the profile icons, Pixel Hassan in his circle.
const page = ({ title, line, site, showIcons = true }) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Geist; src: url(${font}) format('woff2'); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; }
body { font-family: Geist, system-ui, sans-serif; color: #09090b; background: #fff; display: flex; align-items: center; justify-content: space-between; gap: 56px; padding: 0 96px; position: relative; }
h1 { font-size: 108px; line-height: 1; font-weight: 700; letter-spacing: -0.055em; white-space: nowrap; }
p { margin-top: 28px; font-size: 38px; line-height: 1.32; max-width: 640px; }
.icons { margin-top: 40px; display: flex; gap: 12px; }
.icons span { width: 68px; height: 68px; border: 2px solid #e4e4e7; border-radius: 50%; display: grid; place-items: center; color: #27272a; }
.icons svg { width: 30px; height: 30px; }
.avatar { flex: none; width: 320px; height: 320px; border-radius: 50%; border: 2px solid #e4e4e7; background: #f4f4f5; display: grid; place-items: center; overflow: hidden; }
.sprite { width: ${PX}px; height: ${PX}px; margin-top: 28px; background: url(${sprite}) 0 0 / ${PX * 11}px ${PX}px no-repeat; image-rendering: pixelated; }
.site { position: absolute; left: 96px; bottom: 44px; font-size: 24px; font-weight: 500; color: #71717a; }
</style></head><body>
<div><h1>${title}</h1><p>${line}</p>${showIcons ? `<div class="icons">${icons.map((i) => `<span>${i}</span>`).join('')}</div>` : ''}</div>
<div class="avatar"><div class="sprite"></div></div>
<div class="site">${site}</div>
</body></html>`

const years = [...new Set(journey.stops.map((s) => s.date.slice(0, 4)))].sort()

const images = [
  {
    out: 'public/og.png',
    html: page({
      title: 'Hi, I&#39;m Hassan',
      line: 'AI engineer and researcher. I build AI systems, research new approaches, and turn ideas into products.',
      site: 'hsnb.site',
    }),
  },
  {
    out: 'public/og-journey.png',
    html: page({
      title: `My path<br>since ${years[0]}`,
      line: `Hassan Barmandah: ${journey.stops.length} stops of jobs, projects, papers, awards and events, newest first.`,
      site: 'hsnb.site/journey',
      showIcons: false,
    }),
  },
]

const chrome = findChrome()
const dir = mkdtempSync(join(tmpdir(), 'og-'))
for (const img of images) {
  const file = join(dir, img.out.split('/').pop().replace('.png', '.html'))
  writeFileSync(file, img.html)
  execFileSync(chrome, [
    '--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--allow-file-access-from-files', '--window-size=1200,630', '--virtual-time-budget=3000',
    `--user-data-dir=${join(dir, 'profile')}`, `--screenshot=${join(root, img.out)}`, pathToFileURL(file).href,
  ], { stdio: 'ignore', timeout: 60000 })
  console.log('wrote', img.out)
}
