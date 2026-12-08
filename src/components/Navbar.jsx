import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import './Navbar.css'

const NAV_LINKS = [
  { label: 'Projects', to: '/projects' },
  { label: 'Experience', to: '/work-experience' },
  { label: 'Education', to: '/education' },
  { label: 'Contact', to: '/contact' },
]

function isActive(pathname, to) {
  return pathname === to || pathname.startsWith(`${to}/`)
}

function ThemeIcon({ theme }) {
  // A half-filled disc: the filled side shows which theme you would switch to.
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d={theme === 'dark' ? 'M12 3.5a8.5 8.5 0 0 0 0 17z' : 'M12 3.5a8.5 8.5 0 0 1 0 17z'}
        fill="currentColor"
      />
    </svg>
  )
}

function Navbar() {
  const [open, setOpen] = useState(false)
  const menuToggleRef = useRef(null)
  const { pathname } = useLocation()
  const { theme, toggleTheme } = useTheme()

  useEffect(() => { setOpen(false) }, [pathname])

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        menuToggleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className="site-header">
      <nav className="site-nav page" aria-label="Primary navigation">
        <Link to="/" className="wordmark" aria-label="Ahmad Ozair Yousufi, home">
          Ahmad Yousufi
        </Link>

        {/* DOM order (toggle → links → theme) keeps keyboard order matching the layout at every width. */}
        <button
          ref={menuToggleRef}
          type="button"
          className="menu-toggle"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <span aria-hidden="true">{open ? 'Close' : 'Menu'}</span>
        </button>

        <ul id="primary-navigation" className={`site-nav__links${open ? ' is-open' : ''}`}>
          {NAV_LINKS.map(({ label, to }) => {
            const active = isActive(pathname, to)
            return (
              <li key={to}>
                <Link to={to} className="site-nav__link" aria-current={active ? 'page' : undefined}>
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>

        <button
          type="button"
          className="icon-button theme-toggle"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <ThemeIcon theme={theme} />
        </button>
      </nav>
    </header>
  )
}

export default Navbar
