import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

// Search and answer crawlers are welcome. Listing them by name makes that choice explicit.
const bots = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }, ...bots.map((userAgent) => ({ userAgent, allow: '/' }))],
    sitemap: 'https://hsnb.site/sitemap.xml',
    host: 'https://hsnb.site',
  }
}
