import data from '@/content/work.json'

export type Metric = { value: string; label: string }
export type Project = {
  id: string
  title: string
  tag: string
  logo: string | null
  parent?: string
  now?: boolean
  how?: string
  scale?: string
  what: string
  part: string
  metric: Metric
  links: { label: string; url: string }[]
}
export type Paper = {
  id: string
  group: string
  first: boolean
  title: string
  venue: string
  when: string
  plain: string
  paper: string
  code: string | null
  venueLogo: string | null
}
export type Job = {
  org: string
  logo: string | null
  now: boolean
  role: string
  when: string
  line: string
}

export type Side = { id: string; word: string; tab: 'projects' | 'papers' | 'jobs' | 'volunteer'; proof: string }
export const sides = data.sides as Side[]
export const projects = data.projects as Project[]
export const papers = data.papers as Paper[]
export const jobs = data.jobs as Job[]
export const volunteer = (data as unknown as { volunteer: Job[] }).volunteer

export const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')
