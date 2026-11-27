import Journey from '@/components/Journey'
import WorkSection from '@/components/WorkSection'
import VisionSection from '@/components/VisionSection'
import BookButton from '@/components/BookButton'
import SummaryStrip from '@/components/SummaryStrip'
import VisitorToast from '@/components/VisitorToast'
import SkyBackground from '@/components/SkyBackground'
import JourneyNudge from '@/components/JourneyNudge'
import AnchorScroll from '@/components/AnchorScroll'
import CrawlIndex from '@/components/CrawlIndex'
import BookInline from '@/components/BookInline'

const links = [
  { href: 'https://github.com/HasanBGIt', label: 'GitHub' },
  { href: 'https://www.linkedin.com/in/hsnhb/', label: 'LinkedIn' },
  { href: 'https://huggingface.co/HassanB4', label: 'Hugging Face' },
  { href: 'https://scholar.google.com/citations?hl=en&user=2VzOr0kAAAAJ', label: 'Google Scholar' },
  { href: 'https://x.com/hsn7_k', label: 'X' },
]

export default function Page() {
  return (
    <>
      <SkyBackground />
      <VisitorToast />
      <JourneyNudge />
      <AnchorScroll />
      <header className="mx-auto max-w-5xl px-[max(1rem,env(safe-area-inset-left))] pb-16 pt-16 sm:pt-24">
        <h1 className="font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-7xl">
          Hassan
          <br />
          Barmandah
        </h1>
        <p className="mt-10 max-w-[36rem] border-l-2 border-ink pl-5 text-xl leading-snug">
          I asked GPT-4.1 questions in my Saudi dialect and it answered in Egyptian. Since then I have been working out why
          models work for some people and not others: how they are trained, tested and run.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#work" className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-ground transition-transform duration-150 active:translate-y-px">
            What I built
          </a>
          <a href="#journey" className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm font-medium transition-colors">
            The path
          </a>
          <a href="#book" className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm font-medium transition-colors">
            Book a meeting
          </a>
          {links.slice(0, 4).map((l) => (
            <a key={l.href} href={l.href} className="inline-flex min-h-11 items-center px-2 text-sm text-mute underline decoration-line underline-offset-4">
              {l.label}
            </a>
          ))}
        </div>
        <div className="mt-16">
          <SummaryStrip />
        </div>
      </header>

      <main>
        <WorkSection />
        <Journey />
        <CrawlIndex />
        <VisionSection />

        <section id="book-section" className="mx-auto max-w-5xl scroll-mt-4 px-[max(1rem,env(safe-area-inset-left))] pb-32 pt-8" aria-labelledby="book">
          <h2 id="book" className="scroll-mt-8 font-display text-3xl font-semibold tracking-tight">
            Book with me: a meeting, 30 minutes
          </h2>
          <p className="mt-3 max-w-[48ch] text-mute">A video call. Bring a project, a paper or a question.</p>
          <BookButton className="mt-6 w-full sm:hidden" />
          <BookInline />
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-mute">
          <nav aria-label="Profiles" className="flex flex-wrap gap-x-6">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="inline-flex min-h-11 min-w-11 items-center justify-center underline decoration-line underline-offset-4">
                {l.label}
              </a>
            ))}
          </nav>
          <p>Hassan</p>
        </div>
      </footer>
    </>
  )
}
