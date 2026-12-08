import { Link } from 'react-router-dom'
import { EMAIL, GITHUB_URL, LINKEDIN_URL, SOURCE_URL } from '../data/profile'
import ExternalLink from './ExternalLink'
import './Footer.css'

function Footer() {
  const year = new Date().getFullYear()

  const scrollTop = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }

  return (
    <footer className="site-footer">
      <div className="page site-footer__inner">
        <div className="site-footer__contact">
          <p className="site-footer__name">Ahmad Ozair Yousufi</p>
          <p className="muted">Looking for a 2027 UK software engineering placement.</p>
          <a className="site-footer__email" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </div>

        <nav aria-label="Footer navigation">
          <ul className="site-footer__list">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/projects">Projects</Link></li>
            <li><Link to="/work-experience">Experience</Link></li>
            <li><Link to="/education">Education</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </nav>

        <ul className="site-footer__list" aria-label="Profiles">
          <li><ExternalLink href={GITHUB_URL}>GitHub</ExternalLink></li>
          <li><ExternalLink href={LINKEDIN_URL}>LinkedIn</ExternalLink></li>
          <li><ExternalLink href={SOURCE_URL}>Source for this site</ExternalLink></li>
        </ul>
      </div>

      <div className="page">
        <div className="site-footer__base">
          <p className="muted">© {year} Ahmad Ozair Yousufi</p>
          <button type="button" className="site-footer__top" onClick={scrollTop} aria-label="Scroll back to top">
            Back to top
          </button>
        </div>
      </div>
    </footer>
  )
}

export default Footer
