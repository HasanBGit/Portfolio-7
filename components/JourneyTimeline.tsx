'use client'

import { useEffect, useState } from 'react'
import { mark } from '@/lib/logos'
import { stops, pivots, TRACKS, trackLabel, linkLabel, shownWhen, type Pivot, type Stop, type Track } from '@/lib/journey'

type Filter = 'all' | Track

const keys = TRACKS.map((t) => t.key as string)
const count = (f: Filter) => (f === 'all' ? stops.length : stops.filter((s) => s.track === f).length)
const thisYear = String(new Date().getFullYear())

/** The logo sits in a white circle on the line, the same circle as the main page's experience rows. */
function Logo({ s }: { s: Stop }) {
  const [bad, setBad] = useState(false)
  return (
    <span className="absolute -left-5 top-4 grid h-10 w-10 place-items-center overflow-hidden rounded-full border border-line bg-white transition-[transform,border-color] duration-200 ease-out group-hover:scale-105 group-hover:border-zinc-300">
      {s.logo && !bad ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={mark(s.logo)!} alt="" decoding="async" onError={() => setBad(true)} className="h-7 w-7 object-contain" />
      ) : (
        <span aria-hidden className="text-sm font-semibold" style={{ color: `var(--t-${s.track})` }}>
          {s.org.charAt(0)}
        </span>
      )}
    </span>
  )
}

function StopItem({ s, i, top }: { s: Stop; i: number; top: boolean }) {
  return (
    <li id={`stop-${s.id}`} className={`jt-row ${top ? 'jt-top' : ''} group relative scroll-mt-16 py-4 pl-9`} style={{ '--i': Math.min(i, 8) } as React.CSSProperties}>
      <Logo s={s} />
      <p className="flex flex-wrap items-center gap-x-2 text-xs text-mute">
        <span className="tabular-nums">{shownWhen(s.when)}</span>
        <span aria-hidden>·</span>
        <span style={{ color: `var(--t-${s.track})` }}>{trackLabel(s.track)}</span>
      </p>
      <h3 className="mt-0.5 font-semibold leading-snug">{s.title}</h3>
      <p className="text-sm text-mute">{s.org}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{s.summary}</p>
      {(!s.big.placeholder || s.link) && (
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          {!s.big.placeholder && (
            <p className="text-sm">
              <span className="font-bold tabular-nums" style={{ color: `var(--t-${s.track})` }}>
                {s.big.value}
              </span>{' '}
              <span className="text-mute">{s.big.label}</span>
            </p>
          )}
          {s.link && (
            <a
              href={s.link}
              target="_blank"
              rel="noopener noreferrer"
              className="press inline-flex min-h-8 items-center gap-1 rounded-md bg-ink px-2.5 text-xs font-medium text-white hover:bg-zinc-700"
            >
              <span aria-hidden>↗</span> {linkLabel(s.link)}
            </a>
          )}
        </div>
      )}
    </li>
  )
}

function PivotItem({ p }: { p: Pivot }) {
  return (
    <li className="jt-row relative py-3 pl-9">
      <span aria-hidden className="absolute -left-[5px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-accent" />
      <p className="inline-block rounded-full px-3 py-1 text-sm font-medium text-accent" style={{ background: 'color-mix(in srgb, var(--accent) 10%, transparent)' }}>
        {p.when}: {p.label}
      </p>
    </li>
  )
}

type Item = { date: string; s?: Stop; p?: Pivot }

export default function JourneyTimeline() {
  const [filter, setFilter] = useState<Filter>('all')
  const [first, setFirst] = useState(true) // the first render follows the header's entrance
  useEffect(() => {
    const t = window.setTimeout(() => setFirst(false), 1200)
    return () => clearTimeout(t)
  }, [])

  // Read a shared category from the hash once, after the full list has rendered on the server.
  useEffect(() => {
    const h = location.hash.slice(1)
    if (keys.includes(h)) setFilter(h as Track)
    else if (h.startsWith('stop-')) document.getElementById(h)?.scrollIntoView()
  }, [])

  const choose = (f: Filter) => {
    if (f === filter) return
    setFilter(f)
    const list = document.getElementById('jt-list')
    if (list && list.getBoundingClientRect().top < 0) list.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', f === 'all' ? location.pathname + location.search : `#${f}`)
  }

  const shown = stops.filter((s) => filter === 'all' || s.track === filter)
  const years = Array.from(new Set(shown.map((s) => s.date.slice(0, 4)))).sort().reverse()

  return (
    <div>
      <style>{`
        @keyframes jt-in { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
        @keyframes jt-view { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: none } }
        @media (prefers-reduced-motion: no-preference) {
          /* On load, the filters and the list follow the header in (the header uses data-enter). */
          .jt-chips { animation: rise 500ms cubic-bezier(0.2, 0.8, 0.2, 1) 240ms both }
          /* After a filter change, the first rows come in one after another; the rest just appear. */
          .jt-row { animation: jt-in 360ms cubic-bezier(0.2, 0.8, 0.2, 1) calc(var(--i, 8) * 35ms) both }
          .jt-first .jt-row { animation-delay: calc(320ms + var(--i, 8) * 35ms) }
          /* Rows rising from below the screen ease up as they enter. Tied to scroll position, nothing stays hidden. */
          @supports (animation-timeline: view()) {
            .jt-row:not(.jt-top) { animation: jt-view linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; }
          }
        }
      `}</style>

      <div
        role="group"
        aria-label="Filter by category"
        className="jt-chips no-scrollbar -mx-6 flex snap-x scroll-px-6 gap-2 overflow-x-auto px-6 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        {[{ key: 'all' as Filter, label: 'All' }, ...TRACKS].map((t) => {
          const on = filter === t.key
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={on}
              onClick={(e) => {
                choose(t.key as Filter)
                // On a phone the row scrolls sideways: bring the chosen chip fully into view.
                e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
              }}
              className={`press inline-flex min-h-10 shrink-0 snap-start items-center whitespace-nowrap gap-2 rounded-full border px-3.5 text-sm transition-colors duration-200 ${
                on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-zinc-300'
              }`}
            >
              {t.key !== 'all' && <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: `var(--t-${t.key})` }} />}
              {t.label}
              <span className={`tabular-nums ${on ? 'text-white/70' : 'text-mute'}`}>{count(t.key as Filter)}</span>
            </button>
          )
        })}
      </div>

      <div id="jt-list" className={`scroll-mt-4 mt-8 ${first ? 'jt-first' : ''}`} key={filter}>
        {years.map((y, yi) => {
          const inYear = shown.filter((s) => s.date.startsWith(y))
          const turns = filter === 'all' ? pivots.filter((p) => p.date.startsWith(y)) : []
          // Newest first, with each turning point placed by its own date.
          const items: Item[] = [...inYear.map((s) => ({ date: s.date, s })), ...turns.map((p) => ({ date: p.date, p }))].sort((a, b) =>
            b.date.localeCompare(a.date),
          )
          return (
            <section key={y} aria-labelledby={`y-${y}`} className="mb-4">
              <h2 id={`y-${y}`} className="sticky top-0 z-10 -mx-1 flex items-baseline gap-2 bg-white px-1 py-2 text-xl font-bold">
                {y > thisYear ? 'Next' : y}
                <span className="text-sm font-normal text-mute">
                  {inYear.length} {inYear.length === 1 ? 'stop' : 'stops'}
                </span>
              </h2>
              <ol className="ml-5 border-l border-line">
                {items.map((it, n) => {
                  const i = (yi === 0 ? 0 : 9) + n // only the first year's opening rows get a stagger step
                  return it.s ? <StopItem key={it.s.id} s={it.s} i={i} top={i < 6} /> : <PivotItem key={it.date} p={it.p!} />
                })}
              </ol>
            </section>
          )
        })}
      </div>
    </div>
  )
}
