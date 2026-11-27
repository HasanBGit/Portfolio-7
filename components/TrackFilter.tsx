'use client'

import { TRACKS, type Track } from '@/lib/journey'

export const ALL_TRACKS = new Set<Track>(TRACKS.map((t) => t.key))

type Props = {
  active: Set<Track>
  onChange: (next: Set<Track>) => void
  className?: string
}

const chip =
  'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-ground/80 px-4 text-sm font-medium backdrop-blur transition-colors aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-ground'

export default function TrackFilter({ active, onChange, className = '' }: Props) {
  const all = active.size === ALL_TRACKS.size

  // One category at a time: a chip replaces the last choice, and pressing the chosen chip again shows everything.
  const toggle = (t: Track) => {
    const only = active.size === 1 && active.has(t)
    onChange(only ? new Set(ALL_TRACKS) : new Set([t]))
  }

  return (
    <div className={`contents sm:flex sm:flex-wrap sm:gap-2 ${className}`} role="group" aria-label="Filter by track">
      <button type="button" aria-pressed={all} onClick={() => onChange(new Set(ALL_TRACKS))} className={chip}>
        All
      </button>
      {TRACKS.map((t) => (
        <button
          key={t.key}
          type="button"
          aria-pressed={!all && active.has(t.key)}
          onClick={() => toggle(t.key)}
          className={chip}
        >
          <i aria-hidden className="h-2 w-2 rounded-full" style={{ background: `var(--t-${t.key})` }} />
          {t.label}
        </button>
      ))}
    </div>
  )
}
