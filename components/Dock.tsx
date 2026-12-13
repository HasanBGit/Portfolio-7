'use client'

import { useEffect, useRef, useState } from 'react'
import { HomeIcon, CodeIcon, PaperIcon, PathIcon, CalendarIcon, profiles } from '@/components/Icons'

/*
  The floating menu at the bottom (like dillion.io), with Pixel Hassan standing on top of it.
  While his avatar is on screen in the hero he stays there; once the hero scrolls away he hops onto
  the menu and walks along it with the scroll. He is decoration only (aria-hidden), stands still
  under reduced motion, and the walk loop pauses when nothing moves or the tab is hidden.
*/

const SIZE = 32
const SCALE = 2
const PX = SIZE * SCALE
const FRAMES = 11
const WALK = [2, 3, 4, 5, 6, 7]

// What Pixel Hassan says when a section comes into view, once per visit each. A tip with a link is a real link.
type Tip = { text: string; href?: string; cta?: string }
const scholar = profiles.find((p) => p.label === 'Google Scholar')!.href
const TIPS: Record<string, Tip> = {
  about: { text: "Want to see Hassan's whole journey?", href: '/journey/', cta: 'Show me' },
  experience: { text: "Want to see Hassan's whole journey?", href: '/journey/', cta: 'Show me' },
  projects: { text: 'Hassan built these, and most are live.' },
  papers: { text: "Want Hassan's papers on Google Scholar?", href: scholar, cta: 'Open Scholar' },
  github: { text: 'This graph is live from GitHub.' },
  visitors: { text: 'Want to talk with Hassan?', href: '/#contact', cta: 'Book a call' },
  // On pages without these sections (the journey page) he points back home.
  page: { text: 'Want to see what Hassan built?', href: '/#projects', cta: 'Show me' },
}
const TIP_MS = 5000 // longest a tip stays up
const SETTLE_MS = 1200 // how long the page must be still before he talks

const sections = [
  { href: '/#top', label: 'Home', Icon: HomeIcon },
  { href: '/#projects', label: 'Projects', Icon: CodeIcon },
  { href: '/#papers', label: 'Papers', Icon: PaperIcon },
  { href: '/journey/', label: 'My path', Icon: PathIcon },
  { href: '/#contact', label: 'Book a meeting', Icon: CalendarIcon },
]

function Item({ href, label, Icon, wideOnly = false }: { href: string; label: string; Icon: React.ComponentType<{ className?: string }>; wideOnly?: boolean }) {
  return (
    <a
      href={href}
      aria-label={label}
      className={`press group relative h-11 w-9 place-items-center min-[360px]:w-10 rounded-full text-ink/80 hover:bg-soft hover:text-ink sm:w-11 ${wideOnly ? 'hidden sm:grid' : 'grid'}`}
    >
      <Icon />
      <span className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        {label}
      </span>
    </a>
  )
}

export default function Dock() {
  const bar = useRef<HTMLElement>(null)
  const sprite = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const tipBox = useRef<HTMLDivElement>(null)
  const spriteX = useRef(0)
  // Sizes measured only when they change (resize, new page height, new tip text), never per frame:
  // reading layout right after moving him would make the phone redo layout on every frame.
  const dims = useRef({ nav: 0, box: 0, scroll: 0 })
  const [onMenu, setOnMenu] = useState(false)
  const [tip, setTip] = useState<Tip | null>(null)
  // Keep the last words on screen while the bubble fades out.
  const lastTip = useRef<Tip | null>(null)
  if (tip) lastTip.current = tip
  const words = tip ?? lastTip.current

  // Keep the tip above his head, inside the menu's width, as he walks.
  const placeTip = () => {
    const box = tipBox.current
    const nav = bar.current
    if (!box || !nav) return
    const { nav: navW, box: boxW } = dims.current
    const left = spriteX.current + PX / 2 - boxW / 2
    const at = Math.max(0, Math.min(navW - boxW, left))
    box.style.left = `${at}px`
    // The tail points at his head even when the bubble is held inside the menu's width.
    const tail = box.querySelector<HTMLElement>('[data-tail]')
    if (tail) tail.style.left = `${Math.max(14, Math.min(boxW - 14, spriteX.current + PX / 2 - at))}px`
  }

  // Tips. He only talks when the reader stops scrolling, about the section in the middle of the screen,
  // once per section; he goes quiet the moment scrolling starts again, and after TIP_MS at most.
  useEffect(() => {
    if (!onMenu) return
    const seen = new Set<string>()
    let current: string | null = null
    let idle = 0
    let hide = 0
    const say = () => {
      const key = current ?? (els.length ? null : 'page')
      if (!key || seen.has(key)) return
      // On the journey page, let the reader get into the path (a screen or more) before he points home.
      if (key === 'page' && scrollY < innerHeight) return
      seen.add(key)
      setTip(TIPS[key])
      clearTimeout(hide)
      hide = window.setTimeout(() => setTip(null), TIP_MS)
    }
    const els = Object.keys(TIPS)
      .map((id) => document.getElementById(id))
      .filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) current = e.target.id
          else if (current === e.target.id) current = null
        }),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    els.forEach((e) => io.observe(e))
    const onScroll = () => {
      setTip(null)
      clearTimeout(idle)
      idle = window.setTimeout(say, SETTLE_MS)
    }
    idle = window.setTimeout(say, SETTLE_MS)
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      removeEventListener('scroll', onScroll)
      clearTimeout(idle)
      clearTimeout(hide)
    }
  }, [onMenu])

  useEffect(placeTip, [tip])

  // He joins the menu when the hero avatar leaves the screen (or on pages without one).
  useEffect(() => {
    const avatar = document.getElementById('hero-avatar')
    if (!avatar) return setOnMenu(true)
    const io = new IntersectionObserver(([e]) => setOnMenu(!e.isIntersecting), { threshold: 0.2 })
    io.observe(avatar)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const el = sprite.current
    const nav = bar.current
    if (!el || !nav || !onMenu) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let x = 0
    let target = 0
    let facing = 1
    let frame = 0
    let last = 0
    let raf = 0
    let landing = calm ? 0 : performance.now()

    const measure = () => {
      dims.current = {
        nav: nav.getBoundingClientRect().width,
        box: tipBox.current?.offsetWidth ?? 0,
        scroll: document.documentElement.scrollHeight - innerHeight,
      }
    }
    measure()
    const fromScroll = () => {
      const { nav: navW, scroll: max } = dims.current
      return 4 + (max > 0 ? Math.min(1, scrollY / max) : 0) * (navW - PX - 8)
    }
    const show = (index: number, lift = 0) => {
      el.style.backgroundPosition = `${-index * PX}px 0`
      el.style.transform = `translate3d(${x}px, ${-lift}px, 0) scaleX(${facing})`
      spriteX.current = x
      placeTip()
    }
    x = target = fromScroll()

    const tick = (t: number) => {
      raf = 0
      let lift = 0
      let index = 0
      if (landing) {
        // Hop down onto the menu
        const k = (t - landing) / 380
        lift = k < 1 ? Math.sin(k * Math.PI) * 26 : 0
        index = 8
        if (k >= 1) landing = 0
      } else if (Math.abs(target - x) > 0.6) {
        facing = target > x ? 1 : -1
        x += Math.sign(target - x) * Math.min(Math.abs(target - x), Math.max(1.2, Math.abs(target - x) * 0.08))
        if (t - last > 100) {
          last = t
          frame++
        }
        index = WALK[frame % WALK.length]
      } else {
        x = target
      }
      show(index, lift)
      if (index !== 0 && !document.hidden) raf = requestAnimationFrame(tick)
    }
    const wake = () => {
      if (!raf && !calm) raf = requestAnimationFrame(tick)
    }
    const onScroll = () => {
      target = fromScroll()
      if (calm) {
        x = target
        show(0)
      } else wake()
    }
    const onTap = () => {
      if (calm) return
      landing = performance.now()
      const b = bubble.current
      if (b) {
        b.style.transform = `translateX(${x + PX - 6}px)`
        b.dataset.show = '1'
        setTimeout(() => (b.dataset.show = ''), 1600)
      }
      wake()
    }
    // Page height changes (a journey filter, a "show more"), the menu or the tip text changes size: measure again.
    const remeasure = () => {
      measure()
      onScroll()
    }
    const ro = new ResizeObserver(remeasure)
    ro.observe(document.body)
    ro.observe(nav)
    if (tipBox.current) ro.observe(tipBox.current)
    show(calm ? 0 : 8)
    wake()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', remeasure) // the phone's address bar changes the screen height
    document.addEventListener('visibilitychange', wake)
    el.addEventListener('click', onTap)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      removeEventListener('resize', remeasure)
      removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', wake)
      el.removeEventListener('click', onTap)
    }
  }, [onMenu])

  return (
    <div className="dock pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3">
      <nav
        ref={bar}
        aria-label="Site"
        className="pointer-events-auto relative flex items-center rounded-full border border-line bg-white/90 px-1 py-1 sm:gap-0.5 sm:px-2 sm:py-1.5 shadow-[0_10px_30px_-12px_rgb(9_9_11/0.25)] backdrop-blur"
      >
        {onMenu && (
          <>
            <div
              ref={tipBox}
              role="status"
              aria-hidden={!tip}
              inert={!tip}
              data-show={tip ? '1' : '0'}
              className={`pixel-bubble absolute bottom-[calc(100%+74px)] left-0 w-max max-w-[15rem] rounded-lg border-2 border-ink bg-white px-3 py-2 text-xs leading-snug shadow-[3px_3px_0_0_rgb(9_9_11)] ${tip ? 'pointer-events-auto' : 'pointer-events-none'}`}
            >
              {words && (
                <>
                  <span className="block pr-4">{words.text}</span>
                  {words.href && (
                    <a href={words.href} onClick={() => setTip(null)} className="press mt-1.5 inline-flex min-h-8 items-center rounded-md bg-ink px-2.5 text-xs font-medium text-white hover:bg-zinc-700">
                      {words.cta} <span aria-hidden className="ml-1">→</span>
                    </a>
                  )}
                  <span data-tail aria-hidden className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-ink bg-white" />
                  <button type="button" onClick={() => setTip(null)} aria-label="Close tip" className="absolute right-0 top-0 grid h-7 w-7 place-items-center text-mute hover:text-ink">
                    ×
                  </button>
                </>
              )}
            </div>
            <div
              ref={bubble}
              aria-hidden
              className="pixel-bubble pointer-events-none absolute -top-[86px] left-0 whitespace-nowrap rounded-md border-2 border-ink bg-white px-1.5 py-1 font-pixel text-[10px] leading-none"
            >
              Hi!
            </div>
            <div
              ref={sprite}
              aria-hidden
              className="sprite absolute bottom-full left-0 -mb-[3px] cursor-pointer"
              style={{ width: PX, height: PX, backgroundSize: `${PX * FRAMES}px ${PX}px`, transformOrigin: 'center bottom' }}
            />
          </>
        )}
        {sections.map((s) => (
          <Item key={s.href} {...s} />
        ))}
        <span aria-hidden className="mx-1 h-6 w-px bg-line" />
        {/* On a phone only GitHub and LinkedIn fit; the rest are in the hero. */}
        {profiles.map((p, i) => (
          <Item key={p.href} href={p.href} label={p.label} Icon={p.Icon} wideOnly={i > 1} />
        ))}
      </nav>
    </div>
  )
}
