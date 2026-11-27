'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSky, type Sky } from '@/lib/stars'

const SEEN = 'hb-toast-seen'

/** A strip of the sky: other visitors as dots (bigger and bluer with more visits), you as a ringed star. */
function MiniSky({ sky }: { sky: Sky }) {
  const dots = useMemo(() => {
    const h = (n: number, k: number) => {
      const x = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453
      return x - Math.floor(x)
    }
    return sky.stars.slice(0, 90).map((s) => {
      const b = Math.min(1, (s.visits - 1) / 8)
      return { x: 6 + h(s.n, 1) * 228, y: 6 + h(s.n, 2) * 44, r: 1 + b * 1.6, a: 0.35 + b * 0.55 }
    })
  }, [sky])
  const me = { x: 6 + 0.5 * 228, y: 28 }
  const b = Math.min(1, (sky.you.visits - 1) / 8)
  return (
    <svg viewBox="0 0 240 56" className="h-14 w-full" role="img" aria-label="A strip of the visitor sky with your star ringed">
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="var(--t-experience)" opacity={d.a} />
      ))}
      <circle cx={me.x} cy={me.y} r={9 + b * 3} fill="none" stroke="var(--t-experience)" strokeWidth="1.2" opacity="0.5" className="star-glow" />
      <circle cx={me.x} cy={me.y} r={3.5 + b * 2.5} fill="var(--t-experience)" />
    </svg>
  )
}

/** Five segments that fill as the same person returns. */
function Brightness({ visits }: { visits: number }) {
  return (
    <div className="flex flex-1 items-center gap-1.5" aria-hidden>
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i < visits ? 'var(--t-experience)' : 'var(--line)' }} />
      ))}
    </div>
  )
}

// A small card in the corner. It opens on the first visit of a session, folds into a pill, and opens again on tap.
export default function VisitorToast() {
  const sky = useSky()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!sky) return
    let seen = false
    try {
      seen = sessionStorage.getItem(SEEN) === '1'
      sessionStorage.setItem(SEEN, '1')
    } catch {}
    if (seen) return
    // On a phone the card would cover the page, so only the small pill shows there.
    if (!matchMedia('(min-width: 768px)').matches) return
    setOpen(true)
    const t = setTimeout(() => setOpen(false), 6000)
    return () => clearTimeout(t)
  }, [sky])

  if (!sky) return null
  const v = sky.you.visits

  return (
    <div
      className="fixed bottom-4 z-40 max-w-[calc(100vw-2rem)] md:bottom-36"
      style={{ right: 'max(1rem, env(safe-area-inset-right))' }}
    >
      {open ? (
        <div className="toast-in w-[19rem] rounded-2xl border border-line bg-panel p-4 shadow-[0_10px_40px_rgba(20,24,31,0.14)]" role="status">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-4xl font-semibold leading-none tracking-tight tabular-nums">{sky.total}</p>
              <p className="mt-1.5 text-sm text-mute">unique visitors</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close visitor counter"
              className="-mr-2 -mt-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-lg text-mute transition-colors"
            >
              <span aria-hidden>×</span>
            </button>
          </div>
          <div className="mt-2 rounded-xl bg-ground px-2 py-1">
            <MiniSky sky={sky} />
          </div>
          <p className="mt-3 text-sm font-medium">You are star #{sky.you.n}</p>
          <div className="mt-2 flex items-center gap-3">
            <Brightness visits={v} />
            <span className="shrink-0 text-xs text-mute tabular-nums">visit {v}</span>
          </div>
          <p className="mt-2 text-xs text-mute">
            A star gets brighter with each return visit.
          </p>
          {sky.sample && <p className="mt-2 text-xs text-mute/80">Sample data until the counter is live.</p>}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`${sky.total} unique visitors. You are star ${sky.you.n}. Open details`}
          className="toast-in inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-panel px-4 text-sm font-medium shadow-[0_4px_16px_rgba(20,24,31,0.1)] transition-colors"
        >
          <i aria-hidden className="star-glow h-2 w-2 rounded-full bg-[var(--t-experience)]" />
          <span className="tabular-nums">{sky.total}</span> visitors
        </button>
      )}
    </div>
  )
}
