'use client'

import { useEffect, useState } from 'react'

const PX = 96 // 32 px sprite at 3x

/** Pixel Hassan in the hero circle. He blinks, waves on hover, and says hello once and on tap. */
export default function HeroAvatar() {
  const [wave, setWave] = useState(false)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let a = 0
    let b = 0
    const hi = (delay: number) => {
      a = window.setTimeout(() => setWave(true), delay)
      b = window.setTimeout(() => setWave(false), delay + 1900)
    }
    // After the opening scene he has just waved, so the bubble alone says hello, a moment after he lands.
    const afterIntro = () => hi(250)
    if (document.documentElement.hasAttribute('data-intro')) addEventListener('intro-done', afterIntro, { once: true })
    else hi(700)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
      removeEventListener('intro-done', afterIntro)
    }
  }, [])

  const hello = () => {
    setWave(true)
    setTimeout(() => setWave(false), 1800)
  }

  return (
    <div id="hero-avatar" className="relative shrink-0">
      <button
        type="button"
        onClick={hello}
        aria-label="Pixel Hassan says hello"
        className="press grid h-28 w-28 place-items-center overflow-hidden rounded-full border border-line bg-soft sm:h-32 sm:w-32"
      >
        <span
          aria-hidden
          data-wave={wave ? '1' : '0'}
          className="sprite sprite-idle mt-3 block"
          style={{ width: PX, height: PX, backgroundSize: `${PX * 11}px ${PX}px`, ['--px' as string]: `${PX}px` }}
        />
      </button>
      <span
        aria-hidden
        data-show={wave ? '1' : '0'}
        className="pixel-bubble absolute -top-7 right-0 whitespace-nowrap sm:-left-24 sm:right-auto sm:top-0 rounded-md border-2 border-ink bg-white px-2 py-1 font-pixel text-[10px] leading-none"
      >
        Hi, I&apos;m Hassan
      </span>
    </div>
  )
}
