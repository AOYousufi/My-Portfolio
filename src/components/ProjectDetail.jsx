import { Link, useParams } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { PROJECTS, findProjectById } from '../data/projects'
import NotFound from '../pages/NotFound'
import ExternalLink from './ExternalLink'
import SystemSketch from './SystemSketch/SystemSketch'
import RequestTrace from './RequestTrace/RequestTrace'
import './ProjectDetail.css'

function Section({ id, title, children }) {
  return (
    <section className="sheet" aria-labelledby={id}>
      <h2 id={id} className="sheet__label">{title}</h2>
      <div className="sheet__body">{children}</div>
    </section>
  )
}

function NoteList({ items }) {
  return (
    <div className="case-notes">
      {items.map((item) => (
        <div key={item.title} className="case-note">
          <h3 className="subheading">{item.title}</h3>
          <p>{item.body}</p>
        </div>
      ))}
    </div>
  )
}

export default function ProjectDetail() {
  const { projectId } = useParams()
  const project = findProjectById(projectId)

  if (!project) return <NotFound />

  const index = PROJECTS.indexOf(project)
  const nextProject = PROJECTS[(index + 1) % PROJECTS.length]

  return (
    <article className="page case">
      <header className="case__head">
        <p className="case__back"><Link to="/projects">All projects</Link></p>
        <h1 className="display case__title">{project.title}</h1>
        <p className="case__summary">{project.summary}</p>

        <dl className="facts case__facts">
          <div>
            <dt>My part</dt>
            <dd>{project.team}</dd>
          </div>
          <div>
            <dt>Type</dt>
            <dd>{project.category}, {project.subtitle.toLowerCase()}</dd>
          </div>
          <div>
            <dt>Built with</dt>
            <dd>
              <ul className="inline-list">
                {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
              </ul>
            </dd>
          </div>
        </dl>

        <ul className="text-links case__links" aria-label={`${project.title} links`}>
          {project.live && (
            <li><ExternalLink href={project.live}>
              Open the live app
              <ArrowUpRight size={18} className="link-icon" aria-hidden="true" />
            </ExternalLink></li>
          )}
          {project.demo && <li><ExternalLink href={project.demo.url}>{project.demo.label}</ExternalLink></li>}
          {project.repositories.map(({ label, url }) => (
            <li key={url}><ExternalLink href={url}>{label}</ExternalLink></li>
          ))}
        </ul>

        <SystemSketch system={project.system} />
      </header>

      <Section id="problem" title="The problem">
        <p className="case__lead">{project.problem}</p>
      </Section>

      <Section id="what-it-does" title="What it does">
        <div className="stack">
          <p>{project.overview}</p>
          <ul className="case__list">
            {project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
          </ul>
        </div>
      </Section>

      <Section id="my-part" title="My part">
        <p className="case__lead">{project.contribution}</p>
      </Section>

      <Section id="decisions" title="Decisions">
        <NoteList items={project.decisions} />
      </Section>

      {project.challenges.length > 0 && (
        <Section id="challenges" title="Problems I fixed">
          <NoteList items={project.challenges} />
        </Section>
      )}

      <Section id="quality" title="Testing and quality">
        <ul className="case__list">
          {project.quality.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </Section>

      {project.hasTrace && (
        <Section id="request-trace" title="Follow one request">
          <p className="lede case__trace-intro">
            Pick what a client sends. The trace shows which part of the API deals with it, what comes
            back, and which test proves it.
          </p>
          <RequestTrace />
        </Section>
      )}

      <nav className="case__next" aria-label="More projects">
        <p className="muted">Next case study</p>
        <Link to={nextProject.path} className="case__next-link">{nextProject.title}</Link>
      </nav>
    </article>
  )
}
