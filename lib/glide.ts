/**
 * One calm way to move the page. The time grows with the distance but stays between a third of a second
 * and just under a second, so a long jump never drags. A touch, wheel or key press hands control back at once.
 * With reduced motion it jumps.
 */
let stop: (() => void) | null = null

export function glideTo(target: Element | number, offset = 0): Promise<void> {
  stop?.()
  const to = Math.max(0, (typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY) - offset)
  const from = scrollY
  const dist = to - from
  if (Math.abs(dist) < 2) return Promise.resolve()
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: to, behavior: 'instant' as ScrollBehavior })
    return Promise.resolve()
  }
  const ms = Math.min(900, Math.max(350, Math.abs(dist) * 0.35))
  return new Promise((resolve) => {
    const t0 = performance.now()
    let raf = 0
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    const end = () => {
      cancelAnimationFrame(raf)
      for (const ev of ['wheel', 'touchstart', 'keydown'] as const) removeEventListener(ev, end)
      stop = null
      resolve()
    }
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / ms)
      window.scrollTo({ top: from + dist * ease(p), behavior: 'instant' as ScrollBehavior })
      if (p < 1) raf = requestAnimationFrame(step)
      else end()
    }
    for (const ev of ['wheel', 'touchstart', 'keydown'] as const) addEventListener(ev, end, { passive: true })
    stop = end
    raf = requestAnimationFrame(step)
  })
}
