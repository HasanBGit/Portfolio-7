'use client'

import { useEffect, useState } from 'react'

export type Star = { n: number; visits: number }
export type Sky = {
  stars: Star[] // every other visitor
  total: number // unique visitors, including you
  you: Star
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

// One visit is recorded per page load, however many components ask for the sky.
let cached: Promise<Sky> | null = null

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
  const d = (await res.json()) as { you?: Star; stars: Star[]; total: number }
  if (!d.you) throw new Error('ignored') // bots are not counted
  const you = d.you
  return { stars: d.stars.filter((x) => x.n !== you.n), total: d.total, you, sample: false }
}

function loadSky(): Promise<Sky> {
  if (cached) return cached
  if (API) {
    cached = loadLive(API).catch(() => loadSample())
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
  return Promise.resolve({ stars: others, total: others.length + 1, you, sample: true })
}

export function useSky() {
  const [sky, setSky] = useState<Sky | null>(null)
  useEffect(() => {
    loadSky().then(setSky)
  }, [])
  return sky
}
