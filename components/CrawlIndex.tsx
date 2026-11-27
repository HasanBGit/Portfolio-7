import { projects, papers, jobs, volunteer } from '@/lib/work'

/**
 * The same record as the tabs, written as plain headings and lists, so search and answer engines (and screen
 * readers) can read all of it without pressing anything. It is generated from content/work.json, so it cannot drift.
 */
export default function CrawlIndex() {
  return (
    <section aria-label="Summary of Hassan Barmandah's work" className="sr-only">
      <h2>About Hassan Barmandah</h2>
      <p>
        Hassan Barmandah is an AI researcher and engineer, and a Software Engineering senior at Umm Al-Qura University in Makkah, Saudi Arabia.
        He builds and evaluates Arabic language models, publishes the research behind them, and leads student teams. He is acting
        Tech Lead at MawHub, a research team lead and board member at NAMAA Community, and Vice President of the R&amp;D Club at
        Umm Al-Qura University.
      </p>
      <h2>Products and projects</h2>
      <ul>
        {projects.map((p) => (
          <li key={p.id}>
            {p.title}: {p.what} {p.part} {p.metric.value} {p.metric.label}.
          </li>
        ))}
      </ul>
      <h2>Research papers</h2>
      <ul>
        {papers.map((p) => (
          <li key={p.id}>
            <a href={p.paper}>{p.title}</a>, {p.venue}, {p.when}. {p.first ? 'First author.' : 'Co-author.'} {p.plain}
          </li>
        ))}
      </ul>
      <h2>Experience</h2>
      <ul>
        {jobs.map((j) => (
          <li key={`${j.org}-${j.role}-${j.when}`}>
            {j.role}, {j.org}, {j.when}. {j.line}
          </li>
        ))}
      </ul>
      <h2>Volunteering and community</h2>
      <ul>
        {volunteer.map((j) => (
          <li key={`${j.org}-${j.role}-${j.when}`}>
            {j.role}, {j.org}, {j.when}. {j.line}
          </li>
        ))}
      </ul>
    </section>
  )
}
