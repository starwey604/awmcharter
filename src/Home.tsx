import { CrossPlatformSection } from './sections/CrossPlatformSection'
import { DownloadSection } from './sections/DownloadSection'
import { HeroSection } from './sections/HeroSection'
import { OnboardingSection } from './sections/OnboardingSection'
import { PlaytestSection } from './sections/PlaytestSection'
import { SiteFooter } from './sections/SiteFooter'
import { ToolsSection } from './sections/ToolsSection'

function SectionDivider() {
  return (
    <div className="awmc-divider" aria-hidden="true">
      <span className="awmc-divider-mark" />
    </div>
  )
}

export function Home() {
  return (
    <main className="page-main">
      <HeroSection />
      <SectionDivider />
      <CrossPlatformSection />
      <SectionDivider />
      <PlaytestSection />
      <SectionDivider />
      <ToolsSection />
      <SectionDivider />
      <OnboardingSection />
      <SectionDivider />
      <DownloadSection />
      <SiteFooter />
    </main>
  )
}
