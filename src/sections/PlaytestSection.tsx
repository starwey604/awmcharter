import { Play, RotateCcw, SlidersHorizontal, Zap } from 'lucide-react'
import { ShowcaseMedia } from '../components/ShowcaseMedia'

const highlights = [
  { icon: Zap, title: '无需导出与切软件', desc: '写谱与试玩共享同一条时间轴，零格式转换等待' },
  { icon: Play, title: '带预备拍原地开打', desc: '在任意小节一键试玩，自动留出预备拍平滑切入' },
  { icon: RotateCcw, title: '打完即回刚才小节', desc: '暂停或结束后直接回到原编辑光标继续调整' },
  { icon: SlidersHorizontal, title: '按键与触控细致判定', desc: '围绕实机手感调校，让“看着合理”与“打着顺手”同步完成' },
] as const

export function PlaytestSection() {
  return (
    <section id="playtest" className="section-block" aria-labelledby="playtest-title">
      <div className="split-layout">
        <div className="split-copy">
          <span className="awmc-pill">即写即玩</span>
          <h2 id="playtest-title">写完这一小节，立刻上手试手感</h2>
          <p className="section-desc">
            不用导出文件，也不用在多个软件之间来回切换。在任意位置点击试玩，即可带上预备拍直接进入演奏；
            打完或暂停后一键回到刚才的小节继续修改。围绕实机体验细致打磨按键与触控判定，让“看起来合理”和“打起来顺手”同步完成。
          </p>

          <ul className="feature-grid">
            {highlights.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="feature-chip">
                <span className="chip-icon" aria-hidden="true"><Icon size={16} /></span>
                <div>
                  <strong>{title}</strong>
                  <p>{desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="split-visual">
          <figure className="visual-card awmc-card with-brackets">
            <div className="device-bar">
              <span className="device-label">实机试玩预览 · Playtest</span>
              <span className="device-song">按键 &amp; 触控判定</span>
            </div>
            <ShowcaseMedia slot="playtest" />
          </figure>
        </div>
      </div>
    </section>
  )
}
