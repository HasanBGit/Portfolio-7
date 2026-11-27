'use client'

import { useEffect } from 'react'
import { glideTo } from '@/lib/glide'

/** Links that point at a place on this page (#work, #journey, #book) glide there instead of jumping. */
export default function AnchorScroll() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const a = (e.target as Element).closest?.('a[href^="#"]') as HTMLAnchorElement | null
      const id = a?.getAttribute('href')?.slice(1)
      const el = id ? document.getElementById(id) : null
      if (!a || !el) return
      e.preventDefault()
      glideTo(el, 16).then(() => history.replaceState(null, '', `#${id}`))
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  return null
}
