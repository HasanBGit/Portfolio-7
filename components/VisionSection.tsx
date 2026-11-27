const steps = [
  {
    title: 'Keep learning from the best',
    text: 'Study and work with strong teams, in Saudi Arabia and abroad, to see how the best work is done.',
    now: 'Next',
  },
  {
    title: 'Turn research into things people use',
    text: 'Haakkim, Asalah and LucidFlow already do this. Each one is a live site or tool.',
    now: 'Doing it',
  },
  {
    title: 'Bring it home',
    text: 'Share what I learn with young Saudis through talks, workshops and speaking tours across the country, so they can build and research too.',
    now: 'The goal',
  },
]

const leading = [
  'I take responsibility for the whole result',
  'I plan programs for other students',
  'I explain research to people outside the field',
  'I connect students with mentors',
  'I teach AI to young students',
]
const learning = [
  'I change fields when the work needs it',
  'I take courses outside my degree',
  'I join stronger teams to see how they work',
  'I try an idea quickly',
  'I publish results that did not work',
]

function Column({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="font-display text-base font-semibold">{title}</h3>
      <ul className="mt-2">
        {items.map((t) => (
          <li key={t} className="flex h-14 items-center border-b border-line font-medium leading-snug">
            {t}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The goal, in his own words from the statements of purpose, and what is already happening toward it. */
export default function VisionSection() {
  return (
    <section id="vision" aria-labelledby="vision-h" className="mx-auto max-w-5xl scroll-mt-6 px-[max(1rem,env(safe-area-inset-left))] py-24">
      <h2 id="vision-h" className="font-display text-3xl font-semibold tracking-tight">
        Where this is going
      </h2>
      <p className="mt-4 max-w-[48ch] text-mute">
        I am a Software Engineering senior at Umm Al-Qura University and an AI engineer. I build Arabic AI systems, publish the research behind them, and lead teams of students.
      </p>
      <blockquote className="mt-8 max-w-[40rem] border-l-2 border-ink pl-5 text-xl leading-snug">
        Research should not end with a benchmark or a paper. It should lead to systems people can use, and it should train the next young Saudi researchers to build them.
      </blockquote>

      <ol className="relative mt-14 grid gap-10 sm:grid-cols-3 sm:gap-8">
        <span aria-hidden className="absolute left-[5px] top-2 bottom-2 w-px bg-line sm:left-0 sm:right-0 sm:top-[5px] sm:bottom-auto sm:h-px sm:w-auto" />
        {steps.map((s, i) => (
          <li key={s.title} className="relative pl-8 sm:pl-0 sm:pt-8">
            <span
              aria-hidden
              className="absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full ring-4 ring-ground sm:top-0"
              style={{ background: ['var(--t-research)', 'var(--t-projects)', 'var(--t-education)'][i] }}
            />
            <p className="text-sm text-mute">{s.now}</p>
            <h3 className="mt-1 font-display text-lg font-semibold leading-snug sm:min-h-[3.25rem]">{s.title}</h3>
            <p className="mt-2 text-sm">{s.text}</p>
          </li>
        ))}
      </ol>

      <div className="mt-16 grid gap-x-12 gap-y-12 md:grid-cols-2">
        <Column title="How I lead" items={leading} />
        <Column title="How I learn" items={learning} />
      </div>
    </section>
  )
}
