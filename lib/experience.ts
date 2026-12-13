import data from '@/content/experience.json'
import { newestFirst } from '@/lib/dates'

export type Role = { role: string; start: string; end: string; points: string[]; links?: { label: string; url: string }[] }
export type Group = { org: string; logo: string | null; roles: Role[] }

// Places I am still at come first, then the ones that ended; each part newest first by its latest role.
// Inside a place, roles are newest first by start.
const current = (g: Group) => g.roles.some((r) => r.end === 'Present')
const sorted = (list: Group[]): Group[] => {
  const withRoles = list.map((g) => ({ ...g, roles: newestFirst(g.roles, (r) => r.start, (r) => r.end) }))
  const byLatest = (gs: Group[]) => newestFirst(gs, (g) => g.roles[0].start, (g) => g.roles[0].end)
  return [...byLatest(withRoles.filter(current)), ...byLatest(withRoles.filter((g) => !current(g)))]
}

export const groups = sorted(data.groups as Group[])
export const volunteering = sorted(data.volunteering as Group[])

/** "Aug 2026 - Present", or one month when a role started and ended in the same month. */
export const span = (start: string, end: string) => (start === end ? start : `${start} - ${end}`)

/** The whole time at one place: from its first role's start to its latest role's end. */
export const groupSpan = (g: Group) => span(g.roles[g.roles.length - 1].start, g.roles.some((r) => r.end === 'Present') ? 'Present' : g.roles[0].end)
