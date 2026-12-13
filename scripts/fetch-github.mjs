// Fetches HasanBGit's public contribution data and writes content/github.json.
// Never fails the build: with no token or a failed request it keeps the committed file.
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const USER = 'HasanBGit'
const OUT = fileURLToPath(new URL('../content/github.json', import.meta.url))
const token = process.env.GH_STATS_TOKEN || process.env.GITHUB_TOKEN

const keep = (why) => {
  console.log(`fetch-github: ${why}; kept the committed content/github.json`)
  process.exit(0)
}

if (!token) keep('no GH_STATS_TOKEN or GITHUB_TOKEN set')

const query = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel weekday } }
      }
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      totalPullRequestReviewContributions
      restrictedContributionsCount
      totalRepositoriesWithContributedCommits
    }
    repositories(first: 4, privacy: PUBLIC, isFork: false, ownerAffiliations: OWNER, orderBy: {field: PUSHED_AT, direction: DESC}) {
      nodes { name description url stargazerCount primaryLanguage { name color } pushedAt }
    }
  }
}`

try {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio-fetch' },
    body: JSON.stringify({ query, variables: { login: USER } }),
  })
  const json = await res.json()
  const u = json?.data?.user
  if (!res.ok || !u) keep(`request failed (${res.status})`)

  const c = u.contributionsCollection
  const cal = c.contributionCalendar
  const out = {
    user: USER,
    fetchedAt: new Date().toISOString(),
    total: cal.totalContributions,
    weeks: cal.weeks.map((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: d.contributionLevel, weekday: d.weekday }))),
    totals: {
      commits: c.totalCommitContributions,
      pullRequests: c.totalPullRequestContributions,
      issues: c.totalIssueContributions,
      reviews: c.totalPullRequestReviewContributions,
      restricted: c.restrictedContributionsCount,
      repositories: c.totalRepositoriesWithContributedCommits,
    },
    repos: u.repositories.nodes.map((r) => ({
      name: r.name,
      description: r.description,
      url: r.url,
      stars: r.stargazerCount,
      language: r.primaryLanguage ? { name: r.primaryLanguage.name, color: r.primaryLanguage.color } : null,
      pushedAt: r.pushedAt,
    })),
  }
  await writeFile(OUT, JSON.stringify(out) + '\n')
  console.log(`fetch-github: wrote ${out.total} contributions to content/github.json`)
} catch (e) {
  keep(`request error (${e?.message ?? 'unknown'})`)
}
