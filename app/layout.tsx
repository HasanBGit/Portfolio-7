import type { Metadata } from 'next'
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google'
import './globals.css'

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})
const body = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

const SITE = 'https://hsnb.site'
const TITLE = 'Hassan Barmandah, AI Researcher and Engineer'
const DESCRIPTION =
  'AI researcher and engineer, Software Engineering senior at Umm Al-Qura University. Arabic language models, research papers and products.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  authors: [{ name: 'Hassan Barmandah', url: SITE }],
  icons: { icon: '/HassanLogo.png', apple: '/HassanLogo.png' },
  openGraph: {
    type: 'website',
    url: SITE,
    siteName: 'Hassan Barmandah',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Hassan Barmandah, AI Researcher and Engineer' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/og.png'] },
  robots: {
    index: true,
    follow: true,
    // Lets search show a large image preview and full-length snippets.
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
}

// Tells search engines and answer engines that this page is about one person, and where else that person is online.
const personId = `${SITE}/#person`
const person = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfilePage',
      '@id': `${SITE}/#profile`,
      url: SITE,
      name: TITLE,
      inLanguage: 'en',
      dateModified: new Date().toISOString(),
      primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/og.png`, width: 1200, height: 630 },
      mainEntity: { '@id': personId },
    },
    {
      '@type': 'Person',
      '@id': personId,
      name: 'Hassan Barmandah',
      alternateName: 'H. Barmandah',
      url: SITE,
      image: `${SITE}/HassanLogo.png`,
      jobTitle: ['AI researcher', 'AI engineer'],
      description: DESCRIPTION,
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Umm Al-Qura University', url: 'https://uqu.edu.sa' },
      worksFor: [
        { '@type': 'Organization', name: 'MawHub' },
        { '@type': 'Organization', name: 'NAMAA Community' },
      ],
      knowsAbout: [
        'Arabic language models',
        'Arabic NLP',
        'Retrieval-augmented generation',
        'LLM evaluation',
        'Machine learning',
        'Software engineering',
      ],
      sameAs: [
        'https://github.com/HasanBGIt',
        'https://www.linkedin.com/in/hsnhb/',
        'https://huggingface.co/HassanB4',
        'https://scholar.google.com/citations?hl=en&user=2VzOr0kAAAAJ',
        'https://x.com/hsn7_k',
      ],
    },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        {children}
      </body>
    </html>
  )
}
