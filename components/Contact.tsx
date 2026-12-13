'use client'

import { useState } from 'react'
import BookButton from '@/components/BookButton'
import { profiles, EMAIL, MailIcon, CopyIcon, CheckIcon } from '@/components/Icons'

// One card: the call on the left (what it is, then the button that opens the booking calendar),
// other ways to reach me on the right. Stacks on a phone. The email sits under the card, with a copy button.
const details = [
  { label: 'Length', value: '30 minutes' },
  { label: 'Where', value: 'Video call, link sent by email' },
  { label: 'Time zone', value: 'Riyadh (GMT+3), shown in yours' },
]
const elsewhere = profiles.filter((p) => ['LinkedIn', 'GitHub', 'Google Scholar'].includes(p.label))

function Email() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      location.href = `mailto:${EMAIL}`
    }
  }
  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm">
      <span className="text-mute">Or email me at</span>
      <a href={`mailto:${EMAIL}`} className="link inline-flex min-h-11 items-center gap-1.5 font-medium">
        <MailIcon className="h-4 w-4" />
        {EMAIL}
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Email address copied' : 'Copy email address'}
        className="press inline-flex min-h-9 items-center gap-1.5 rounded-md border border-line bg-white px-2.5 text-xs font-medium hover:border-zinc-300"
      >
        {copied ? <CheckIcon className="h-3.5 w-3.5 text-emerald-600" /> : <CopyIcon className="h-3.5 w-3.5" />}
        <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  )
}

export default function Contact() {
  return (
    <>
      <div className="grid overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-[1.4fr_1fr]">
        <div className="p-5 sm:p-6">
          <h3 className="font-semibold">Book a call</h3>
          <dl className="mt-3 space-y-1.5 text-sm">
            {details.map((d) => (
              <div key={d.label} className="flex gap-3">
                <dt className="w-20 shrink-0 text-mute">{d.label}</dt>
                <dd>{d.value}</dd>
              </div>
            ))}
          </dl>
          <BookButton className="mt-5 w-full sm:w-auto" />
        </div>
        <div className="border-t border-line bg-soft/60 p-5 sm:border-l sm:border-t-0 sm:p-6">
          <h3 className="font-semibold">Or find me on</h3>
          <ul className="mt-3 space-y-1">
            {elsewhere.map(({ href, label, Icon }) => (
              <li key={href}>
                <a href={href} className="press -mx-2 flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm font-medium hover:bg-white">
                  <Icon className="h-5 w-5 shrink-0" />
                  {label}
                  <span aria-hidden className="ml-auto text-mute">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Email />
    </>
  )
}
