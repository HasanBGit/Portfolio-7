import { Hero, About, Experience, Volunteering, Education, Projects, Papers } from '@/components/Home'
import WorkedWith from '@/components/WorkedWith'
import GitHubGraph from '@/components/GitHubGraph'
import VisitorMap from '@/components/VisitorMap'
import Section from '@/components/Section'
import Contact from '@/components/Contact'
import CrawlIndex from '@/components/CrawlIndex'

export default function Page() {
  return (
    <>
      <Hero />
      <main>
        <About />
        <Experience />
        <Volunteering />
        <Education />
        <Projects />
        <Papers />
        <WorkedWith />
        <GitHubGraph />
        <VisitorMap />
        <Section
          id="contact"
          pill="Contact"
          title="Get in touch"
          lead="I'm open to new roles and research positions. Book a call, email me, or message me on LinkedIn."
        >
          <Contact />
        </Section>
        <CrawlIndex />
      </main>
    </>
  )
}
