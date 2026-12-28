import { useState } from 'react'
import { BookOpen, CheckCircle2, Code2, RotateCcw, Wrench } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { ShowcaseMedia } from '../components/ShowcaseMedia'

const wheelButtons = Array.from({ length: 8 }, (_, idx) => {
  const angle = ((idx * 45 + 22.5 - 90) * Math.PI) / 180
  return {
    num: idx + 1,
    cx: Number((42 + 30 * Math.cos(angle)).toFixed(2)),
    cy: Number((42 + 30 * Math.sin(angle)).toFixed(2)),
  }
})

const shortcuts = [
  { keys: 'Space', label: '原地试玩 / 暂停' },
  { keys: 'Alt + ←/→', label: '按拍微调光标' },
  { keys: 'F8', label: '定位下一处语法错误' },
] as const

function MiniWheelPreview({ fixed }: { fixed: boolean }) {
  const start = wheelButtons[0]!
  const end = wheelButtons[4]!

  return (
    <div className={`mini-wheel-box ${fixed ? 'is-valid' : 'is-error'}`} aria-hidden="true">
      <svg viewBox="0 0 84 84" className="mini-wheel-svg">
        <circle cx="42" cy="42" r="30" className="mini-wheel-ring" />
        <line
          x1={start.cx}
          y1={start.cy}
          x2={end.cx}
          y2={end.cy}
          className="mini-wheel-slide"
        />
        {wheelButtons.map(btn => {
          const isEndpoint = btn.num === 1 || btn.num === 5
          return (
            <circle
              key={btn.num}
              cx={btn.cx}
              cy={btn.cy}
              r={isEndpoint ? 3.6 : 2.1}
              className={isEndpoint ? 'mini-wheel-node is-active' : 'mini-wheel-node'}
            />
          )
        })}
      </svg>
      <span className="mini-wheel-caption">{fixed ? '1→5 [8:1]' : '待修正'}</span>
    </div>
  )
}

export function OnboardingSection() {
  const [fixed, setFixed] = useState(false)

  return (
    <section id="onboarding" className="section-block" aria-labelledby="onboarding-title">
      <div className="editorial-head">
        <Reveal className="editorial-eyebrow">
          <span className="awmc-pill">零门槛起步</span>
        </Reveal>

        <Reveal className="editorial-head-main" delay={40}>
          <h2 id="onboarding-title">
            <span className="clause">第一次写谱，</span>
            <span className="clause">也不用四处找教程</span>
          </h2>
        </Reveal>

        <Reveal className="editorial-head-aside" delay={80}>
          <p className="section-desc">
            写谱不该从翻找零散文档开始。AWMCharter 内置从基础谱面语法到各项工具的交互式指引，
            配合实时语法错误定位与示例曲目，打开软件就能边看边练；当你熟悉之后，同样可以随时切回纯文本编辑器与快捷键工作流，自由掌控每一处细节。
          </p>
        </Reveal>
      </div>

      <div className="onboarding-spread">
        <Reveal className="onboarding-card onboarding-primary awmc-card with-brackets" delay={90}>
          <div className="onboarding-card-head">
            <span className="chip-icon" aria-hidden="true">
              <BookOpen size={17} />
            </span>
            <div>
              <h3>内置交互指引 &amp; 示例曲目</h3>
              <p>开箱自带示范曲，边动手边熟悉盘面与工具</p>
            </div>
          </div>
          <ShowcaseMedia slot="onboarding" />
        </Reveal>

        <Reveal className="onboarding-card onboarding-code-card awmc-card" delay={150}>
          <div className="onboarding-card-head">
            <span className="chip-icon" aria-hidden="true">
              <Code2 size={17} />
            </span>
            <div>
              <h3>实时错误定位 &amp; 纯文本工作流</h3>
              <p>点击下方高亮片段，体验实时校验与圆盘联动反馈</p>
            </div>
          </div>

          <div className="code-preview" aria-label="谱面语法与实时校验交互示意">
            <div className="code-preview-bar">
              <span>Irregular · MASTER</span>
              <button
                type="button"
                className={`code-fix-btn ${fixed ? 'is-fixed' : ''}`}
                onClick={() => setFixed(v => !v)}
              >
                {fixed ? (
                  <>
                    <RotateCcw size={12} aria-hidden="true" />
                    <span>重置报错</span>
                  </>
                ) : (
                  <>
                    <Wrench size={12} aria-hidden="true" />
                    <span>一键修复</span>
                  </>
                )}
              </button>
            </div>

            <div className="code-preview-body">
              <pre>
                <code>
                  <span className="code-line">
                    <i className="ln">1</i>
                    <span className="tok-key">(160)</span>
                    <span className="tok-num">{'{8}'}</span> 1, 2, 3, 4,
                  </span>
                  <span className="code-line">
                    <i className="ln">2</i>5/6, 7-3<span className="tok-str">[8:1]</span>, , 8h
                    <span className="tok-str">[4:1]</span>,
                  </span>
                  <span className={`code-line ${fixed ? 'is-fixed' : 'is-error'}`}>
                    <i className="ln">3</i>1-5
                    <button
                      type="button"
                      className={fixed ? 'tok-interactive is-fixed' : 'tok-interactive is-err'}
                      onClick={() => setFixed(v => !v)}
                      title={fixed ? '点击还原为报错状态' : '点击修复为 [8:1]'}
                    >
                      {fixed ? '[8:1]' : '[8:0]'}
                    </button>
                    , 2b, 4/5, ,
                  </span>
                  <span className="code-line">
                    <i className="ln">4</i>
                    <span className="tok-num">{'{16}'}</span> 1,2,3,4,5,6,7,8,
                  </span>
                  <span className="code-line">
                    <i className="ln">5</i>
                    <span className="tok-num">{'{4}'}</span> 1^4<span className="tok-str">[4:2]</span>, 5^8
                    <span className="tok-str">[4:2]</span>,
                  </span>
                </code>
              </pre>

              <MiniWheelPreview fixed={fixed} />
            </div>

            <div className={`code-diag ${fixed ? 'is-ok' : ''}`} role="status" aria-live="polite">
              {fixed ? (
                <>
                  <CheckCircle2 size={14} className="diag-ok-icon" aria-hidden="true" />
                  <span>校验通过 · 0 错误 — 已实时生成 1→5 直线滑条预览</span>
                </>
              ) : (
                <>
                  <span className="diag-dot" aria-hidden="true" />
                  <span>第 3 行：滑条时值分子需大于 0，点击 [8:0] 立即修复</span>
                </>
              )}
            </div>
          </div>

          <div className="shortcut-strip" aria-label="纯文本工作流快捷方式">
            {shortcuts.map(item => (
              <div key={item.keys} className="shortcut-item">
                <kbd>{item.keys}</kbd>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
