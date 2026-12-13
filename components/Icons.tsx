import { siGithub, siX, siGooglescholar, siHuggingface } from 'simple-icons'

// Line icons (Lucide shapes) for the menu, and the real brand marks (Simple Icons, CC0) for profiles.
type P = { className?: string }
const line = (children: React.ReactNode) =>
  function Icon({ className = 'h-5 w-5' }: P) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
        {children}
      </svg>
    )
  }
const brand = (path: string) =>
  function Icon({ className = 'h-[18px] w-[18px]' }: P) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
        <path d={path} />
      </svg>
    )
  }

export const HomeIcon = line(
  <>
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <path d="M9 22V12h6v10" />
  </>,
)
export const CodeIcon = line(
  <>
    <path d="m16 18 6-6-6-6" />
    <path d="m8 6-6 6 6 6" />
  </>,
)
export const PaperIcon = line(
  <>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6M16 13H8M16 17H8" />
  </>,
)
export const PathIcon = line(
  <>
    <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
    <path d="M9 3v15M15 6v15" />
  </>,
)
export const CalendarIcon = line(
  <>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </>,
)
export const LinkedInIcon = line(
  <>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </>,
)
export const GlobeIcon = line(
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
  </>,
)
export const MailIcon = line(
  <>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-10 6L2 7" />
  </>,
)
export const CopyIcon = line(
  <>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </>,
)
export const CheckIcon = line(<path d="M20 6 9 17l-5-5" />)
export const GitHubIcon = brand(siGithub.path)
export const XIcon = brand(siX.path)
export const ScholarIcon = brand(siGooglescholar.path)
export const HuggingFaceIcon = brand(siHuggingface.path)

// The address on Hassan's CVs.
export const EMAIL = 'hassanhbarmandah@gmail.com'

export const profiles = [
  { href: 'https://github.com/HasanBGit', label: 'GitHub', Icon: GitHubIcon },
  { href: 'https://www.linkedin.com/in/hsnhb/', label: 'LinkedIn', Icon: LinkedInIcon },
  { href: 'https://scholar.google.com/citations?hl=en&user=2VzOr0kAAAAJ', label: 'Google Scholar', Icon: ScholarIcon },
  { href: 'https://huggingface.co/HassanB4', label: 'Hugging Face', Icon: HuggingFaceIcon },
  { href: 'https://x.com/hsn7_k', label: 'X', Icon: XIcon },
]
