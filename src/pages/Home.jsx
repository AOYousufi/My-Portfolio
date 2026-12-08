import { Link } from 'react-router-dom'
import ProjectList from '../components/ProjectList/ProjectList'
import ExternalLink from '../components/ExternalLink'
import { EXPERIENCE } from '../data/experience'
import { EMAIL, GITHUB_URL, LINKEDIN_URL } from '../data/profile'
import portrait352Avif from '../assets/portrait-352.avif'
import portrait704Avif from '../assets/portrait-704.avif'
import portrait352 from '../assets/portrait-352.jpg'
import portrait704 from '../assets/portrait-704.jpg'
import './Home.css'

const [MOST_RECENT_ROLE] = EXPERIENCE

function Home() {
  return (
    <>
      <section className="hero page" aria-labelledby="hero-heading">
        <div className="hero__text">
          <h1 id="hero-heading" className="display hero__name">Ahmad Ozair Yousufi</h1>
          <p className="hero__statement">
            I build web apps and look for what breaks.
          </p>
          <p className="hero__detail">
            I study Software Development at the University of Staffordshire. At Next 15,
            I tested launch updates across three websites and more than 21 countries.
          </p>
          <p className="hero__placement">I’m looking for a 2027 UK software engineering placement.</p>
          <div className="button-row">
            <Link to="/projects" className="button">View projects</Link>
            <a href={`mailto:${EMAIL}`} className="button button--quiet">Email me</a>
          </div>
          <ul className="text-links hero__profiles">
            <li><ExternalLink href={GITHUB_URL}>GitHub</ExternalLink></li>
            <li><ExternalLink href={LINKEDIN_URL}>LinkedIn</ExternalLink></li>
          </ul>
        </div>

        <figure className="hero__portrait">
          <picture>
            <source type="image/avif" srcSet={`${portrait352Avif} 352w, ${portrait704Avif} 704w`} sizes="(min-width: 900px) 352px, 88px" />
            <img
              src={portrait352}
              srcSet={`${portrait352} 352w, ${portrait704} 704w`}
              sizes="(min-width: 900px) 352px, 88px"
              width="352"
              height="440"
              alt="Portrait of Ahmad Ozair Yousufi"
              fetchPriority="high"
            />
          </picture>
          <figcaption>
            <span className="hero__interest-label">Away from my desk</span>
            <span className="hero__interest">I play volleyball.</span>
          </figcaption>
        </figure>
      </section>

      <div className="page">
        <section className="sheet home-work" aria-labelledby="work-heading">
          <h2 id="work-heading" className="sheet__label">Selected work</h2>
          <div className="sheet__body">
            <ProjectList compact />
          </div>
        </section>

        <section className="sheet" aria-labelledby="experience-heading">
          <h2 id="experience-heading" className="sheet__label">Experience</h2>
          <div className="sheet__body">
            <article>
              <h3 className="heading">{MOST_RECENT_ROLE.role}, {MOST_RECENT_ROLE.company}</h3>
              <p className="muted home-role__meta">{MOST_RECENT_ROLE.period}, {MOST_RECENT_ROLE.location}</p>
              <p className="home-role__note">
                I checked how launch pages looked and behaved across browsers and screen sizes,
                including Safari, and wrote up the defects in Jira so the team could act on them.
              </p>
            </article>
            <p>
              <Link to="/work-experience" className="home__more">Read the full experience history</Link>
            </p>
          </div>
        </section>

        <section className="sheet" aria-labelledby="contact-heading">
          <h2 id="contact-heading" className="sheet__label">Contact</h2>
          <div className="sheet__body home-contact">
            <p className="heading home-contact__line">
              Recruiting for a 2027 placement? Email me directly.
            </p>
            <a href={`mailto:${EMAIL}`} className="home-contact__email">{EMAIL}</a>
            <p className="muted">
              Or use the <Link to="/contact">contact page</Link>, which also has my LinkedIn and GitHub.
            </p>
          </div>
        </section>
      </div>
    </>
  )
}

export default Home
