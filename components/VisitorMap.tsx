'use client'

import { useMemo } from 'react'
import world from '@/content/world-dots.json'
import { useSkyStatus } from '@/lib/stars'
import Section from './Section'

const { w, h, dots } = world as { w: number; h: number; dots: Record<string, number[]> }

const flag = (cc: string) =>
  String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)))

// One path per country: each dot is a zero-length round-capped stroke, which keeps the DOM small.
const pathOf = (flat: number[]) => {
  let d = ''
  for (let i = 0; i < flat.length; i += 2) d += `M${flat[i]} ${flat[i + 1]}h0`
  return d
}

// The dot nearest the country's average position, so the ring never lands in the sea.
const anchorOf = (flat: number[]) => {
  let mx = 0
  let my = 0
  for (let i = 0; i < flat.length; i += 2) {
    mx += flat[i]
    my += flat[i + 1]
  }
  mx /= flat.length / 2
  my /= flat.length / 2
  let best = [flat[0], flat[1]]
  let bd = Infinity
  for (let i = 0; i < flat.length; i += 2) {
    const d = (flat[i] - mx) ** 2 + (flat[i + 1] - my) ** 2
    if (d < bd) {
      bd = d
      best = [flat[i], flat[i + 1]]
    }
  }
  return best
}

export default function VisitorMap() {
  const { sky, loading, failed } = useSkyStatus()
  const paths = useMemo(() => Object.entries(dots).map(([cc, flat]) => [cc, pathOf(flat)] as const), [])

  const names = useMemo(() => {
    try {
      return new Intl.DisplayNames(['en'], { type: 'region' })
    } catch {
      return null
    }
  }, [])
  const nameOf = (cc: string) => {
    try {
      return names?.of(cc) ?? cc
    } catch {
      return cc
    }
  }

  const counts = sky?.countries ?? {}
  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  const max = ranked[0]?.[1] ?? 1
  const opacityOf = (c: number) => 0.35 + 0.65 * (Math.log(1 + c) / Math.log(1 + max))
  const you = sky?.you.country
  const youDots = you ? dots[you] : undefined
  const anchor = youDots ? anchorOf(youDots) : null

  const label = sky
    ? ranked.length
      ? `Dotted world map. Visitors from ${ranked.length} countries. Top: ${ranked
          .slice(0, 5)
          .map(([cc, c]) => `${nameOf(cc)} ${c}`)
          .join(', ')}.`
      : 'Dotted world map. No visitor countries recorded yet.'
    : 'Dotted world map, visitor countries not loaded.'

  const tiles = sky
    ? [
        { value: String(sky.total), label: 'visitors so far' },
        { value: ranked.length ? String(ranked.length) : '–', label: ranked.length === 1 ? 'country' : 'countries' },
        { value: `#${sky.you.n}`, label: 'you are visitor', sub: you ? `from ${nameOf(you)}` : undefined },
      ]
    : null

  return (
    <Section
      id="visitors"
      pill="Visitors"
      title="Where visitors come from"
      lead="Each lit country has had at least one visitor. Brighter means more. Only a country code is stored, never an IP address or a city."
      wide
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2 sm:gap-3" aria-busy={loading}>
          {tiles
            ? tiles.map((t) => (
                <div key={t.label} className="min-h-[5.75rem] min-w-0 rounded-xl border border-line px-3 py-3 sm:px-4">
                  <p className="text-3xl font-bold tabular-nums">{t.value}</p>
                  <p className="text-sm text-mute">{t.label}</p>
                  {t.sub && <p className="truncate text-xs text-mute">{t.sub}</p>}
                </div>
              ))
            : [0, 1, 2].map((i) => (
                <div
                  key={i}
                  aria-hidden
                  className={`min-h-[5.75rem] rounded-xl border border-line px-3 py-3 sm:px-4 ${loading ? 'motion-safe:animate-pulse' : ''}`}
                >
                  <div className="h-8 w-12 rounded bg-line/60" />
                  <div className="mt-2 h-4 w-full max-w-[6rem] rounded bg-line/60" />
                </div>
              ))}
        </div>

        <div className="rounded-xl border border-line bg-white p-3 sm:p-5">
          <svg
            role="img"
            aria-label={label}
            viewBox={`-1 -1 ${w + 1} ${h + 1}`}
            className="block h-auto w-full max-w-full"
            style={{ aspectRatio: `${w + 1} / ${h + 1}` }}
          >
            <g strokeLinecap="round" strokeWidth={0.72}>
              {paths.map(([cc, d]) => {
                const c = counts[cc]
                return (
                  <path
                    key={cc}
                    d={d}
                    fill="none"
                    stroke={c ? 'var(--accent)' : '#e4e4e7'}
                    strokeOpacity={c ? opacityOf(c) : 1}
                    className="motion-safe:transition-[stroke,stroke-opacity] motion-safe:duration-200"
                  />
                )
              })}
            </g>
            {anchor && (
              <circle cx={anchor[0]} cy={anchor[1]} r={2.4} fill="none" stroke="var(--ink)" strokeWidth={0.4} />
            )}
          </svg>
        </div>

        {failed && <p className="text-center text-sm text-mute">Could not load visitors right now.</p>}

        {sky && ranked.length === 0 && (
          <p className="text-center text-sm text-mute">
            Countries are recorded from now on. Older visits did not store one.
          </p>
        )}

        {sky && ranked.length > 0 && (
          <div>
            <h3 className="mb-3 text-sm font-medium">Top countries</h3>
            <ol className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {ranked.slice(0, 5).map(([cc, c]) => (
                <li key={cc} className="min-w-0">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate">
                      <span aria-hidden className="mr-2">
                        {flag(cc)}
                      </span>
                      {nameOf(cc)}
                    </span>
                    <span className="tabular-nums text-mute">{c}</span>
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-line/60" aria-hidden>
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${Math.max(3, (c / (sky.total || 1)) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        {sky?.sample && <p className="text-center text-xs text-mute">Sample data</p>}
      </div>
    </Section>
  )
}
