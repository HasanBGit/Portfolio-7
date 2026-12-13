import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  // hover: styles only on devices with a mouse, so a tap on a phone does not leave them stuck on.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        ground: 'var(--ground)',
        panel: 'var(--panel)',
        ink: 'var(--ink)',
        mute: 'var(--mute)',
        line: 'var(--line)',
        accent: 'var(--accent)',
        soft: 'var(--soft)',
        experience: 'var(--t-experience)',
        education: 'var(--t-education)',
        projects: 'var(--t-projects)',
        research: 'var(--t-research)',
        awards: 'var(--t-awards)',
        events: 'var(--t-events)',
      },
      fontFamily: {
        display: ['var(--font-body)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        pixel: ['var(--font-pixel)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config
