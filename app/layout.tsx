import type { Metadata, Viewport } from 'next'
import { Geist, Silkscreen } from 'next/font/google'
import './globals.css'
import Dock from '@/components/Dock'
import Intro from '@/components/Intro'
import { INTRO_KEY } from '@/lib/intro'
import { SITE, NAME, TITLE, DESCRIPTION, SAME_AS, jsonLd } from '@/lib/seo'

// One clean face for headings and text.
const geist = Geist({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})
// Pixel face, used only for Pixel Hassan's speech bubble.
const pixel = Silkscreen({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-pixel',
  display: 'swap',
})

export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light' }

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  // Sub-pages give their own title and get "| Hassan Barmandah" added.
  title: { default: TITLE, template: `%s | ${NAME}` },
  description: DESCRIPTION,
  applicationName: NAME,
  authors: [{ name: NAME, url: SITE }],
  creator: NAME,
  keywords: [NAME, 'Hassan Haitham', 'AI engineer', 'AI researcher', 'Arabic NLP', 'LLM agents', 'RAG', 'LLM evaluation', 'Umm Al-Qura University', 'Saudi Arabia'],
  alternates: { canonical: '/' },
  // The icons come from app/icon.png, app/apple-icon.png and app/favicon.ico (scripts/build-icons.py).
  openGraph: {
    type: 'profile',
    firstName: 'Hassan',
    lastName: 'Barmandah',
    username: 'hsnhb',
    locale: 'en_US',
    url: '/',
    siteName: NAME,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: '/og.png', width: 1200, height: 630, type: 'image/png', alt: "Hi, I'm Hassan: AI engineer and researcher, with Pixel Hassan" }],
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@hsn7_k',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: '/og.png', alt: "Hi, I'm Hassan: AI engineer and researcher" }],
  },
  robots: {
    index: true,
    follow: true,
    // Lets search show a large image preview and full-length snippets.
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  category: 'technology',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${pixel.variable}`} suppressHydrationWarning>
      <head>
        {/* The opening scene: decided here, before the first paint, so neither the page nor the scene flashes. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(location.pathname==='/'&&!location.hash&&!localStorage.getItem('${INTRO_KEY}')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.setAttribute('data-intro','');setTimeout(function(){d.removeAttribute('data-intro')},5000)}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <Intro />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()) }} />
        {/* rel="me" ties this site to the same person's profiles, for search and identity checks. */}
        {SAME_AS.map((href) => (
          <link key={href} rel="me" href={href} />
        ))}
        <link rel="alternate" type="text/plain" href="/llms.txt" title="Summary for AI assistants" />
        {children}
        <Dock />
      </body>
    </html>
  )
}
