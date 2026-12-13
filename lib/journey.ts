import data from '@/content/journey.json'

export type Track = 'experience' | 'projects' | 'research' | 'awards' | 'events' | 'education'

export type Stop = {
  id: string
  track: Track
  title: string
  org: string
  date: string // ISO day, used for ordering
  exact: boolean // false when only the month is on file
  when: string
  summary: string
  logo: string | null
  link: string | null
  big: { value: string; label: string; placeholder?: boolean }
}

export type Pivot = { date: string; label: string; when: string } // date: ISO day, places it on the line

export const TRACKS: { key: Track; label: string }[] = [
  { key: 'experience', label: 'Experience' },
  { key: 'projects', label: 'Projects' },
  { key: 'research', label: 'Research papers' },
  { key: 'awards', label: 'Awards and press' },
  { key: 'events', label: 'Events' },
  { key: 'education', label: 'Education' },
]

export const stops = (data.stops as Stop[]).slice().sort((a, b) => a.date.localeCompare(b.date))
export type Figure = { value: string; label: string; note: string; stops: string[] }
export const headline = data.headline as { group: string; about: string; items: Figure[] }[]
export const pivots = data.pivots as Pivot[]

export const trackLabel = (t: Track) => TRACKS.find((x) => x.key === t)!.label

/** The domain a stop links to, shown on the link so people can see where it goes. */
export const linkLabel = (url: string) => {
  const host = new URL(url).hostname.replace(/^www\./, '')
  if (host === 'drive.google.com') return 'Open the letter'
  return host
}

/** Month and year only: "13 Dec 2026, planned" and "15 to 21 Feb 2025" both show as the month. */
export const shownWhen = (when: string) => when.replace(/,.*$/, '').replace(/^\d{1,2}( to \d{1,2})? /, '')
