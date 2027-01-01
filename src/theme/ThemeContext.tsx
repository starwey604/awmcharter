import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type ThemeId = 'circle' | 'magical'

const STORAGE_KEY = 'awmc-theme'

interface ThemeContextValue {
  theme: ThemeId
  setTheme: (next: ThemeId) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'circle',
  setTheme: () => {},
  toggleTheme: () => {},
})

export function resolveInitialTheme(): ThemeId {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme
    if (attr === 'circle' || attr === 'magical') return attr
  }
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'circle' || saved === 'magical') return saved
    } catch {
      // ignore storage errors
    }
    if (window.matchMedia?.('(prefers-color-scheme: light)').matches) {
      return 'magical'
    }
  }
  return 'circle'
}

export function applyThemeToDocument(theme: ThemeId) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = theme
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', theme === 'magical' ? '#FAF6EC' : '#12151C')
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(resolveInitialTheme)

  useEffect(() => {
    applyThemeToDocument(theme)
  }, [theme])

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-color-scheme: light)')
    const onChange = (event: MediaQueryListEvent) => {
      try {
        if (window.localStorage.getItem(STORAGE_KEY)) return
      } catch {
        // ignore storage errors
      }
      setThemeState(event.matches ? 'magical' : 'circle')
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  function setTheme(next: ThemeId) {
    setThemeState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // ignore storage errors
    }
  }

  function toggleTheme() {
    setTheme(theme === 'circle' ? 'magical' : 'circle')
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
