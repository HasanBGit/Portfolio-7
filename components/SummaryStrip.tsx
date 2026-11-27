'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { headline, stopById, goToStop, type Figure } from '@/lib/journey'
import CountUp from './CountUp'

// Press a number to see where it comes from. Nothing opens on hover. The card closes with Escape or a press outside it. The figures live in content/journey.json.
function FigureCard({ f }: { f: Figure }) {
  const [open, setOpen] = useState(false)
  const id = useId()

  const box = useRef<HTMLDivElement>(null)
  // Escape or a press outside closes the card.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onDown = (e: PointerEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  return (
    <div
      ref={box}
      className="relative"
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex h-24 w-full flex-col items-start justify-center gap-1.5 border-b border-line text-left"
      >
        <span className="font-display text-3xl font-semibold leading-none tracking-tight tabular-nums">
          <CountUp value={f.value} />
        </span>
        <span className="text-sm leading-snug text-mute">{f.label}</span>
      </button>
      {open && (
        <div
          id={id}
          role="group"
          aria-label={`Where ${f.value} ${f.label} comes from`}
          className="toast-in absolute left-0 top-full z-30 mt-1 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-line bg-panel p-4 shadow-[0_10px_40px_rgba(20,24,31,0.14)] max-sm:fixed max-sm:inset-x-4 max-sm:bottom-4 max-sm:top-auto max-sm:mt-0 max-sm:w-auto"
        >
          <p className="text-sm">{f.note}</p>
          <ul className="mt-3 grid gap-0.5">
            {f.stops.map((sid) => {
              const s = stopById(sid)
              if (!s) return null
              return (
                <li key={sid}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      goToStop(sid)
                    }}
                    className="inline-flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-2 text-left text-sm transition-colors"
                  >
                    <span>{s.title}</span>
                    <span className="shrink-0 text-xs text-mute tabular-nums">{s.when.split(',')[0]}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-line text-sm font-medium sm:hidden"
          >
            Close
          </button>
        </div>
      )}
    </div>
  )
}

const GROUP_DOT: Record<string, string> = {
  Research: 'var(--t-research)',
  Products: 'var(--t-projects)',
  Leadership: 'var(--t-experience)',
  Academics: 'var(--t-education)',
}

export default function SummaryStrip() {
  return (
    <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {headline.map((g) => (
        <section key={g.group} aria-label={g.group}>
          <h2 className="flex items-center gap-2 font-display text-base font-semibold">
            <i aria-hidden className="h-2 w-2 rounded-full" style={{ background: GROUP_DOT[g.group] }} />
            {g.group}
          </h2>
          <p className="mb-1 mt-0.5 text-xs text-mute">{g.about}</p>
          <div>
            {g.items.map((f) => (
              <FigureCard key={f.label} f={f} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
