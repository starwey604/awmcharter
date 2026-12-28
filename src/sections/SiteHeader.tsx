import { useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { GITHUB_RELEASES_URL } from '../data/releases'
import { AppMark } from '../motion/BrandMotion'
import { useActiveSection, useScrollProgress } from '../motion/useScrollMotion'
import { useTheme } from '../theme/ThemeContext'
import { ThemeToggle } from '../theme/ThemeToggle'

const navItems = [
  { id: 'cross-platform', href: '#cross-platform', label: '跨平台' },
  { id: 'playtest', href: '#playtest', label: '即写即玩' },
  { id: 'tools', href: '#tools', label: '工具箱' },
  { id: 'onboarding', href: '#onboarding', label: '新手入门' },
  { id: 'download', href: '#download', label: '下载' },
] as const

const sectionIds = navItems.map(item => item.id)

export function SiteHeader() {
  const { theme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const progressRef = useRef<HTMLSpanElement | null>(null)
  const activeSection = useActiveSection(sectionIds)

  useScrollProgress(progressRef)

  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#top">
          <AppMark theme={theme} />
          <span>AWMCharter</span>
        </a>

        <nav className="desktop-nav" aria-label="站点导航">
          {navItems.map(item => (
            <a
              key={item.href}
              href={item.href}
              className={activeSection === item.id ? 'is-current' : undefined}
              aria-current={activeSection === item.id ? 'true' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <ThemeToggle />
          <a
            className="header-gh"
            href={GITHUB_RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            title="前往 GitHub Releases"
          >
            <span>Releases</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="menu-btn"
            aria-label={menuOpen ? '关闭导航菜单' : '打开导航菜单'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(v => !v)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="mobile-nav" aria-label="移动端导航">
          {navItems.map(item => (
            <a
              key={item.href}
              href={item.href}
              className={activeSection === item.id ? 'is-current' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <a
            href={GITHUB_RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            onClick={() => setMenuOpen(false)}
          >
            GitHub Releases
          </a>
        </nav>
      )}

      <div className="header-progress-track" aria-hidden="true">
        <span ref={progressRef} className="header-progress-bar" />
      </div>
    </header>
  )
}
