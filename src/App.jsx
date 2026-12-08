import { useEffect, useRef } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { PROJECTS } from './data/projects'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Projects from './pages/Projects'
import ProjectDetail from './components/ProjectDetail'
import Education from './pages/Education'
import WorkExperience from './pages/WorkExperience'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'
import './App.css'

// Routes are bundled together on purpose. Lazy-loading them was measured:
// the route chunks were ~5 KB gzipped in total, and loading them separately
// caused a visible layout shift (Lighthouse CLS ≈ 0.28) on direct visits.

const SITE_NAME = 'Ahmad Ozair Yousufi'
const SITE_URL = 'https://ahmadyousufi.dev'
const DEFAULT_DESCRIPTION = 'Software Development student and commercial QA tester who builds and tests full-stack JavaScript applications. Seeking a 2027 UK software engineering placement.'

const PAGES = {
  '/': { title: 'Software Developer & QA Tester', description: DEFAULT_DESCRIPTION },
  '/projects': { title: 'Projects', description: 'Case studies of NC News, Virtual Exhibition and My Plants: React, Node.js, Express, PostgreSQL and React Native projects by Ahmad Ozair Yousufi.' },
  '/education': { title: 'Education', description: 'BSc (Hons) Software Development with placement year at the University of Staffordshire, Northcoders full-stack bootcamp and earlier study.' },
  '/work-experience': { title: 'Work Experience', description: 'Commercial QA testing at Next 15, freelance and contract web development, and earlier work experience.' },
  '/contact': { title: 'Contact', description: 'Contact Ahmad Ozair Yousufi about a 2027 software engineering placement or a development role.' },
}

function RouteEffects() {
  const { pathname } = useLocation()
  const initialRoute = useRef(true)

  useEffect(() => {
    const normalizedPath = pathname.replace(/\/+$/, '') || '/'
    const project = PROJECTS.find((item) => item.path === normalizedPath)
    const page = project
      ? { title: project.title, description: project.description }
      : PAGES[normalizedPath] || { title: 'Page Not Found', description: DEFAULT_DESCRIPTION }
    const url = SITE_URL + normalizedPath

    document.title = `${page.title} | ${SITE_NAME}`

    const description = document.querySelector('meta[name="description"]')
    if (description) description.setAttribute('content', page.description)

    const robots = document.querySelector('meta[name="robots"]')
    if (robots) robots.setAttribute('content', project || PAGES[normalizedPath] ? 'index, follow' : 'noindex, follow')

    const canonical = document.querySelector('link[rel="canonical"]')
    if (canonical) canonical.setAttribute('href', url)

    const ogUrl = document.querySelector('meta[property="og:url"]')
    if (ogUrl) ogUrl.setAttribute('content', url)
    const ogTitle = document.querySelector('meta[property="og:title"]')
    if (ogTitle) ogTitle.setAttribute('content', document.title)
    const ogDescription = document.querySelector('meta[property="og:description"]')
    if (ogDescription) ogDescription.setAttribute('content', page.description)

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    if (initialRoute.current) {
      initialRoute.current = false
    } else {
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }
  }, [pathname])

  return null
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <RouteEffects />
        <a className="skip-link" href="#main-content">Skip to content</a>
        <div className="app-wrapper">
          <Navbar />
          <main id="main-content" className="main-content" tabIndex={-1}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:projectId" element={<ProjectDetail />} />
              <Route path="/education" element={<Education />} />
              <Route path="/work-experience" element={<WorkExperience />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
