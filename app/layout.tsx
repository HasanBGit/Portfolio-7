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
const TITLE = 'Hassan Barmandah, AI engineer'
const DESCRIPTION =
  'Hassan Barmandah, AI engineer and Software Engineering senior at Umm Al-Qura University. Arabic language models, research papers and products.'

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
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Hassan Barmandah, AI engineer' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/og.png'] },
  robots: { index: true, follow: true },
}

// Tells search engines that this page is about one person, so a search for the name can show it properly.
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Hassan Barmandah',
  url: SITE,
  jobTitle: 'AI engineer',
  description: DESCRIPTION,
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Umm Al-Qura University' },
  knowsAbout: ['Arabic language models', 'Natural language processing', 'Retrieval-augmented generation', 'Machine learning'],
  sameAs: [
    'https://github.com/HasanBGIt',
    'https://www.linkedin.com/in/hsnhb/',
    'https://www.kaggle.com/hassan45hb',
    'https://huggingface.co/HassanB4',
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
