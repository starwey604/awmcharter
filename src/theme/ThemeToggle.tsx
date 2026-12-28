import { MoonStar, Sparkles } from 'lucide-react'
import { useTheme } from './ThemeContext'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="theme-switch" role="group" aria-label="界面主题切换">
      <button
        type="button"
        className={theme === 'circle' ? 'is-active' : undefined}
        aria-pressed={theme === 'circle'}
        onClick={() => setTheme('circle')}
        title="切换至 Circle 暗色主题"
      >
        <MoonStar size={14} aria-hidden="true" />
        <span>Circle</span>
      </button>
      <button
        type="button"
        className={theme === 'magical' ? 'is-active' : undefined}
        aria-pressed={theme === 'magical'}
        onClick={() => setTheme('magical')}
        title="切换至 Magical 亮色主题"
      >
        <Sparkles size={14} aria-hidden="true" />
        <span>Magical</span>
      </button>
    </div>
  )
}
