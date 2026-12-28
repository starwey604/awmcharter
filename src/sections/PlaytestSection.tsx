import { Play, RotateCcw, SlidersHorizontal, Zap } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { ShowcaseMedia } from '../components/ShowcaseMedia'

const flowSteps = [
  {
    index: '01',
    icon: Zap,
    title: '无需导出与切软件',
    desc: '写谱与试玩共享同一条时间轴，零格式转换等待',
  },
  {
    index: '02',
    icon: Play,
    title: '带预备拍原地开打',
    desc: '在任意小节一键试玩，自动留出预备拍平滑切入',
  },
  {
    index: '03',
    icon: RotateCcw,
    title: '打完即回刚才小节',
    desc: '暂停或结束后直接回到原编辑光标继续调整',
  },
  {
    index: '04',
    icon: SlidersHorizontal,
    title: '按键与触控细致判定',
    desc: '围绕实机手感调校，让“看着合理”与“打着顺手”同步完成',
  },
] as const

const hudSpecs = [
  { label: '预备拍切入', value: '自动留出 1 小节' },
  { label: '输入模式', value: '键鼠 / 多点触控' },
  { label: '中断回跳', value: '暂停即回原光标' },
] as const

export function PlaytestSection() {
  return (
    <section id="playtest" className="section-block" aria-labelledby="playtest-title">
      <div className="playtest-split">
        <Reveal className="playtest-visual" direction="left">
          <figure className="visual-card awmc-card with-brackets">
            <div className="device-bar">
              <span className="device-label">
                <span className="live-beat-dot" aria-hidden="true" />
                实机试玩预览 · Playtest
              </span>
              <span className="device-song">BPM 160 · 按键 &amp; 触控判定</span>
            </div>

            <ShowcaseMedia slot="playtest" />

            <dl className="playtest-hud-bar">
              {hudSpecs.map(spec => (
                <div key={spec.label} className="playtest-hud-cell">
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
          </figure>
        </Reveal>

        <Reveal className="playtest-copy" direction="right" delay={80}>
          <span className="awmc-pill">即写即玩</span>
          <h2 id="playtest-title">
            <span className="clause">写完这一小节，</span>
            <span className="clause">立刻上手试手感</span>
          </h2>
          <p className="section-desc">
            不用导出文件，也不用在多个软件之间来回切换。在任意位置点击试玩，即可带上预备拍直接进入演奏；
            打完或暂停后一键回到刚才的小节继续修改。围绕实机体验细致打磨按键与触控判定，让“看起来合理”和“打起来顺手”同步完成。
          </p>

          <ol className="playtest-flow">
            {flowSteps.map(({ index, icon: Icon, title, desc }) => (
              <li key={title} className="playtest-step">
                <span className="playtest-step-index" aria-hidden="true">{index}</span>
                <div className="playtest-step-body">
                  <div className="playtest-step-title">
                    <Icon size={15} aria-hidden="true" />
                    <strong>{title}</strong>
                  </div>
                  <p>{desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  )
}
