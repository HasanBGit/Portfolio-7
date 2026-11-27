'use client'

import { useEffect, useRef, useState } from 'react'

/** A number that counts up once when it first scrolls into view. Without script or with reduced motion it just shows the value. */
export default function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(value)

  useEffect(() => {
    const m = value.match(/^([^0-9]*)([0-9][0-9,]*\.?[0-9]*)(.*)$/)
    if (!m || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const target = parseFloat(m[2].replace(/,/g, ''))
    const decimals = (m[2].split('.')[1] || '').length
    const comma = m[2].includes(',')
    const fmt = (v: number) => m[1] + (comma ? Math.round(v).toLocaleString('en-US') : v.toFixed(decimals)) + m[3]
    let raf = 0
    setShown(fmt(0))
    const run = () => {
      const t0 = performance.now()
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / 900)
        setShown(fmt(target * (1 - Math.pow(1 - k, 3))))
        if (k < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        io.disconnect()
        run()
      }
    }, { threshold: 0.6 })
    if (ref.current) io.observe(ref.current)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [value])

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden>
        {shown}
      </span>
    </>
  )
}
