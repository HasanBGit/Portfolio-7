import Section from '@/components/Section'
import GitHubLive, { type GitHubSnapshot } from '@/components/GitHubLive'
import data from '@/content/github.json'

const LEVELS: Record<string, number> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
}

// The committed file is the first paint and the fallback; GitHubLive swaps in live data in the browser.
const initial: GitHubSnapshot = {
  total: data.total,
  weeks: data.weeks.map((w) => w.map((d) => ({ date: d.date, count: d.count, weekday: d.weekday, level: LEVELS[d.level] ?? 0 }))),
}

export default function GitHubGraph() {
  return (
    <Section
      id="github"
      pill="GitHub"
      title="What I ship on GitHub"
      lead="The same contribution graph as my GitHub profile, loaded live from GitHub each time you visit."
      wide
    >
      <GitHubLive initial={initial} />
    </Section>
  )
}
