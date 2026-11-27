'use client'

import { useEffect, useRef } from 'react'
import { useSky } from '@/lib/stars'

/** A stable place for each visitor: the same number always lands on the same spot. */
function spot(n: number) {
  const h = (k: number) => {
    const x = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453
    return x - Math.floor(x)
  }
  return { x: h(1), y: h(2), r: h(3) }
}

/**
 * Every visitor is a star, drawn on one canvas behind the whole page. Your star is the blue one with a ring.
 * It is kept faint so text stays easy to read, drifts a little as you scroll, and stands still when motion is reduced.
 */
export default function SkyBackground() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const sky = useSky()

  useEffect(() => {
    const c = canvas.current
    if (!c || !sky) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#14181f'
    const blue = getComputedStyle(document.documentElement).getPropertyValue('--t-experience').trim() || '#3b5bdb'
    let w = 0
    let h = 0
    let raf = 0
    let t0 = performance.now()

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = innerWidth
      h = innerHeight
      c.width = Math.round(w * dpr)
      c.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (now: number) => {
      raf = 0
      ctx.clearRect(0, 0, w, h)
      const drift = calm.matches ? 0 : scrollY * 0.18
      for (const s of sky.stars) {
        const p = spot(s.n)
        const x = p.x * w
        const y = (((p.y * h - drift * (0.5 + p.r)) % h) + h) % h
        const grow = Math.min(1, (s.visits - 1) / 8)
        ctx.globalAlpha = 0.1 + 0.18 * grow + 0.06 * p.r
        ctx.fillStyle = grow > 0.3 ? blue : ink
        ctx.beginPath()
        ctx.arc(x, y, 0.8 + p.r * 0.7 + grow * 1.4, 0, Math.PI * 2)
        ctx.fill()
      }
      // you
      const me = spot(sky.you.n)
      const mx = me.x * w
      const my = (((me.y * h - drift * (0.5 + me.r)) % h) + h) % h
      const b = Math.min(1, (sky.you.visits - 1) / 8)
      const pulse = calm.matches ? 0.5 : 0.5 + 0.5 * Math.sin((now - t0) / 700)
      ctx.globalAlpha = 0.9
      ctx.fillStyle = blue
      ctx.beginPath()
      ctx.arc(mx, my, 3 + b * 2, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 0.25 + 0.3 * pulse
      ctx.strokeStyle = blue
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.arc(mx, my, 9 + b * 3 + pulse * 2, 0, Math.PI * 2)
      ctx.stroke()
      if (!calm.matches && !document.hidden) raf = requestAnimationFrame(draw)
    }

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    size()
    kick()
    let timer = 0
    const onResize = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        size()
        kick()
      }, 120)
    }
    addEventListener('resize', onResize)
    addEventListener('scroll', kick, { passive: true })
    document.addEventListener('visibilitychange', kick)
    calm.addEventListener('change', kick)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      removeEventListener('resize', onResize)
      removeEventListener('scroll', kick)
      document.removeEventListener('visibilitychange', kick)
      calm.removeEventListener('change', kick)
    }
  }, [sky])

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />
}
