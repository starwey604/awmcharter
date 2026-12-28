import { ArrowUpRight } from 'lucide-react'
import { GITHUB_RELEASES_URL, GITHUB_REPO_URL } from '../data/releases'
import { AppMark } from '../motion/BrandMotion'
import { useTheme } from '../theme/ThemeContext'

export function SiteFooter() {
  const { theme } = useTheme()

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <AppMark theme={theme} />
          <div>
            <strong>AWMCharter</strong>
            <p>Advanced Wheel Music-Game Charter · SilkenKite 出品</p>
          </div>
        </div>

        <div className="footer-links">
          <a href={GITHUB_REPO_URL} target="_blank" rel="noreferrer">
            GitHub 项目页 <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a href={GITHUB_RELEASES_URL} target="_blank" rel="noreferrer">
            Releases 发行包 <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a href="mailto:moonfeather120@outlook.com">联系开发者</a>
        </div>
      </div>

      <p className="footer-note">
        AWMCharter 为独立开发的第三方轮式音游谱面创作工具，与任何商业音乐游戏及其开发或运营方无隶属或官方授权关系。
      </p>
    </footer>
  )
}
