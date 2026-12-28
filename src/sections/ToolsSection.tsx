import { useState, type KeyboardEvent } from 'react'
import { AudioWaveform, Disc3, Sliders } from 'lucide-react'
import { ShowcaseMedia } from '../components/ShowcaseMedia'
import type { ShowcaseSlot } from '../data/showcase'

interface ToolTab {
  id: string
  tabLabel: string
  title: string
  summary: string
  slot: ShowcaseSlot
  icon: typeof Disc3
  bullets: readonly string[]
}

const toolTabs: readonly ToolTab[] = [
  {
    id: 'disc-edit',
    tabLabel: '盘面直编',
    title: '盘面直编',
    summary:
      '直接在圆盘上点选创建音符、拖拽已有音符调整位置、可视化切换长按与滑条时值，并在多条滑条路径候选中一键定稿；圆盘操作与谱面代码实时双向同步。',
    slot: 'tool-disc',
    icon: Disc3,
    bullets: [
      '圆盘点选创建音符、拖拽即改位置',
      '可视化调整长按与滑条时值',
      '多条滑条路径候选一键定稿',
      '图形操作与谱面代码实时双向同步',
    ],
  },
  {
    id: 'pick-tempo',
    tabLabel: '智能采音与测速',
    title: '智能采音与测速',
    summary:
      '支持整曲或局部选段的自动测速与手动打拍测速。内置音频分析可一键辅助采音，也能按节拍手打录制后开启声学智能吸附，自动校准细微早晚偏移，省去大量机械对齐时间。',
    slot: 'tool-pick',
    icon: AudioWaveform,
    bullets: [
      '整曲与局部选段自动测速 / 手动打拍测速',
      '本地音频分析一键辅助采音，离线无需上传',
      '手打录制配合声学智能吸附自动校准偏移',
      '省去繁琐重复的机械对拍工作',
    ],
  },
  {
    id: 'sync-align',
    tabLabel: '毫秒级音画对轨',
    title: '毫秒级音画对轨',
    summary:
      '音轨波形支持无级缩放，拖动拍线或以 ±1 ms 步进微调首拍偏移；同时提供音轨与 PV 视频双轨对齐视图与拖动即时试听，把每一拍稳稳卡在鼓点上。',
    slot: 'tool-sync',
    icon: Sliders,
    bullets: [
      '音轨波形无级缩放，清晰看清瞬态鼓点',
      '拖动拍线或 ±1 ms 步进精细微调首拍偏移',
      '音轨与 PV 视频双轨对齐视图',
      '拖动即时试听，把每一拍稳稳卡在鼓点上',
    ],
  },
]

export function ToolsSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const current = toolTabs[activeIndex] ?? toolTabs[0]!

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      setActiveIndex(i => (i + 1) % toolTabs.length)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      setActiveIndex(i => (i - 1 + toolTabs.length) % toolTabs.length)
    }
  }

  return (
    <section id="tools" className="section-block" aria-labelledby="tools-title">
      <div className="section-head centered">
        <span className="awmc-pill">顺手工具</span>
        <h2 id="tools-title">把繁琐的环节，交给顺手的工具</h2>
        <p className="section-desc">
          无论是辅助创作还是微调细节，这里都有为你准备好的工具
        </p>
      </div>

      <div className="tools-tabs" role="tablist" aria-label="核心编辑工具" onKeyDown={onKeyDown}>
        {toolTabs.map((tab, index) => {
          const Icon = tab.icon
          const selected = index === activeIndex
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              className={selected ? 'tool-tab is-active' : 'tool-tab'}
              onClick={() => setActiveIndex(index)}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{tab.tabLabel}</span>
            </button>
          )
        })}
      </div>

      <div
        id={`panel-${current.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${current.id}`}
        className="tools-panel awmc-card with-brackets"
      >
        <div className="tools-panel-copy">
          <div className="tools-panel-index">0{activeIndex + 1} / 0{toolTabs.length}</div>
          <h3>{current.title}</h3>
          <p>{current.summary}</p>
          <ul className="tools-bullets">
            {current.bullets.map(point => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>

        <div className="tools-panel-visual">
          <ShowcaseMedia slot={current.slot} />
        </div>
      </div>
    </section>
  )
}
