'use client'

import { useEffect, useRef } from 'react'
import { stops as allStops, pivots, trackLabel, linkLabel, TRACKS, type Stop, type Track } from '@/lib/journey'

function Logo({ src, name, track }: { src: string | null; name: string; track: Track }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className="h-10 w-24 shrink-0 object-contain object-left" />
  }
  return (
    <span
      aria-hidden
      className="grid h-9 w-9 place-items-center rounded-md text-sm font-semibold text-white"
      style={{ background: `var(--t-${track})` }}
    >
      {name.charAt(0)}
    </span>
  )
}

export default function JourneyList({ active, plain = false, list: stops = allStops }: { active: Set<Track>; plain?: boolean; list?: Stop[] }) {
  // Move to a stop that another part of the page asked for.
  useEffect(() => {
    if (plain) return
    const onDo = (e: Event) => {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      document.getElementById(`stop-${(e as CustomEvent<string>).detail}`)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    }
    window.addEventListener('goto-stop-do', onDo)
    return () => window.removeEventListener('goto-stop-do', onDo)
  }, [plain])

  // Choosing a category scrolls straight to its first stop. Every stop stays in place; the rest only soften.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (active.size === TRACKS.length) return
    const target = stops.find((s) => active.has(s.track))
    if (!target) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(`stop-${target.id}`)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
  }, [active])

  return (
    <div>
      <ol className="relative">
        <span aria-hidden className="absolute bottom-2 top-2 hidden w-px bg-line sm:left-[148px] sm:block" />
        {stops.map((s) => {
          const pivot = pivots.find((p) => p.after === s.id)
          const shown = active.has(s.track)
          return (
            <li key={s.id} className="contents">
              {(
                <div
                  id={plain ? undefined : `stop-${s.id}`}
                  className={`relative grid scroll-mt-24 gap-x-8 gap-y-2 pb-12 transition-opacity duration-200 sm:grid-cols-[120px_1fr_auto] ${shown ? '' : 'opacity-35'}`}
                >
                  <p className="pt-1.5 text-sm text-mute tabular-nums sm:text-right">
                    {s.when}
                    {!s.exact && <span className="block text-xs text-mute/70">day to confirm</span>}
                  </p>
                  <span
                    aria-hidden
                    className="absolute left-0 top-2 hidden h-3 w-3 rounded-full ring-4 ring-ground sm:left-[142px] sm:block"
                    style={{ background: `var(--t-${s.track})` }}
                  />
                  <div className="sm:pl-6">
                    <div className="flex items-center gap-3">
                      <Logo src={s.logo} name={s.org} track={s.track} />
                      <div>
                        <h3 className="text-lg font-semibold leading-tight">{s.title}</h3>
                        <p className="text-sm text-mute">
                          {s.org}, {trackLabel(s.track).toLowerCase()}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 max-w-[56ch] text-[15px]">{s.summary}</p>
                    {s.link && (
                      <a
                        href={s.link}
                        className="-ml-1 mt-1 inline-flex min-h-11 min-w-11 items-center px-1 text-sm font-medium underline decoration-line underline-offset-4 transition-colors"
                      >
                        {linkLabel(s.link)}
                      </a>
                    )}
                  </div>
                  <div className={`sm:pl-6 sm:text-right ${s.big.placeholder ? 'hidden sm:block' : ''}`}>
                    <p
                      className={`font-display text-3xl font-semibold leading-none tracking-tight tabular-nums sm:text-5xl ${
                        s.big.placeholder ? 'text-line' : ''
                      }`}
                    >
                      {s.big.value}
                    </p>
                    <p className="mt-1 text-sm text-mute">{s.big.label}</p>
                  </div>
                </div>
              )}
              {pivot && (
                <p className="mb-12 border-l-2 border-dashed border-line pl-4 text-sm text-mute sm:ml-[170px]">
                  {pivot.when}. {pivot.label}
                </p>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
