// Anonymous visitor counter. Stores a random id, a visit count, a timestamp and the visitor's country code. No IPs, no cities.

interface Env {
  DB: D1Database
  ALLOWED_ORIGIN: string
}

const HALF_HOUR = 30 * 60 * 1000
const MAX_STARS = 2000
const BOT = /bot|crawl|spider|slurp|preview|headless|curl|wget|python|node-fetch/i
const ID = /^[a-z0-9-]{16,64}$/i

const cors = (env: Env, req: Request) => {
  const origin = req.headers.get('Origin') ?? ''
  const ok = origin === env.ALLOWED_ORIGIN || /^http:\/\/localhost(:\d+)?$/.test(origin)
  return {
    'Access-Control-Allow-Origin': ok ? origin : env.ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  }
}

const json = (env: Env, req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(env, req) },
  })

async function snapshot(env: Env) {
  const { results } = await env.DB.prepare('SELECT n, visits FROM visitors ORDER BY n LIMIT ?').bind(MAX_STARS).all()
  const total = (await env.DB.prepare('SELECT COUNT(*) AS c FROM visitors').first<{ c: number }>())?.c ?? 0
  const rows = await env.DB.prepare(
    'SELECT country, COUNT(*) AS c FROM visitors WHERE country IS NOT NULL GROUP BY country',
  ).all<{ country: string; c: number }>()
  const countries: Record<string, number> = {}
  for (const r of rows.results) countries[r.country] = r.c
  return { stars: results as { n: number; visits: number }[], total, countries }
}

// Cloudflare sends a 2-letter code; XX (unknown) and T1 (Tor) are stored as null.
const countryOf = (req: Request): string | null => {
  const c = String((req as any).cf?.country ?? '').toUpperCase()
  return /^[A-Z]{2}$/.test(c) && c !== 'XX' && c !== 'T1' ? c : null
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url)
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env, req) })

    if (url.pathname === '/stars' && req.method === 'GET') {
      return json(env, req, await snapshot(env))
    }

    if (url.pathname === '/visit' && req.method === 'POST') {
      if (BOT.test(req.headers.get('User-Agent') ?? '')) return json(env, req, { ignored: true })
      let id = ''
      try {
        id = String(((await req.json()) as { id?: unknown }).id ?? '')
      } catch {
        return json(env, req, { error: 'bad body' }, 400)
      }
      if (!ID.test(id)) return json(env, req, { error: 'bad id' }, 400)

      const now = Date.now()
      const country = countryOf(req)
      const row = await env.DB.prepare('SELECT n, visits, last_visit, country FROM visitors WHERE id = ?')
        .bind(id)
        .first<{ n: number; visits: number; last_visit: number; country: string | null }>()

      let you: { n: number; visits: number; country: string | null }
      if (!row) {
        const r = await env.DB.prepare('INSERT INTO visitors (id, visits, last_visit, country) VALUES (?, 1, ?, ?)')
          .bind(id, now, country)
          .run()
        you = { n: Number(r.meta.last_row_id), visits: 1, country }
      } else {
        // Visitors recorded before the country column get it on their next visit.
        const keep = row.country ?? country
        if (now - row.last_visit > HALF_HOUR) {
          await env.DB.prepare('UPDATE visitors SET visits = visits + 1, last_visit = ?, country = COALESCE(country, ?) WHERE id = ?')
            .bind(now, country, id)
            .run()
          you = { n: row.n, visits: row.visits + 1, country: keep }
        } else {
          if (!row.country && country) await env.DB.prepare('UPDATE visitors SET country = ? WHERE id = ?').bind(country, id).run()
          you = { n: row.n, visits: row.visits, country: keep }
        }
      }
      const snap = await snapshot(env)
      return json(env, req, { you, ...snap })
    }

    return json(env, req, { error: 'not found' }, 404)
  },
}
