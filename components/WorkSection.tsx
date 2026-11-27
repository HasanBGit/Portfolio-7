'use client'

import { glideTo } from '@/lib/glide'
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { sides, projects, papers, jobs, volunteer, host, type Job } from '@/lib/work'

type Tab = 'projects' | 'papers' | 'jobs' | 'volunteer'
const TABS: { key: Tab; label: string; count: number }[] = [
  { key: 'projects', label: 'Products', count: projects.length },
  { key: 'papers', label: 'Research papers', count: papers.length },
  { key: 'jobs', label: 'Experience', count: jobs.length },
  { key: 'volunteer', label: 'Helping others', count: volunteer.length },
]

// Every list uses the same three columns, so names, descriptions and numbers line up from one tab to the next.
const GRID = 'sm:grid-cols-[13rem_minmax(0,1fr)_11rem]'
const link = 'inline-flex min-h-11 items-center text-sm font-medium underline decoration-line underline-offset-4'

function Header({ a, b, c }: { a: string; b: string; c: string }) {
  return (
    <div className={`hidden gap-x-8 border-b border-line pb-2 text-xs text-mute sm:grid ${GRID}`}>
      <span>{a}</span>
      <span>{b}</span>
      <span className="text-right">{c}</span>
    </div>
  )
}

/**
 * Every row has the same two lines. Line one (logo, title, number or date) is one fixed height, so
 * the three columns start together. Line two holds the plain description and the links.
 */
function Row({ left, title, top, body, foot, line = true, pad = '' }: { left: ReactNode; title: ReactNode; top: ReactNode; body: ReactNode; foot: ReactNode; line?: boolean; pad?: string }) {
  return (
    <li className={`grid gap-x-8 py-5 sm:items-start ${line ? 'border-b border-line' : ''} ${pad} ${GRID}`}>
      <div className="flex h-10 items-center">{left}</div>
      <div className="flex min-h-10 min-w-0 items-center sm:h-10">{title}</div>
      <div className="flex h-10 items-center sm:justify-end">{top}</div>
      <div className="hidden sm:block" />
      <div className="mt-1 min-w-0 sm:mt-2">{body}</div>
      <div className="mt-1 sm:mt-2 sm:text-right">{foot}</div>
    </li>
  )
}

/** The same box for every logo, so wide and square marks sit on one line. */
function Mark({ src, alt }: { src: string | null; alt: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className="h-10 w-32 object-contain object-left" />
  }
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-ink text-sm font-semibold text-ground">
        {alt.charAt(0)}
      </span>
      <span className="text-sm font-medium leading-tight">{alt}</span>
    </span>
  )
}

function Products() {
  return (
    <div>
      <Header a="Product" b="What it is, and my part" c="Result" />
      <ul>
        {projects.map((p, i) => {
          const child = !!p.parent
          const parent = child ? projects.find((x) => x.id === p.parent) : null
          const last = !projects[i + 1]?.parent
          return (
          <Row
            key={p.id}
            line={last}
            pad={child ? 'pt-2' : projects[i + 1]?.parent ? 'pb-2' : ''}
            left={
              parent ? (
                <span className="flex items-center gap-2 text-xs text-mute">
                  <span aria-hidden className="h-px w-4 bg-line" />
                  Inside {parent.title}
                </span>
              ) : (
                <Mark src={p.logo} alt={p.title} />
              )
            }
            title={
              <p className="font-medium leading-tight">
                {p.title} {!child && <span className="ml-1 text-xs font-normal text-mute">{p.tag}</span>}
                {p.now && !child && <span className="ml-2 inline-block rounded-full bg-ink px-2 py-0.5 align-middle text-xs font-normal text-ground">Now</span>}
              </p>
            }
            top={
              <p className="font-display text-2xl font-semibold leading-none tracking-tight tabular-nums">{p.metric.value}</p>
            }
            body={
              <>
                <p className="max-w-[60ch] text-sm">{p.what}</p>
                <p className="mt-1 max-w-[60ch] text-sm text-mute">{p.part}</p>
                {p.how && (
                  <p className="mt-3 max-w-[60ch] text-sm">
                    <span className="font-medium">How it works. </span>
                    {p.how}
                  </p>
                )}
                {p.scale && (
                  <p className="mt-1 max-w-[60ch] text-sm">
                    <span className="font-medium">Size. </span>
                    {p.scale}
                  </p>
                )}
              </>
            }
            foot={
              <>
                <p className="text-xs text-mute">{p.metric.label}</p>
                <div className="flex flex-wrap gap-x-5 sm:flex-col sm:items-end sm:gap-x-0">
                  {p.links.map((l) => (
                    <a key={l.url} href={l.url} className={link} aria-label={`${l.label}, ${host(l.url)}`}>
                      {l.label}
                    </a>
                  ))}
                </div>
              </>
            }
          />
          )
        })}
      </ul>
    </div>
  )
}

function Papers() {
  const groups = ['Journals', 'Workshops and shared tasks', 'Preprint']
  return (
    <div className="grid gap-10">
      {groups.map((g) => {
        const rows = papers.filter((p) => p.group === g)
        return (
          <section key={g}>
            <h3 className="mb-3 font-display text-base font-semibold">
              {g} <span className="font-body text-sm font-normal text-mute tabular-nums">{rows.length}</span>
            </h3>
            <Header a="Published in" b="Paper and what it found" c="Date and links" />
            <ul>
              {rows.map((p) => (
                <Row
                  key={p.id}
                  left={p.venueLogo ? <Mark src={p.venueLogo} alt={p.venue} /> : <p className="text-sm font-medium leading-tight">{p.venue}</p>}
                  title={
                    <p className="font-medium leading-snug">
                      {p.title}
                      <span className="ml-2 inline-block whitespace-nowrap rounded-full border border-line px-2 py-0.5 align-middle text-xs font-normal text-mute">
                        {p.first ? 'First author' : 'Co-author'}
                      </span>
                    </p>
                  }
                  top={<p className="text-sm tabular-nums">{p.when}</p>}
                  body={<p className="max-w-[60ch] text-sm text-mute">{p.plain}</p>}
                  foot={
                    <div className="flex gap-4 sm:justify-end">
                      <a href={p.paper} className={link}>
                        Paper
                      </a>
                      {p.code && (
                        <a href={p.code} className={link}>
                          Code
                        </a>
                      )}
                    </div>
                  }
                />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

/** A company with a logo shows only the logo (its name is the alt text). Without one it shows a letter and the name. */
function Roles({ items, a }: { items: Job[]; a: string }) {
  return (
    <div>
      <Header a={a} b="Role and what I did" c="When" />
      <ul>
        {items.map((j) => (
          <Row
            key={`${j.org}-${j.role}-${j.when}`}
            left={<Mark src={j.logo} alt={j.org} />}
            title={<p className="font-medium leading-snug">{j.role}</p>}
            top={<p className="text-sm tabular-nums">{j.now ? `Since ${j.when.replace(/ to now$/, '')}` : j.when}</p>}
            body={<p className="max-w-[60ch] text-sm text-mute">{j.line}</p>}
            foot={j.now ? <span className="inline-block rounded-full bg-ink px-2 py-0.5 text-xs text-ground">Now</span> : null}
          />
        ))}
      </ul>
    </div>
  )
}

/** Three ways to read the same work. Choosing one opens its list below. */
export default function WorkSection() {
  const [tab, setTab] = useState<Tab>('projects')
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  const tabs = useRef<HTMLDivElement>(null)

  const open = (t: Tab, scroll = false) => {
    setTab(t)
    if (scroll) requestAnimationFrame(() => tabs.current && glideTo(tabs.current, 16))
  }

  const onKey = (e: KeyboardEvent) => {
    const i = TABS.findIndex((t) => t.key === tab)
    const next = e.key === 'ArrowRight' ? (i + 1) % TABS.length : e.key === 'ArrowLeft' ? (i + TABS.length - 1) % TABS.length : -1
    if (next < 0) return
    e.preventDefault()
    open(TABS[next].key)
    refs.current[TABS[next].key]?.focus()
  }

  return (
    <section id="work" aria-labelledby="work-h" className="mx-auto max-w-5xl scroll-mt-6 px-[max(1rem,env(safe-area-inset-left))] pb-24">
      <h2 id="work-h" className="font-display text-3xl font-semibold tracking-tight">
        My work
      </h2>
      <p className="mt-8 font-display text-2xl leading-snug sm:text-3xl">
        I{' '}
        {sides.map((x, i) => (
          <span key={x.id}>
            <button
              type="button"
              data-active={tab === x.tab}
              onClick={() => open(x.tab, true)}
              className="min-h-11 border-b-2 border-line font-semibold data-[active=true]:border-ink"
            >
              {x.word}
            </button>
            {i < sides.length - 2 ? ', ' : i === sides.length - 2 ? ' and ' : '.'}
          </span>
        ))}
      </p>
      <p className="mt-4 max-w-[70ch] text-sm text-mute">{sides.find((x) => x.tab === tab)?.proof}</p>

      <div
        ref={tabs}
        role="tablist"
        aria-label="Kinds of work"
        onKeyDown={onKey}
        className="mt-10 flex scroll-mt-6 gap-1 overflow-x-auto border-b border-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {TABS.map((t) => (
          <button
            key={t.key}
            ref={(el) => {
              refs.current[t.key] = el
            }}
            role="tab"
            id={`tab-${t.key}`}
            aria-selected={tab === t.key}
            aria-controls={`panel-${t.key}`}
            tabIndex={tab === t.key ? 0 : -1}
            onClick={() => open(t.key)}
            className="-mb-px inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 border-transparent px-4 text-sm font-medium text-mute aria-selected:border-ink aria-selected:text-ink"
          >
            {t.label}
            <span className="tabular-nums opacity-70">{t.count}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="toast-in pt-8" key={tab}>
        {tab === 'projects' && <Products />}
        {tab === 'papers' && <Papers />}
        {tab === 'jobs' && <Roles items={jobs} a="Where" />}
        {tab === 'volunteer' && <Roles items={volunteer} a="Where" />}
      </div>
    </section>
  )
}
