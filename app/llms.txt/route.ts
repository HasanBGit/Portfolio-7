import { llmsTxt } from '@/lib/seo'

// Served as /llms.txt (llmstxt.org): a plain summary for AI assistants, built from the site's own content.
export const dynamic = 'force-static'

export function GET() {
  return new Response(llmsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
