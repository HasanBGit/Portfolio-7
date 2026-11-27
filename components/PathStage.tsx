'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, useState } from 'react'
import { trackLabel, linkLabel, TRACKS, type Stop, type Track } from '@/lib/journey'
import SkipToMeeting from './SkipToMeeting'

const PathScene = dynamic(() => import('./PathScene'), { ssr: false })

const SCREENS_PER_STOP = 0.4
type Props = { list: Stop[]; active: Set<Track>; filter: React.ReactNode; onFail: () => void }

const nav =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-line bg-ground px-4 text-sm font-medium transition-colors disabled:opacity-35'

export default function PathStage({ list: stops, active, filter, onFail }: Props) {
  const N = stops.length
  const track = useRef<HTMLDivElement>(null)
  const progress = useRef(0) // where the camera is on the whole path, 0 to 1
  const [index, setIndex] = useState(0) // the current stop of the chosen category
  const [focus, setFocus] = useState(0) // the stop nearest the camera, used to mount only nearby stops
  const [running, setRunning] = useState(true)
  const [near, setNear] = useState(false) // the 3D scene loads only once the stage is close to the screen
  const first = useRef(true)
  const readRef = useRef<(() => void) | null>(null)

  // The stops of the chosen category, in order. With no category chosen it is every stop.
  const ids = useMemo(() => stops.map((_, i) => i).filter((i) => active.has(stops[i].track)), [active])
  const m = ids.length
  const idsRef = useRef(ids)
  idsRef.current = ids
  const all = active.size === TRACKS.length

  // The page scrolls natively. The scroll position walks through the chosen stops one after another,
  // and the camera flies along the whole path between them, so scrolling never stops on another category.
  useEffect(() => {
    const el = track.current
    if (!el) return
    let raf = 0
    const read = () => {
      raf = 0
      const list = idsRef.current
      const r = el.getBoundingClientRect()
      const span = r.height - window.innerHeight
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0
      const t = p * Math.max(list.length - 1, 0)
      const a = Math.min(Math.floor(t), Math.max(list.length - 2, 0))
      const f = list.length > 1 ? t - a : 0
      const pos = list.length > 1 ? list[a] + (list[a + 1] - list[a]) * f : (list[0] ?? 0)
      progress.current = N > 1 ? pos / (N - 1) : 0
      const cur = list[Math.min(Math.round(t), list.length - 1)] ?? 0
      setIndex((prev) => (prev === cur ? prev : cur))
      const near = Math.round(pos)
      setFocus((prev) => (prev === near ? prev : near))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    readRef.current = read
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  // Load the 3D scene when the stage is within a screen or two, so the first paint stays light.
  useEffect(() => {
    const el = track.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '1200px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Stop rendering while the stage is off screen or the tab is hidden.
  useEffect(() => {
    const el = track.current
    if (!el) return
    let onScreen = true
    const update = () => setRunning(onScreen && !document.hidden)
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      update()
    })
    io.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  // Scroll so that the stop with this rank among the chosen stops is the current one.
  const goToRank = (rank: number, list = idsRef.current, smooth = true) => {
    const el = track.current
    if (!el) return
    const span = el.offsetHeight - window.innerHeight
    const top = el.getBoundingClientRect().top + window.scrollY
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const t = list.length > 1 ? rank / (list.length - 1) : 0
    window.scrollTo({ top: top + t * span, behavior: calm || !smooth ? 'auto' : 'smooth' })
  }

  // Move to a stop that another part of the page asked for.
  useEffect(() => {
    const onDo = (e: Event) => {
      const i = stops.findIndex((x) => x.id === (e as CustomEvent<string>).detail)
      const r = idsRef.current.indexOf(i)
      if (r >= 0) goToRank(r)
    }
    window.addEventListener('goto-stop-do', onDo)
    return () => window.removeEventListener('goto-stop-do', onDo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Choosing a category goes straight to its first stop. Going back to "All" stays on the stop you were on.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    // The track has just changed height, so wait for the layout before measuring.
    const id = requestAnimationFrame(() => {
      if (all) goToRank(Math.max(ids.indexOf(index), 0), ids, false)
      else goToRank(0, ids)
      // A jump that lands where we already are fires no scroll event, so read the position once more.
      requestAnimationFrame(() => readRef.current?.())
    })
    return () => cancelAnimationFrame(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  const rank = Math.max(ids.indexOf(index), 0)
  const s = stops[index] ?? stops[0]

  return (
    <div ref={track} style={{ height: `calc(100vh + ${Math.max(m - 1, 0) * SCREENS_PER_STOP * 100}vh)` }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        {near && (
          <PathScene list={stops} progress={progress} active={active} running={running} onFail={onFail} index={index} focus={focus} />
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-4xl px-4 pt-6">
          <div className="pointer-events-auto">{filter}</div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-4xl px-4 pb-4">
          <div className="pointer-events-auto flex items-stretch gap-5 rounded-2xl border border-line bg-ground/95 px-5 py-4 backdrop-blur max-[900px]:flex-col max-[900px]:gap-3">
            <div className="min-w-0 flex-1" aria-live="polite">
              <p className="flex flex-wrap items-center gap-x-2 text-sm text-mute tabular-nums">
                <i aria-hidden className="h-2 w-2 rounded-full" style={{ background: `var(--t-${s.track})` }} />
                <span>{trackLabel(s.track)}</span>
                <span aria-hidden>·</span>
                <span className="font-medium text-ink">{s.when}</span>
                {!s.exact && <span>(day to confirm)</span>}
              </p>
              <p className="mt-1 font-display text-lg font-semibold leading-snug">
                {s.title} <span className="font-body text-sm font-normal text-mute">{s.org}</span>
              </p>
              <p className="mt-1 line-clamp-2 max-w-[70ch] text-sm">{s.summary}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end justify-between gap-2 max-[900px]:w-full max-[900px]:flex-row-reverse max-[900px]:items-center max-[900px]:justify-between">
              <div className="flex items-center gap-3">
                <SkipToMeeting className="border-0 bg-transparent px-2 backdrop-blur-none" />
              <p className="text-sm text-mute tabular-nums">
                {rank + 1} of {m}
                {!all && <span> in {trackLabel(s.track).toLowerCase()}</span>}
              </p>
              </div>
              <div className="flex items-center gap-2">
                {s.link && (
                  <a href={s.link} className={nav}>
                    {linkLabel(s.link)}
                  </a>
                )}
                <button type="button" className={nav} disabled={rank <= 0} onClick={() => goToRank(rank - 1)} aria-label="Previous stop">
                  Back
                </button>
                <button type="button" className={nav} disabled={rank >= m - 1} onClick={() => goToRank(rank + 1)} aria-label="Next stop">
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
