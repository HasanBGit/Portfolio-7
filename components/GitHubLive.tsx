'use client'
import { useEffect, useState } from 'react'

type Day = { date: string; count: number; level: number; weekday: number }
export type GitHubSnapshot = { total: number; weeks: Day[][] }

const USER = 'HasanBGit'
const CAL_URL = `https://github-contributions-api.jogruber.de/v4/${USER}?y=last`

const COLORS = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39']
const CELL = 10
const GAP = 3
const PITCH = CELL + GAP
const LEFT = 30
const TOP = 16
const MOBILE_WEEKS = 26
const STROKE = 'rgba(27,31,35,0.06)'
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const nf = new Intl.NumberFormat('en-US')

// Dates are ISO strings; parse by hand so the timezone never shifts the day.
const parts = (d: string) => d.split('-').map(Number) as [number, number, number]
const longDate = (d: string) => {
  const [y, m, day] = parts(d)
  return `${day} ${LONG[m - 1]} ${y}`
}

/** Group days into Sunday-first weeks. The first week is partial (days keep their weekday row). */
function toWeeks(list: { date: string; count: number; level: number }[]): Day[][] {
  const weeks: Day[][] = []
  for (const c of [...list].sort((a, b) => a.date.localeCompare(b.date))) {
    const [y, m, d] = parts(c.date)
    const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
    if (weekday === 0 || weeks.length === 0) weeks.push([])
    weeks[weeks.length - 1].push({ ...c, weekday })
  }
  return weeks
}

async function loadCalendar(): Promise<{ total: number; weeks: Day[][] }> {
  const res = await fetch(CAL_URL)
  if (!res.ok) throw new Error(`calendar ${res.status}`)
  const j = await res.json()
  const weeks = toWeeks(j.contributions)
  if (!weeks.length) throw new Error('empty calendar')
  return { total: j.total.lastYear, weeks }
}

function Graph({ weeks, className }: { weeks: Day[][]; className: string }) {
  // Month labels: at the first column whose week starts a new month; drop the first one if it would crowd the next.
  const labels: { col: number; text: string }[] = []
  let last = -1
  weeks.forEach((w, i) => {
    const m = parts(w[0].date)[1] - 1
    if (m !== last) {
      labels.push({ col: i, text: MONTHS[m] })
      last = m
    }
  })
  if (labels.length > 1 && labels[1].col - labels[0].col < 3) labels.shift()
  const width = LEFT + weeks.length * PITCH - GAP
  const height = TOP + 7 * PITCH - GAP
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height="auto"
      style={{ height: 'auto' }}
      className={`block ${className}`}
      aria-hidden
    >
      <g fontSize="10" fill="currentColor" className="text-mute">
        {labels.map((l) => (
          <text key={l.col} x={LEFT + l.col * PITCH} y={9}>
            {l.text}
          </text>
        ))}
        {[1, 3, 5].map((r) => (
          <text key={r} x={0} y={TOP + r * PITCH + CELL - 1}>
            {['Mon', 'Wed', 'Fri'][(r - 1) / 2]}
          </text>
        ))}
      </g>
      {weeks.flatMap((w, c) =>
        w.map((d) => (
          <rect
            key={d.date}
            x={LEFT + c * PITCH}
            y={TOP + d.weekday * PITCH}
            width={CELL}
            height={CELL}
            rx={2}
            ry={2}
            fill={COLORS[d.level] ?? COLORS[0]}
            stroke={STROKE}
            strokeWidth={1}
            shapeRendering="geometricPrecision"
          >
            <title>{`${d.count === 0 ? 'No contributions' : `${d.count} ${d.count === 1 ? 'contribution' : 'contributions'}`} on ${longDate(d.date)}`}</title>
          </rect>
        )),
      )}
    </svg>
  )
}

export default function GitHubLive({ initial }: { initial: GitHubSnapshot }) {
  const [snap, setSnap] = useState(initial)
  const [status, setStatus] = useState<'loading' | 'live' | 'saved'>('loading')
  const [loadedAt, setLoadedAt] = useState('')

  useEffect(() => {
    let alive = true
    loadCalendar().then(
      (cal) => {
        if (!alive) return
        setSnap((s) => ({ ...s, total: cal.total, weeks: cal.weeks }))
        setLoadedAt(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }))
        setStatus('live')
      },
      () => alive && setStatus('saved'),
    )
    return () => {
      alive = false
    }
  }, [])

  const { weeks, total } = snap
  const days = weeks.flat()

  // Busiest month and current streak for the aria summary.
  const byMonth = new Map<string, number>()
  days.forEach((d) => {
    const [y, m] = parts(d.date)
    byMonth.set(`${y}-${m}`, (byMonth.get(`${y}-${m}`) ?? 0) + d.count)
  })
  const [bestKey, bestCount] = [...byMonth.entries()].sort((a, b) => b[1] - a[1])[0]
  const bestMonth = LONG[Number(bestKey.split('-')[1]) - 1]
  let i = days.length - 1
  if (days[i].count === 0) i-- // today may simply not have happened yet
  let streak = 0
  while (i >= 0 && days[i].count > 0) {
    streak++
    i--
  }

  const summary = `${nf.format(total)} contributions in the last year. Busiest month ${bestMonth} with ${nf.format(bestCount)}. Current streak ${streak} ${streak === 1 ? 'day' : 'days'}.`

  return (
    <>
      <div className="rounded-xl border border-line bg-panel p-4 sm:p-5">
        <h3 className="text-base font-normal text-ink">{nf.format(total)} contributions in the last year</h3>
        <div role="img" aria-label={summary} className="mt-4">
          <Graph weeks={weeks} className="hidden sm:block" />
          <Graph weeks={weeks.slice(-MOBILE_WEEKS)} className="sm:hidden" />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-mute">
          <a
            href="https://docs.github.com/articles/why-are-my-contributions-not-showing-up-on-my-profile"
            className="hover:text-ink hover:underline"
          >
            Learn how GitHub counts contributions
          </a>
          <div className="flex items-center gap-1" aria-hidden>
            <span className="mr-1">Less</span>
            {COLORS.map((c) => (
              <span key={c} className="inline-block rounded-[2px]" style={{ width: CELL, height: CELL, background: c, boxShadow: `inset 0 0 0 1px ${STROKE}` }} />
            ))}
            <span className="ml-1">More</span>
          </div>
        </div>
      </div>
      <p className="mt-2 text-xs text-mute" aria-live="polite">
        {status === 'live' ? `Live from GitHub, loaded ${loadedAt}` : status === 'saved' ? 'Showing the last saved copy' : 'Checking GitHub…'}
      </p>

    </>
  )
}
