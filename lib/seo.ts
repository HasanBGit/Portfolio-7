// One place for what search engines, answer engines (ChatGPT, Perplexity, Google AI answers) and
// link previews say about Hassan. Built from the same content files as the page, so it cannot drift.
import { papers, projects } from '@/lib/work'
import { groups, volunteering, groupSpan } from '@/lib/experience'
import { profiles, EMAIL } from '@/components/Icons'

export const SITE = 'https://hsnb.site'
export const NAME = 'Hassan Barmandah'
export const TITLE = 'Hassan Barmandah | AI Engineer and Researcher'
export const DESCRIPTION =
  'Saudi AI engineer and researcher. Builds LLM agents, RAG systems and evaluation tools that work for Arabic speakers. 10 peer-reviewed papers. Acting Tech Lead at MawHub.'
export const LINE = 'AI engineer and researcher. I build AI systems, research new approaches, and turn ideas into products.'
export const SAME_AS = profiles.map((p) => p.href)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** "24 Oct 2026" to "2026-10-24", "Oct 2026" to "2026-10". */
export function isoDate(when: string) {
  const year = when.match(/\b(20\d\d)\b/)?.[1]
  const m = MONTHS.findIndex((x) => when.includes(x)) + 1
  const day = when.match(/^(\d{1,2}) /)?.[1]
  if (!year) return undefined
  return [year, m ? String(m).padStart(2, '0') : null, m && day ? day.padStart(2, '0') : null].filter(Boolean).join('-')
}

export const AWARDS = [
  'Merit, AIREA 2026, 2nd International Competition on AI in Education (Hong Kong)',
  '1st place, Tourism Innovation Hackathon (2026)',
  '1st place, AI Glossary Challenge, ICAIRE (2026)',
  'First Honors, Umm Al-Qura University, three years in a row',
  'Award, Smart Methods (2025)',
]

export const KNOWS_ABOUT = [
  'LLM agents',
  'Agent harnesses',
  'Retrieval-augmented generation',
  'LLM evaluation',
  'Arabic NLP',
  'Fine-tuning (LoRA, QLoRA)',
  'Vision-language models',
  'Full-stack software engineering',
]

const personId = `${SITE}/#person`

/** schema.org graph: the profile page, the website, the person, and every paper with him as author. */
export function jsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${SITE}/#profile`,
        url: `${SITE}/`,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: 'en',
        dateModified: new Date().toISOString(),
        primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/og.png`, width: 1200, height: 630 },
        mainEntity: { '@id': personId },
        isPartOf: { '@id': `${SITE}/#website` },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        url: `${SITE}/`,
        name: NAME,
        inLanguage: 'en',
        publisher: { '@id': personId },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: NAME,
        givenName: 'Hassan',
        familyName: 'Barmandah',
        alternateName: ['Hassan Haitham', 'Hassan Haitham Barmandah', 'H. Barmandah'],
        url: `${SITE}/`,
        image: `${SITE}/icon.png`,
        jobTitle: 'AI Engineer and Researcher',
        description: DESCRIPTION,
        nationality: { '@type': 'Country', name: 'Saudi Arabia' },
        affiliation: { '@type': 'CollegeOrUniversity', name: 'Umm Al-Qura University', url: 'https://uqu.edu.sa' },
        alumniOf: { '@type': 'EducationalOrganization', name: 'KAUST Academy' },
        worksFor: [
          { '@type': 'Organization', name: 'MawHub', url: 'https://mawhub.io' },
          { '@type': 'Organization', name: 'NAMAA Community' },
        ],
        knowsAbout: KNOWS_ABOUT,
        award: AWARDS,
        email: `mailto:${EMAIL}`,
        sameAs: SAME_AS,
      },
      ...papers.map((p) => ({
        '@type': 'ScholarlyArticle',
        '@id': `${SITE}/#paper-${p.id}`,
        name: p.title,
        abstract: p.plain,
        url: p.paper,
        datePublished: isoDate(p.when),
        isPartOf: { '@type': 'Periodical', name: p.venue },
        author: { '@id': personId },
        ...(p.code ? { isBasedOn: p.code } : {}),
      })),
    ],
  }
}

/** The plain-text summary served at /llms.txt (llmstxt.org), for answer engines and AI assistants. */
export function llmsTxt() {
  const live = projects.filter((p) => p.links.length && !p.parent)
  const lines = [
    `# ${NAME}`,
    '',
    `> ${DESCRIPTION}`,
    '',
    `${NAME} (also listed as Hassan Haitham) is a Software Engineering senior at Umm Al-Qura University in Makkah, Saudi Arabia, graduating in June 2027 with a 3.86/4.00 GPA. He is acting Tech Lead at MawHub and board member and research team lead at NAMAA Community. Before that he was an AI engineer at Lucidya, where 130+ engineers use LucidFlow.`,
    '',
    '## Pages',
    `- [Portfolio](${SITE}/): about, experience, volunteering, education, projects, papers, GitHub activity, contact.`,
    `- [Journey](${SITE}/journey/): every job, project, paper, award and event since 2023, dated, newest first.`,
    `- [Book a 30-minute call](${SITE}/#contact)`,
    '',
    '## Contact',
    'Open to new roles and research positions.',
    `- Email: ${EMAIL}`,
    '',
    '## Experience',
    ...groups.flatMap((g) => g.roles.map((r) => `- ${r.role}, ${g.org} (${r.start} - ${r.end}). ${r.points[0]}`)),
    '',
    '## Volunteering',
    ...volunteering.map((g) => `- ${g.roles.map((r) => r.role).join(', then ')}, ${g.org} (${groupSpan(g)}).`),
    '',
    '## Products',
    ...live.map((p) => `- [${p.title}](${p.links[0].url}): ${p.what} ${p.metric.value} ${p.metric.label}.`),
    '',
    '## Research papers',
    ...papers.map((p) => `- [${p.title}](${p.paper}), ${p.venue}, ${p.when.replace(/^\d+ /, '')}.${p.first ? ' First author.' : ''} ${p.plain}`),
    '',
    '## Awards',
    ...AWARDS.map((a) => `- ${a}`),
    '',
    '## Profiles',
    ...profiles.map((p) => `- [${p.label}](${p.href})`),
    '',
  ]
  return lines.join('\n')
}
