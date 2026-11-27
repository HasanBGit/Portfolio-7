'use client'

import { useEffect, useRef, useState } from 'react'
import Cal from '@calcom/embed-react'

// Shown only once a real link is set in NEXT_PUBLIC_CAL_LINK, and loaded only when scrolled into view.
const CAL_LINK = process.env.NEXT_PUBLIC_CAL_LINK

export default function BookInline() {
  const box = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '300px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  if (!CAL_LINK) return null
  return (
    <div ref={box} className="mt-8 hidden sm:block">
      {near && (
        <Cal
          namespace="30min-inline"
          calLink={CAL_LINK}
          style={{ width: '100%' }}
          config={{ layout: 'month_view', theme: 'light' }}
        />
      )}
    </div>
  )
}
