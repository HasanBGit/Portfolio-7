import type { ReactNode } from 'react'

/**
 * Two section looks, as on dillion.io:
 * - plain: a small bold heading on the left (About, Work experience, Education)
 * - with `pill`: a black label, a big centred heading and a grey line under it (Projects, Papers...)
 */
export default function Section({
  id,
  title,
  lead,
  pill,
  wide = false,
  children,
}: {
  id: string
  title: ReactNode
  lead?: ReactNode
  pill?: string
  wide?: boolean
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-8 py-8 sm:py-10">
      <div className={`mx-auto px-6 ${wide ? 'max-w-3xl' : 'max-w-2xl'}`}>
        {pill ? (
          <div className="mb-10 text-center">
            <p className="inline-block rounded-lg bg-ink px-3 py-1 text-sm font-medium text-white">{pill}</p>
            <h2 id={`${id}-h`} className="mt-4 text-3xl font-bold tracking-tighter sm:text-5xl">
              {title}
            </h2>
            {lead && <p className="mx-auto mt-4 max-w-[38rem] text-mute sm:text-lg">{lead}</p>}
          </div>
        ) : (
          <div className="mb-4">
            <h2 id={`${id}-h`} className="text-xl font-bold">
              {title}
            </h2>
            {lead && <p className="mt-1 text-mute">{lead}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  )
}
