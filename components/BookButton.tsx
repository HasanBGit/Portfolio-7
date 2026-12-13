'use client'

import { useEffect } from 'react'
import { getCalApi } from '@calcom/embed-react'

// Set NEXT_PUBLIC_CAL_LINK in .env.local, for example "yourname/30min".
const CAL_LINK = process.env.NEXT_PUBLIC_CAL_LINK ?? 'username/30min'

export default function BookButton({ className = '' }: { className?: string }) {
  useEffect(() => {
    getCalApi({ namespace: '30min' }).then((cal) => {
      cal('ui', { theme: 'light', layout: 'month_view', hideEventTypeDetails: false, styles: { branding: { brandColor: '#14181f' } } })
    })
  }, [])

  return (
    <button
      type="button"
      data-cal-namespace="30min"
      data-cal-link={CAL_LINK}
      data-cal-config='{"layout":"month_view"}'
      className={`inline-flex min-h-12 items-center justify-center rounded-full bg-ink px-6 text-sm font-medium text-white hover:bg-zinc-700 transition-transform duration-150 active:translate-y-px ${className}`}
    >
      Book a 30-minute call
    </button>
  )
}
