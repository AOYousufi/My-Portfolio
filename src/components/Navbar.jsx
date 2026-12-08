import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import markUrl from '../assets/ay-mark.svg'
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

function Navbar() {
  const [open, setOpen] = useState(false)
  const navRef = useRef(null)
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
    const onPointerDown = (event) => {
      if (!navRef.current?.contains(event.target)) setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  const ThemeIcon = theme === 'dark' ? Sun : Moon
  const MenuIcon = open ? X : Menu

  return (
    <header className="site-header">
      <nav ref={navRef} className="site-nav page" aria-label="Primary navigation">
        <Link to="/" className="wordmark" aria-label="Ahmad Yousufi, home">
          <img src={markUrl} alt="" width="32" height="32" className="wordmark__mark" />
          <span className="wordmark__name">Ahmad Yousufi</span>
        </Link>

        <button
          ref={menuToggleRef}
          type="button"
          className="icon-button menu-toggle"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <MenuIcon size={20} aria-hidden="true" />
        </button>

        <ul id="primary-navigation" className={`site-nav__links${open ? ' is-open' : ''}`}>
          {NAV_LINKS.map(({ label, to }) => {
            const active = isActive(pathname, to)
            return (
              <li key={to}>
                <Link
                  to={to}
                  className="site-nav__link"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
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
          <ThemeIcon size={20} aria-hidden="true" />
        </button>
      </nav>
    </header>
  )
}

export default Navbar
