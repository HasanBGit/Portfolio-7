'use client'

import { glideTo } from '@/lib/glide'

/** A way past the journey for people who only came to book a meeting. It glides there. */
export default function SkipToMeeting({ className = '' }: { className?: string }) {
  return (
    <a
      href="#book"
      onClick={(e) => {
        e.preventDefault()
        const el = document.getElementById('book')
        if (el) glideTo(el, 16)
      }}
      className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-ground/80 px-4 text-sm font-medium backdrop-blur transition-colors ${className}`}
    >
      Skip to the meeting
      <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 2v10M3 8l4 4 4-4" />
      </svg>
    </a>
  )
}
