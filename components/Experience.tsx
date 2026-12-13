'use client'

import { useId, useState } from 'react'
import Collapse, { Chevron, MoreButton } from '@/components/Collapse'
import { groups, groupSpan, span, type Group } from '@/lib/experience'
import { mark } from '@/lib/logos'

function Logo({ src, name }: { src: string | null; name: string }) {
  return (
    <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-white">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={mark(src)!} alt="" className="h-9 w-9 object-contain" />
      ) : (
        <span className="text-sm font-semibold">{name.charAt(0)}</span>
      )}
    </span>
  )
}

/** A row that opens smoothly: logo, title, subtitle and dates on top, details below. Used by work and education. */
export function Row({ logo, title, sub, when, now, children }: { logo: string | null; title: string; sub: React.ReactNode; when: string; now?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <li className={`rounded-xl border bg-white transition-colors duration-200 ${open ? 'border-zinc-300' : 'border-line hover:border-zinc-300'}`}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left">
        <Logo src={logo} name={title} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-semibold leading-tight">{title}</span>
            <span className="hidden shrink-0 text-sm tabular-nums text-mute sm:block">{when}</span>
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-mute">
            {sub}
            {now && (
              <span className="rounded-full px-1.5 py-px text-[11px] font-medium" style={{ color: 'var(--t-education)', background: 'color-mix(in srgb, var(--t-education) 12%, transparent)' }}>
                Now
              </span>
            )}
          </span>
          <span className="mt-0.5 block text-xs tabular-nums text-mute sm:hidden">{when}</span>
        </span>
        <Chevron open={open} />
      </button>
      <Collapse open={open} id={id}>
        <div className="px-4 pb-4 sm:pl-20">{children}</div>
      </Collapse>
    </li>
  )
}

/** One place I worked: the latest role on top; open it to read what I did in each role. */
function Place({ g }: { g: Group }) {
  return (
    <Row
      logo={g.logo}
      title={g.org}
      sub={
        <>
          {g.roles[0].role}
          {g.roles.length > 1 && <span>· {g.roles.length} roles</span>}
        </>
      }
      when={groupSpan(g)}
      now={g.roles.some((r) => r.end === 'Present')}
    >
      <div className="space-y-5">
        {g.roles.map((r) => (
          <div key={r.role}>
            {g.roles.length > 1 && (
              <p className="text-sm font-semibold">
                {r.role} <span className="font-normal text-mute">· {span(r.start, r.end)}</span>
              </p>
            )}
            <div className="mt-1 space-y-2 text-sm leading-relaxed text-mute">
              {r.points.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {r.links && (
              <p className="mt-2 flex flex-wrap gap-x-4 text-sm">
                {r.links.map((l) => (
                  <a key={l.url} href={l.url} className="link inline-flex min-h-9 items-center font-medium text-ink">
                    {l.label} <span aria-hidden className="ml-1">↗</span>
                  </a>
                ))}
              </p>
            )}
          </div>
        ))}
      </div>
    </Row>
  )
}

/** A list of places, newest first: the first `shown` are visible, the rest open smoothly under "Show more". */
export default function Experience({ list = groups, shown: SHOWN = 5 }: { list?: Group[]; shown?: number }) {
  const [all, setAll] = useState(false)
  const id = useId()
  const groups = list
  return (
    <>
      <ul className="space-y-3">
        {groups.slice(0, SHOWN).map((g) => (
          <Place key={g.org} g={g} />
        ))}
      </ul>
      {groups.length > SHOWN && (
        <>
          <Collapse open={all} id={id}>
            <ul className="space-y-3 pt-3">
              {groups.slice(SHOWN).map((g) => (
                <Place key={g.org} g={g} />
              ))}
            </ul>
          </Collapse>
          <MoreButton open={all} onClick={() => setAll(!all)} more={`Show ${groups.length - SHOWN} more places`} controls={id} />
        </>
      )}
    </>
  )
}
