import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  return [
    { url: 'https://hsnb.site/', lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: 'https://hsnb.site/journey/', lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
  ]
}
