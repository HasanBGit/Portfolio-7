import Section from '@/components/Section'
import { evenSize } from '@/lib/logos'

// Grouped by how Hassan worked with each one. Logos belong to their owners.
const GROUPS = [
  {
    title: 'Companies and teams',
    logos: [
      { src: '/logos/mawhub.png', name: 'MawHub' },
      { src: '/logos/lucidya.png', name: 'Lucidya' },
      { src: '/logos/namaa.png', name: 'NAMAA Community' },
      { src: '/logos/synapse.png', name: 'Synapse' },
      { src: '/logos/smartmethods.png', name: 'Smart Methods' },
      { src: '/logos/uptrail.png', name: 'Uptrail' },
    ],
  },
  {
    title: 'Research labs and universities',
    logos: [
      { src: '/logos/kacst.png', name: 'KACST' },
      { src: '/logos/kaust.png', name: 'KAUST Academy' },
      { src: '/logos/alfaisal.png', name: 'Alfaisal University AI Center' },
      { src: '/logos/smail.png', name: 'Specialized Med AI Lab' },
      { src: '/logos/kku.png', name: 'King Khalid University' },
      { src: '/logos/uqu.png', name: 'Umm Al-Qura University' },
    ],
  },
  {
    title: 'Volunteering and communities',
    logos: [
      { src: '/logos/rdc.png', name: 'R&D Club, Umm Al-Qura University' },
      { src: '/logos/cohere.png', name: 'Cohere' },
      { src: '/logos/gsr.png', name: 'Global Students Research Conference' },
    ],
  },
  {
    title: 'Published at',
    logos: [
      { src: '/logos/ieee.png', name: 'IEEE Access' },
      { src: '/logos/acl.png', name: 'ACL Anthology' },
      { src: '/logos/sigarab.png', name: 'SIGARAB, ArabicNLP' },
      { src: '/logos/ai-mdpi.png', name: 'AI (MDPI)' },
      { src: '/logos/jpm.png', name: 'Journal of Personalized Medicine' },
      { src: '/logos/arxiv.png', name: 'arXiv' },
    ],
  },
]

export default function WorkedWith() {
  return (
    <Section id="worked-with" pill="Worked with" title="Places I have worked with" lead="Companies, labs and universities I worked for or with, and where my papers are published." wide>
      <div className="space-y-12">
        {GROUPS.map((g) => (
          <div key={g.title}>
            <h3 className="text-center text-xs font-medium uppercase tracking-wide text-mute">{g.title}</h3>
            <ul className="mt-5 flex flex-wrap justify-center gap-y-7">
              {g.logos.map((l) => (
                <li key={l.name} className="flex h-14 w-1/3 min-w-0 items-center justify-center px-2 sm:w-1/4 sm:px-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={l.src}
                    alt={l.name}
                    title={l.name}
                    loading="lazy"
                    {...evenSize(l.src)}
                    className="h-auto max-w-full object-contain transition-transform duration-200 hover:scale-105 motion-reduce:transition-none"
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}
