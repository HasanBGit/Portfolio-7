'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import PathStage from './PathStage'
import JourneyList from './JourneyList'
import SkipToMeeting from './SkipToMeeting'
import TrackFilter, { ALL_TRACKS } from './TrackFilter'
import { stops, type Track } from '@/lib/journey'
import { glideTo } from '@/lib/glide'

function canUse3D() {
  const c = document.createElement('canvas')
  const gl = c.getContext('webgl2') || c.getContext('webgl')
  const calm = !matchMedia('(prefers-reduced-motion: reduce)').matches
  const wide = matchMedia('(min-width: 768px)').matches
  return Boolean(gl) && calm && wide
}

function JourneyBody() {
  const [active, setActive] = useState<Set<Track>>(new Set(ALL_TRACKS))
  const [view, setView] = useState<'list' | '3d'>('list')
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Follow the window: a narrow window (or a phone turned upright) gets the list, a wide one gets the 3D path.
    const update = () => setView(canUse3D() ? '3d' : 'list')
    update()
    const wide = matchMedia('(min-width: 768px)')
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    wide.addEventListener('change', update)
    calm.addEventListener('change', update)
    return () => {
      wide.removeEventListener('change', update)
      calm.removeEventListener('change', update)
    }
  }, [])

  // A request to show one stop: go back to "All" if a category hides it, then move there.
  useEffect(() => {
    const onGoto = (e: Event) => {
      const id = (e as CustomEvent<string>).detail
      const go = () => window.dispatchEvent(new CustomEvent('goto-stop-do', { detail: id }))
      if (active.size !== ALL_TRACKS.size) {
        setActive(new Set(ALL_TRACKS))
        setTimeout(go, 400)
      } else go()
    }
    window.addEventListener('goto-stop', onGoto)
    return () => window.removeEventListener('goto-stop', onGoto)
  }, [active])

  const filter = (
    <div className="flex items-center gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {view === 'list' && <SkipToMeeting />}
      <TrackFilter active={active} onChange={setActive} />
    </div>
  )

  if (view === '3d') {
    return (
      <div ref={root}>
        <PathStage list={stops} active={active} filter={filter} onFail={() => setView('list')} />
        {/* The same content as text, for screen readers and search engines. */}
        <div className="sr-only">
          <JourneyList active={ALL_TRACKS} plain list={stops} />
        </div>
      </div>
    )
  }

  return (
    <div ref={root} className="mx-auto max-w-4xl px-4">
      <div className="sticky top-0 z-20 -mx-4 mb-8 bg-ground/90 px-4 py-3 backdrop-blur">{filter}</div>
      <JourneyList active={active} list={stops} />
    </div>
  )
}

/** Closed by default: the heading and a button stay on the page, and the path opens when asked. */
export default function Journey() {
  const [open, setOpen] = useState(false)
  const button = 'inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm font-medium'

  // A source card or link that points at one stop opens the path first, then moves there.
  useEffect(() => {
    const onGoto = (e: Event) => {
      if (open) return
      setOpen(true)
      const id = (e as CustomEvent<string>).detail
      setTimeout(() => window.dispatchEvent(new CustomEvent('goto-stop', { detail: id })), 900)
    }
    window.addEventListener('goto-stop', onGoto)
    return () => window.removeEventListener('goto-stop', onGoto)
  }, [open])

  // After the path has been drawn, glide so its heading sits at the top of the screen.
  const toView = () => {
    const el = document.getElementById('journey')
    if (el) requestAnimationFrame(() => requestAnimationFrame(() => glideTo(el, 16)))
  }

  // "Show me the journey" from the nudge: open the path and bring it into view.
  useEffect(() => {
    const onOpen = () => {
      setOpen(true)
      toView()
    }
    window.addEventListener('open-journey', onOpen)
    return () => window.removeEventListener('open-journey', onOpen)
  }, [])

  return (
    <section id="journey" aria-labelledby="journey-h" className="scroll-mt-6">
      <div className="mx-auto max-w-5xl px-[max(1rem,env(safe-area-inset-left))] pb-10">
        <h2 id="journey-h" className="font-display text-3xl font-semibold tracking-tight">
          The full path
        </h2>
        <p className="mt-3 max-w-[48ch] text-mute">
          {stops.length} dated stops, from the first job to now, with a filter for each category.
        </p>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            const el = document.getElementById('journey')
            if (!open) {
              setOpen(true)
              toView()
            } else if (el) {
              // Come back up to the heading first, so closing the path never throws the page around.
              glideTo(el, 16).then(() => setOpen(false))
            } else setOpen(false)
          }}
          className={`${button} mt-6`}
        >
          {open ? 'Close the full journey' : 'Show the full journey'}
        </button>
      </div>
      {open && (
        <div className="fade-in">
          <JourneyBody />
        </div>
      )}
    </section>
  )
}
