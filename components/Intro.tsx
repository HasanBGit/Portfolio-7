'use client'

import { useEffect, useRef, useState } from 'react'
import { INTRO_KEY } from '@/lib/intro'

/**
 * The opening scene, once, for a first visit to the home page (see the head script in app/layout.tsx,
 * which sets html[data-intro] before the first paint, so no one sees the page flash or the scene flash).
 *
 * Pixel Hassan pops up in his circle and waves, "Hi, I'm Hassan" rises under him, then the circle flies
 * into its place in the hero while the white fades and the page enters. About two seconds.
 * Any click, tap, key or scroll skips it. Reduced motion, a link to a section, or a return visit: no scene.
 */
const PX = 128 // the sprite at 4x; the hero shows it at 3x in a circle of the same proportions
const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)'
const FLY = 'cubic-bezier(0.65, 0, 0.35, 1)'

export default function Intro() {
  const [on, setOn] = useState(true)
  const [wave, setWave] = useState(false)
  const scene = useRef<HTMLDivElement>(null)
  const circle = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement
    if (!root.hasAttribute('data-intro')) return setOn(false)
    try {
      localStorage.setItem(INTRO_KEY, '1')
    } catch {}
    // The hero's own circle does not rise: Pixel Hassan lands in it. Set now, so it is measured where it rests.
    root.classList.add('intro-landed')

    const timers: number[] = []
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
    let done = false

    const finish = () => {
      if (done) return
      done = true
      root.removeAttribute('data-intro') // the hero text and the menu now enter
      window.dispatchEvent(new Event('intro-done'))
      scene.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-out', fill: 'forwards' }).finished.then(() => setOn(false))
    }

    const skip = () => {
      if (done) return
      timers.forEach(clearTimeout)
      finish()
    }

    const c = circle.current
    const w = words.current
    const bg = scene.current?.querySelector<HTMLElement>('[data-bg]')
    if (!c || !w || !bg) return finish()

    // 1. He pops up, then waves while his name rises under him.
    c.animate([{ opacity: 0, transform: 'scale(0.85)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: EASE, fill: 'both' })
    w.animate([{ opacity: 0, transform: 'translateY(12px)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'none' }], {
      duration: 500,
      delay: 300,
      easing: EASE,
      fill: 'both',
    })
    later(350, () => setWave(true))

    // 2. His name goes, and the circle flies to its place in the hero as the white fades.
    later(1450, () => {
      setWave(false)
      w.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' })
      const target = document.querySelector('#hero-avatar button')?.getBoundingClientRect()
      const from = c.getBoundingClientRect()
      if (target && target.width) {
        const dx = target.left + target.width / 2 - (from.left + from.width / 2)
        const dy = target.top + target.height / 2 - (from.top + from.height / 2)
        c.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${target.width / from.width})` }], {
          duration: 650,
          delay: 120,
          easing: FLY,
          fill: 'forwards',
        })
      }
      bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 300, easing: 'ease-out', fill: 'forwards' })
    })
    later(2250, finish)

    const opts = { passive: true } as const
    addEventListener('pointerdown', skip, opts)
    addEventListener('keydown', skip)
    addEventListener('wheel', skip, opts)
    addEventListener('touchmove', skip, opts)
    return () => {
      timers.forEach(clearTimeout)
      removeEventListener('pointerdown', skip)
      removeEventListener('keydown', skip)
      removeEventListener('wheel', skip)
      removeEventListener('touchmove', skip)
    }
  }, [])

  if (!on) return null
  return (
    <div ref={scene} aria-hidden className="intro fixed inset-0 z-[60]">
      <div data-bg className="absolute inset-0 bg-white" />
      <div className="relative grid h-full place-items-center">
        <div className="flex flex-col items-center">
          <div ref={circle} className="grid h-[171px] w-[171px] place-items-center overflow-hidden rounded-full border border-line bg-soft" style={{ opacity: 0 }}>
            <span
              data-wave={wave ? '1' : '0'}
              className="sprite sprite-idle mt-4 block"
              style={{ width: PX, height: PX, backgroundSize: `${PX * 11}px ${PX}px`, ['--px' as string]: `${PX}px` }}
            />
          </div>
          <div ref={words} className="mt-6 text-center" style={{ opacity: 0 }}>
            <p className="text-4xl font-bold tracking-tighter sm:text-5xl">Hi, I&apos;m Hassan</p>
            <p className="mt-2 text-mute sm:text-lg">AI engineer and researcher</p>
          </div>
        </div>
      </div>
    </div>
  )
}
