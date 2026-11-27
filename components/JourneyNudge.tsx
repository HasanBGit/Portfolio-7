'use client'

import { useEffect, useRef, useState } from 'react'
import { stops } from '@/lib/journey'

const KEY = 'hb-nudge'
const WAIT_MS = 20000
const SCROLLED = 0.3

/**
 * A small side-eye for people who have stayed a while: want the full story?
 * It shows once per visitor, only after some time and some scrolling, never over the booking calendar,
 * and a press on either button ends it for good.
 */
export default function JourneyNudge() {
  const [show, setShow] = useState(false)
  const card = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // hsnb.site/?nudge shows it at once, to preview it. It does not use up the visitor's one showing.
    if (new URLSearchParams(location.search).has('nudge')) {
      setShow(true)
      return
    }
    try {
      if (localStorage.getItem(KEY)) return
    } catch {
      // Storage blocked: it can show again next visit, which is fine.
    }
    const start = Date.now()
    const ready = () => {
      const scrolled = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)
      const journey = document.querySelector('#journey button[aria-expanded="true"]')
      const book = document.getElementById('book-section')?.getBoundingClientRect()
      const onBooking = book ? book.top < innerHeight && book.bottom > 0 : false
      return Date.now() - start > WAIT_MS && scrolled > SCROLLED && !journey && !onBooking
    }
    const id = window.setInterval(() => {
      if (ready()) {
        setShow(true)
        window.clearInterval(id)
      }
    }, 1500)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (!show) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && done()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const done = () => {
    setShow(false)
    try {
      localStorage.setItem(KEY, String(Date.now()))
    } catch {
      // Nothing to do.
    }
  }

  if (!show) return null
  return (
    <div
      ref={card}
      role="dialog"
      aria-modal="false"
      aria-labelledby="nudge-h"
      className="toast-in fixed bottom-20 left-4 z-40 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-line bg-panel p-4 shadow-[0_10px_40px_rgba(20,24,31,0.14)] sm:bottom-6 sm:left-6"
    >
      <p id="nudge-h" className="font-display text-lg font-semibold leading-snug">
        Oh, want to see what Hassan did this past year?
      </p>
      <p className="mt-1 text-sm text-mute">Spoiler: a lot. {stops.length} stops on a 3D path, and he kept the receipts.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            done()
            window.dispatchEvent(new CustomEvent('open-journey'))
          }}
          className="inline-flex min-h-11 items-center rounded-full bg-ink px-4 text-sm font-medium text-ground"
        >
          Show me
        </button>
        <button type="button" onClick={done} className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-medium">
          Not now
        </button>
      </div>
    </div>
  )
}
