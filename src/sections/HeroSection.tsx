import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { GITHUB_RELEASES_URL, detectUserPlatform } from '../data/releases'
import { BrandMotion } from '../motion/BrandMotion'
import { duration } from '../motion/timeline'
import { useBrandIntro } from '../motion/useBrandIntro'
import { useTheme } from '../theme/ThemeContext'

const platformLabels = {
  windows: 'Windows',
  linux: 'Linux',
  android: 'Android',
} as const

export function HeroSection() {
  const { theme } = useTheme()
  const { phase, pose, contentVisible } = useBrandIntro()
  const detected = detectUserPlatform()

  return (
    <section
      id="top"
      className={`hero-section is-${phase} ${contentVisible ? 'content-visible' : 'content-hidden'}`}
      aria-label="AWMCharter 概览"
    >
      <div className="hero-inner">
        <h1 className="sr-only">AWMCharter — Advanced Wheel Music-Game Charter</h1>

        <div className="hero-lockup">
          <BrandMotion time={duration} pose={pose} theme={theme} compact />
        </div>

        <div className="hero-copy">
          <p className="hero-kicker">新工具，新体验</p>
          <p className="hero-lead">为所有人打造的跨平台轮式音游制谱器</p>

          <div className="hero-cta">
            <a className="btn-primary" href="#download">
              <span>{detected ? `下载 ${platformLabels[detected]} 版` : '下载 AWMCharter'}</span>
              <ArrowDown size={17} aria-hidden="true" />
            </a>
            <a className="btn-secondary" href="#tools">
              <span>了解顺手工具</span>
            </a>
            <a
              className="hero-release-link"
              href={GITHUB_RELEASES_URL}
              target="_blank"
              rel="noreferrer"
            >
              <span>GitHub Releases</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <a className="hero-scroll-cue" href="#cross-platform" aria-label="向下浏览特性介绍">
        <span className="hero-scroll-line" aria-hidden="true" />
      </a>
    </section>
  )
}
