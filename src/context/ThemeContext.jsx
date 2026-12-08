import { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext(null)
const STORAGE_KEY = 'ay-theme'
const THEME_COLORS = { light: '#edf0f4', dark: '#0d1733' }

function systemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// A saved choice wins; otherwise follow the visitor's system setting.
// Must stay in step with the inline script in index.html.
function readInitialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
    // Drop corrupted values so they can't affect later visits.
    if (saved !== null) localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Browsers may deny storage access in privacy-restricted contexts.
  }
  return systemTheme()
}

function hasSavedTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' || saved === 'dark'
  } catch {
    return false
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readInitialTheme)
  const [followsSystem, setFollowsSystem] = useState(() => !hasSavedTheme())

  // Until the visitor picks a theme, keep up with system changes made mid-visit.
  useEffect(() => {
    if (!followsSystem) return undefined
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event) => setTheme(event.matches ? 'dark' : 'light')
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [followsSystem])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
  }, [theme])

  // Only an explicit choice is saved, so visitors who never toggle keep
  // following their system setting.
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    setFollowsSystem(false)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Keep the selected theme usable even when it cannot be persisted.
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
