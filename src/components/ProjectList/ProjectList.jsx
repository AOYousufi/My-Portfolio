import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { PROJECTS } from '../../data/projects'
import ExternalLink from '../ExternalLink'
import SystemSketch from '../SystemSketch/SystemSketch'
import './ProjectList.css'

export default function ProjectList({ headingLevel = 3, compact = false }) {
  const Heading = `h${headingLevel}`

  return (
    <ul className={compact ? 'project-list project-list--compact' : 'project-list'}>
      {PROJECTS.map((project) => (
        <li key={project.id} className="project-row">
          <div className="project-row__text">
            <Heading className="title project-row__title">{project.title}</Heading>
            <p className="project-row__summary">{project.summary}</p>

            {!compact && (
              <dl className="facts project-row__facts">
                <div>
                  <dt>My part</dt>
                  <dd>{project.team}</dd>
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
            )}

            <ul className="text-links">
              <li>
                <Link to={project.path}>Read the {project.title} case study</Link>
              </li>
              {!compact && project.live && (
                <li><ExternalLink href={project.live}>
                  Open the live app<span className="visually-hidden">: {project.title}</span>
                  <ArrowUpRight size={18} className="link-icon" aria-hidden="true" />
                </ExternalLink></li>
              )}
              {!compact && project.demo && (
                <li><ExternalLink href={project.demo.url}>{project.demo.label}</ExternalLink></li>
              )}
            </ul>
          </div>

          {!compact && <SystemSketch system={project.system} compact />}
        </li>
      ))}
    </ul>
  )
}
