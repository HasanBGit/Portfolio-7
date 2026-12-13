'use client'

import { useRef, useState } from 'react'
import Collapse, { MoreButton } from '@/components/Collapse'
import { PaperIcon, GitHubIcon } from '@/components/Icons'
import type { Paper } from '@/lib/work'
import { mark } from '@/lib/logos'

function PaperItem({ p }: { p: Paper }) {
  return (
    <div className="relative pb-8 pl-14">
      <span className="absolute left-0 top-0 grid h-10 w-10 place-items-center overflow-hidden rounded-full border border-line bg-white">
        {p.venueLogo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mark(p.venueLogo)!} alt="" className="h-7 w-7 object-contain" />
        )}
      </span>
      <p className="text-xs text-mute">
        {p.when.replace(/^\d+ /, '')} · {p.venue}
        {p.first && (
          <span className="ml-2 rounded-full px-1.5 py-px text-[11px] font-medium" style={{ color: 'var(--t-awards)', background: 'color-mix(in srgb, var(--t-awards) 12%, transparent)' }}>
            First author
          </span>
        )}
      </p>
      <h3 className="mt-0.5 font-semibold leading-snug">{p.title}</h3>
      <p className="mt-1 text-sm text-mute">{p.plain}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <a href={p.paper} className="press inline-flex min-h-8 items-center gap-1.5 rounded-md bg-ink px-2.5 text-xs font-medium text-white hover:bg-zinc-700">
          <PaperIcon className="h-3.5 w-3.5" /> Paper
        </a>
        {p.code && (
          <a href={p.code} className="press inline-flex min-h-8 items-center gap-1.5 rounded-md bg-ink px-2.5 text-xs font-medium text-white hover:bg-zinc-700">
            <GitHubIcon className="h-3.5 w-3.5" /> Code
          </a>
        )}
      </div>
    </div>
  )
}

// The thin timeline line runs down the logos and stops at the last paper.
const line = 'relative before:absolute before:bottom-10 before:left-5 before:top-2 before:w-px before:bg-line'

/**
 * One timeline, newest first. The selected papers show; "Show more" opens the others smoothly
 * in their own place by date, so the list stays in order either way.
 */
export default function PapersList({ papers, selected }: { papers: Paper[]; selected: string[] }) {
  const [all, setAll] = useState(false)
  const button = useRef<HTMLDivElement>(null)
  const more = papers.length - selected.length
  const hidden = papers.filter((p) => !selected.includes(p.id)).map((p) => p.id)

  const toggle = () => {
    const closing = all
    setAll(!all)
    // Closing shrinks the list above the button: keep the button where it is on screen, so the page does not jump away.
    const el = button.current
    if (!closing || !el) return
    const root = document.documentElement
    const start = el.getBoundingClientRect().top
    const until = performance.now() + 450
    root.style.overflowAnchor = 'none' // we hold the position ourselves; the browser's own anchoring would add to it
    const hold = () => {
      const drift = el.getBoundingClientRect().top - start
      if (Math.abs(drift) > 0.5) window.scrollBy({ top: drift, behavior: 'instant' })
      if (performance.now() < until) requestAnimationFrame(hold)
      else root.style.overflowAnchor = ''
    }
    requestAnimationFrame(hold)
  }

  return (
    <>
      <ul className={`${line} -mb-8`}>
        {papers.map((p) => {
          if (selected.includes(p.id)) {
            return (
              <li key={p.id}>
                <PaperItem p={p} />
              </li>
            )
          }
          // Opening: the hidden papers come in one after another, top to bottom, with a small slide. Closing: all at once.
          const step = hidden.indexOf(p.id)
          return (
            <li key={p.id}>
              <Collapse open={all} delay={all ? step * 50 : 0}>
                <div
                  className={`transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${all ? 'translate-y-0' : '-translate-y-2'}`}
                  style={{ transitionDelay: all ? `${step * 50}ms` : '0ms' }}
                >
                  <PaperItem p={p} />
                </div>
              </Collapse>
            </li>
          )
        })}
      </ul>
      {more > 0 && (
        <div ref={button}>
          <MoreButton open={all} onClick={toggle} more={`Show ${more} more papers`} />
        </div>
      )}
    </>
  )
}
