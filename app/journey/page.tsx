import type { Metadata } from 'next'
import Link from 'next/link'
import { stops } from '@/lib/journey'
import JourneyTimeline from '@/components/JourneyTimeline'

const JOURNEY_TITLE = 'My path since 2023'
const JOURNEY_DESCRIPTION =
  "Every job, project, research paper, award and event on Hassan Barmandah's path since 2023, newest first, with the numbers behind each one."

export const metadata: Metadata = {
  title: JOURNEY_TITLE,
  description: JOURNEY_DESCRIPTION,
  alternates: { canonical: '/journey/' },
  openGraph: {
    type: 'website',
    url: '/journey/',
    siteName: 'Hassan Barmandah',
    title: `${JOURNEY_TITLE} | Hassan Barmandah`,
    description: JOURNEY_DESCRIPTION,
    images: [{ url: '/og-journey.png', width: 1200, height: 630, type: 'image/png', alt: "My path since 2023: Hassan Barmandah's journey" }],
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@hsn7_k',
    title: `${JOURNEY_TITLE} | Hassan Barmandah`,
    description: JOURNEY_DESCRIPTION,
    images: [{ url: '/og-journey.png', alt: "My path since 2023: Hassan Barmandah's journey" }],
  },
}

export default function JourneyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 pb-32 pt-10 sm:pt-16">
      <header data-enter>
        <Link href="/" className="link -ml-1 inline-flex min-h-11 items-center px-1 text-sm text-mute">
          ← Back to Hassan Barmandah
        </Link>
        <h1 className="mt-3 text-4xl font-bold tracking-tighter sm:text-5xl">My path since 2023</h1>
        <p className="mt-3 max-w-[38rem] text-mute sm:text-lg">
          Every job, project, paper, award and event, newest first. {stops.length} stops, with the number behind each one.
        </p>
      </header>
      <div className="mt-8">
        <JourneyTimeline />
      </div>
    </main>
  )
}
