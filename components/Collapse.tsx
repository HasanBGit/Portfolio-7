'use client'

/**
 * Opens and closes its content by animating the height (grid rows 0fr to 1fr) with a fade.
 * Closed content is inert, so it is skipped by Tab and screen readers. Reduced motion: no animation.
 */
export default function Collapse({ open, id, delay = 0, children }: { open: boolean; id?: string; delay?: number; children: React.ReactNode }) {
  return (
    <div
      id={id}
      inert={!open}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      }`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}

/** The round chevron used on every row and "show more" button. It turns to point down when open. */
export function Chevron({ open }: { open: boolean }) {
  return (
    <span aria-hidden className={`inline-block text-lg leading-none text-mute transition-transform duration-300 motion-reduce:transition-none ${open ? 'rotate-90' : ''}`}>
      ›
    </span>
  )
}

/** The dashed full-width "Show N more" button under a list. */
export function MoreButton({ open, onClick, more, less = 'Show less', controls }: { open: boolean; onClick: () => void; more: string; less?: string; controls?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-controls={controls}
      className="press mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line text-sm font-medium text-mute hover:border-zinc-300 hover:bg-soft hover:text-ink"
    >
      {open ? less : more}
      <span aria-hidden className={`inline-block transition-transform duration-300 motion-reduce:transition-none ${open ? '-rotate-90' : 'rotate-90'}`}>
        ›
      </span>
    </button>
  )
}
