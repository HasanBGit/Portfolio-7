import Link from 'next/link'
import Section from '@/components/Section'
import HeroAvatar from '@/components/HeroAvatar'
import CountUp from '@/components/CountUp'
import ExperienceList, { Row } from '@/components/Experience'
import PapersList from '@/components/PapersList'
import { newestFirst } from '@/lib/dates'
import { volunteering } from '@/lib/experience'
import { profiles, GlobeIcon, PaperIcon } from '@/components/Icons'
import { headline, stops } from '@/lib/journey'
import { projects, papers, type Paper } from '@/lib/work'

/* ---------- Hero and About ---------- */

const fig = (label: string) => headline.flatMap((g) => g.items).find((i) => i.label === label)!
const numbers = [
  { ...fig('peer-reviewed papers'), track: 'research' },
  { ...fig('engineers use LuQua'), label: 'engineers use LucidFlow', track: 'experience' },
  { ...fig('CVs searched in 1.4 seconds'), track: 'projects' },
  { ...fig('GPA out of 4.00'), track: 'education' },
]

export function Hero() {
  return (
    <header id="top" className="mx-auto max-w-2xl px-6 pb-4 pt-16 sm:pt-24">
      <div data-enter className="flex items-start justify-between gap-6">
        <div>
          <a
            href="#contact"
            className="press mb-4 inline-flex min-h-8 items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 text-sm font-medium text-emerald-800 hover:border-emerald-300"
          >
            <span aria-hidden className="h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
            Open to new roles
          </a>
          <h1 className="text-4xl font-bold tracking-tighter sm:text-6xl">Hi, I&apos;m Hassan</h1>
          <p className="mt-3 max-w-[30rem] text-lg leading-snug sm:text-xl">
            AI engineer and researcher. I build AI systems, research new approaches, and turn ideas into products.
          </p>
          <div className="mt-5 flex flex-wrap gap-1">
            {profiles.map(({ href, label, Icon }) => (
              <a
                key={href}
                href={href}
                aria-label={label}
                title={label}
                className="press grid h-10 w-10 place-items-center rounded-full border border-line text-ink/80 hover:bg-soft hover:text-ink"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>
        <HeroAvatar />
      </div>
    </header>
  )
}

export function About() {
  return (
    <Section id="about" title="About">
      <p className="text-mute">
        I&apos;m a Saudi AI research engineer and a{' '}
        <strong className="font-semibold text-ink">Software Engineering senior at Umm Al-Qura University</strong>. My work
        sits between AI research and software engineering: LLM agents, RAG systems and evaluation pipelines, built and
        shipped as full-stack products. I have{' '}
        <a href="#papers" className="font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
          10 peer-reviewed papers
        </a>
        . Today I am <strong className="font-semibold text-ink">acting Tech Lead at MawHub</strong> and research team lead
        at NAMAA. Before that I was an <strong className="font-semibold text-ink">AI engineer at Lucidya</strong>.
      </p>
      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {numbers.map((n) => (
          <div key={n.label} className="rounded-xl border border-line px-4 py-3">
            <dt className="sr-only">{n.label}</dt>
            <dd className="text-3xl font-bold tracking-tight" style={{ color: `var(--t-${n.track})` }}>
              <CountUp value={n.value} />
            </dd>
            <dd className="text-sm leading-snug text-mute">{n.label}</dd>
          </div>
        ))}
      </dl>
      <Link href="/journey/" className="link mt-5 inline-flex min-h-11 items-center gap-1 text-sm font-medium">
        See my full path since 2023 <span aria-hidden>→</span>
      </Link>
    </Section>
  )
}

/* ---------- Work experience and education ---------- */

export function Experience() {
  return (
    <Section id="experience" title="Work experience">
      <ExperienceList />
    </Section>
  )
}

export function Volunteering() {
  return (
    <Section id="volunteering" title="Volunteering">
      <ExperienceList list={volunteering} shown={3} />
    </Section>
  )
}

const stop = (id: string) => stops.find((s) => s.id === id)!

export function Education() {
  const uqu = stop('uqu-degree')
  const kaust = stop('kaust-academy')
  return (
    <Section id="education" title="Education">
      <ul className="space-y-3">
        <Row logo={uqu.logo} title="Umm Al-Qura University" sub="B.S. Software Engineering · GPA 3.86 / 4.00" when="2023 - 2027" now>
          <p className="text-sm leading-relaxed text-mute">First Honors three years in a row. Graduating in June 2027.</p>
        </Row>
        <Row logo={kaust.logo} title="KAUST Academy" sub="AI Specialization, Advanced stage" when="Oct 2024 - Feb 2025">
          <p className="text-sm leading-relaxed text-mute">{kaust.summary}</p>
        </Row>
      </ul>
    </Section>
  )
}

/* ---------- Projects ---------- */

type Link_ = { label: string; url: string }
type Card = {
  id: string
  image?: string // a screenshot of the live site
  logo?: string // shown instead of a screenshot
  title: string
  when: string
  what: string
  metrics: { value: string; label: string }[]
  tags: string[]
  links: Link_[]
}

const fromWork = (id: string) => projects.find((x) => x.id === id)!
const workCard = (id: string, image: string, when: string, tags: string[]): Card => {
  const p = fromWork(id)
  return { id, image, title: p.title, when, what: p.what, metrics: [p.metric], tags, links: p.links }
}

const CARD_LIST: Card[] = [
  workCard('haakkim', '/projects/haakkim.jpg', 'Nov 2025 - now', ['Arabic LLMs', 'Evaluation', 'Leaderboard', 'IEEE Access']),
  workCard('warfarisk', '/projects/warfarisk.jpg', 'Nov 2026 - now', ['Medical AI', 'Uncertainty', 'Two journal papers']),
  workCard('asalah', '/projects/asalah.jpg', 'Jul 2026 - now', ['Image models', 'Saudi culture', 'Public game']),
  workCard('rdc', '/projects/rdc.jpg', 'May 2026 - now', ['Platform', 'Student club', 'Arabic']),
  {
    id: 'mawhub',
    logo: '/logos/mawhub.png',
    title: 'Maw and the Talent Pool',
    when: 'Aug 2026 - now · MawHub',
    what: 'Maw is a recruiter agent that runs roles and applicants from chat with 26 tools. The Talent Pool finds candidates in a large CV pool with no embeddings.',
    metrics: [
      { value: '84%', label: 'lower cost from caching' },
      { value: '400K', label: 'CVs searched in 1.4 seconds' },
    ],
    tags: ['Agents', '26 tools', 'Search', 'No embeddings'],
    links: [{ label: 'Website', url: 'https://mawhub.io/' }],
  },
  {
    id: 'lucidflow',
    logo: '/logos/lucidya.png',
    title: 'LucidFlow and Ask LuQua',
    when: 'Nov 2025 - Jun 2026 · Lucidya',
    what: "Lucidya's engineering platform. Inside it I built Ask LuQua, which answers engineers' questions from Confluence and the code and cites its sources.",
    metrics: [
      { value: '130+', label: 'engineers use LucidFlow' },
      { value: '2,500', label: 'hours a month saved per 100 engineers, projected' },
    ],
    tags: ['Agentic RAG', 'Code graph', 'AWS Bedrock'],
    links: [{ label: 'Blog', url: 'https://www.lucidya.com/blog/how-our-engineers-built-7-ai-tools-that-save-thousands-of-hours' }],
  },
]
// Newest first by start; when two start together, the one still running first.
const CARDS = newestFirst(CARD_LIST, (c) => c.when.split(' - ')[0], (c) => c.when.split(' - ')[1] ?? '')
const METRIC_COLOURS = ['var(--t-research)', 'var(--t-awards)', 'var(--t-projects)', 'var(--t-experience)', 'var(--t-events)', 'var(--t-education)']

export function Projects() {
  return (
    <Section
      id="projects"
      pill="My projects"
      title="Things I built that people use"
      lead="From an arena that ranks Arabic AI models to a hiring assistant used every day. Each card has the number I watch most."
      wide
    >
      <ul className="grid gap-4 sm:grid-cols-2">
        {CARDS.map((c, i) => {
          const site = c.links.find((l) => !/paper|article|blog/i.test(l.label))
          const paper = c.links.find((l) => /paper/i.test(l.label))
          const blog = c.links.find((l) => /blog/i.test(l.label))
          const press = c.links.find((l) => /article/i.test(l.label))
          return (
            <li key={c.id} className="lift flex flex-col overflow-hidden rounded-xl border border-line bg-white">
              <div className="aspect-[2/1] overflow-hidden border-b border-line bg-soft">
                {c.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.image} alt={`${c.title} home page`} loading="lazy" className="h-full w-full object-cover object-top" />
                ) : (
                  <div className="grid h-full place-items-center bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.logo} alt={c.when.split(' · ')[1]} className="h-12 max-w-[60%] object-contain sm:h-14" />
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-semibold">{c.title}</h3>
                <p className="text-xs text-mute">{c.when}</p>
                <p className="mt-2 text-sm text-mute">{c.what}</p>
                {c.metrics.map((m) => (
                  <p key={m.label} className="mt-2 text-sm first-of-type:mt-3">
                    <span className="text-lg font-bold" style={{ color: METRIC_COLOURS[i] }}>
                      {m.value}
                    </span>{' '}
                    <span className="text-mute">{m.label}</span>
                  </p>
                ))}
                <ul className="mt-3 flex flex-wrap gap-1">
                  {c.tags.map((t) => (
                    <li key={t} className="rounded-md bg-soft px-1.5 py-0.5 text-[11px] font-medium">
                      {t}
                    </li>
                  ))}
                </ul>
                {(site || paper || blog || press) && (
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                    {site && (
                      <a href={site.url} className="press inline-flex min-h-9 items-center gap-1.5 rounded-md bg-ink px-2.5 text-xs font-medium text-white hover:bg-zinc-700">
                        <GlobeIcon className="h-3.5 w-3.5" /> Website
                      </a>
                    )}
                    {paper && (
                      <a href={paper.url} className="press inline-flex min-h-9 items-center gap-1.5 rounded-md bg-ink px-2.5 text-xs font-medium text-white hover:bg-zinc-700">
                        <PaperIcon className="h-3.5 w-3.5" /> Paper
                      </a>
                    )}
                    {blog && (
                      <a href={blog.url} className="press inline-flex min-h-9 items-center gap-1.5 rounded-md bg-ink px-2.5 text-xs font-medium text-white hover:bg-zinc-700">
                        <PaperIcon className="h-3.5 w-3.5" /> Blog
                      </a>
                    )}
                    {press && (
                      <a href={press.url} className="press inline-flex min-h-9 items-center gap-1.5 rounded-md bg-ink px-2.5 text-xs font-medium text-white hover:bg-zinc-700">
                        <PaperIcon className="h-3.5 w-3.5" /> {press.label.replace(/ articles?$/i, '')}
                      </a>
                    )}
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

/* ---------- Papers ---------- */

// The papers shown before "Show more". The list runs newest first.
const FIRST = ['haakkim-ieee', 'warfarisk-jpm', 'warfarisk-ai', 'ketaba-ocr', 'aragenre']

export function Papers() {
  const sorted = newestFirst(papers, (p) => p.when)
  const peer = papers.filter((p) => p.venue !== 'arXiv')
  return (
    <Section
      id="papers"
      pill="Research"
      title="Papers I wrote"
      lead={`${peer.length} peer-reviewed papers, ${peer.filter((p) => p.first).length} as first author, on Arabic language models, evaluation and medical AI. Each line says what the paper found.`}
    >
      <PapersList papers={sorted} selected={FIRST} />
    </Section>
  )
}
