'use client'

import { useEffect, useState } from 'react'

export type Star = { n: number; visits: number }
export type Sky = {
  stars: Star[] // every other visitor
  total: number // unique visitors, including you
  you: Star & { country?: string } // country is a 2-letter code, missing when unknown
  countries: Record<string, number> // unique visitors per country code, unknown ones left out
  sample: boolean // true while the other stars are made-up placeholders
}

const KEY = 'hb-visitor'
const ID_KEY = 'hb-visitor-id'
const API = process.env.NEXT_PUBLIC_STARS_API // e.g. https://portfolio-stars.<you>.workers.dev
const HALF_HOUR = 30 * 60 * 1000
const SAMPLE_COUNT = 240

// Placeholder visitors until the Cloudflare counter is live. Deterministic, so the sky is stable.
function sampleStars(): Star[] {
  let s = 7
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
  return Array.from({ length: SAMPLE_COUNT }, (_, i) => ({
    n: i + 1,
    visits: rnd() < 0.7 ? 1 : 1 + Math.ceil(rnd() * 11),
  }))
}

// Clearly fake spread for the offline sample.
const SAMPLE_COUNTRIES: Record<string, number> = { US: 41, DE: 23, GB: 19, IN: 17, FR: 12, BR: 9, JP: 7, EG: 6, AU: 4 }

// One visit is recorded per page load, however many components ask for the sky.
let cached: Promise<Sky | null> | null = null

async function loadLive(api: string): Promise<Sky> {
  let id = ''
  try {
    id = localStorage.getItem(ID_KEY) || ''
    if (!id) localStorage.setItem(ID_KEY, (id = crypto.randomUUID()))
  } catch {
    id = crypto.randomUUID() // blocked storage: counts as a new star this time
  }
  const res = await fetch(`${api}/visit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id }),
  })
  if (!res.ok) throw new Error(String(res.status))
  const d = (await res.json()) as { you?: Star & { country?: string | null }; stars: Star[]; total: number; countries?: Record<string, number> }
  if (!d.you) throw new Error('ignored') // bots are not counted
  const you = { n: d.you.n, visits: d.you.visits, country: d.you.country || undefined }
  return { stars: d.stars.filter((x) => x.n !== you.n), total: d.total, you, countries: d.countries ?? {}, sample: false }
}

// With an API set, a failed call resolves to null: never show made-up data in place of real data.
function loadSky(): Promise<Sky | null> {
  if (cached) return cached
  if (API) {
    cached = loadLive(API).catch(() => null)
    return cached
  }
  cached = loadSample()
  return cached
}

function loadSample(): Promise<Sky> {
  const others = sampleStars()
  let you: Star = { n: others.length + 1, visits: 1 }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null') as (Star & { last: number }) | null
    if (saved) {
      you = { n: saved.n, visits: saved.visits + (Date.now() - saved.last > HALF_HOUR ? 1 : 0) }
    }
    localStorage.setItem(KEY, JSON.stringify({ ...you, last: Date.now() }))
  } catch {
    // Private window or blocked storage: you are a new star this time.
  }
  return Promise.resolve({ stars: others, total: others.length + 1, you, countries: SAMPLE_COUNTRIES, sample: true })
}

// `loading` until the call settles; `failed` when the live API was set but did not answer.
export function useSkyStatus() {
  const [state, setState] = useState<{ sky: Sky | null; loading: boolean }>({ sky: null, loading: true })
  useEffect(() => {
    loadSky().then((sky) => setState({ sky, loading: false }))
  }, [])
  return { sky: state.sky, loading: state.loading, failed: !state.loading && !state.sky }
}

export function useSky() {
  return useSkyStatus().sky
}
