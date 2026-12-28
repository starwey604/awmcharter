import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { AudioWaveform, Disc3, Sliders } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { ShowcaseMedia } from '../components/ShowcaseMedia'
import type { ShowcaseSlot } from '../data/showcase'

interface ToolTab {
  id: string
  tabLabel: string
  shortLabel: string
  title: string
  tag: string
  summary: string
  slot: ShowcaseSlot
  icon: typeof Disc3
  bullets: readonly string[]
}

const toolTabs: readonly ToolTab[] = [
  {
    id: 'disc-edit',
    tabLabel: '盘面直编',
    shortLabel: '盘面直编',
    title: '盘面直编',
    tag: '所见即所得 · 双向同步',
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
    shortLabel: '采音与测速',
    title: '智能采音与测速',
    tag: '本地分析 · 声学吸附',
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
    shortLabel: '音画对轨',
    title: '毫秒级音画对轨',
    tag: '±1 ms 步进 · 音视双轨',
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
  const railRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const [indicator, setIndicator] = useState<{ top: number; height: number } | null>(null)

  const current = toolTabs[activeIndex] ?? toolTabs[0]!

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const el = itemRefs.current[activeIndex]
      if (!el) return
      setIndicator({ top: el.offsetTop, height: el.offsetHeight })
    }

    updateIndicator()
    const timer = window.setTimeout(updateIndicator, 360)

    if (typeof ResizeObserver === 'undefined' || !railRef.current) {
      return () => window.clearTimeout(timer)
    }
    const observer = new ResizeObserver(updateIndicator)
    observer.observe(railRef.current)
    for (const item of itemRefs.current) {
      if (item) observer.observe(item)
    }
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [activeIndex])

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault()
      setActiveIndex(i => (i + 1) % toolTabs.length)
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault()
      setActiveIndex(i => (i - 1 + toolTabs.length) % toolTabs.length)
    }
  }

  return (
    <section id="tools" className="section-block" aria-labelledby="tools-title">
      <div className="editorial-head is-baseline">
        <Reveal className="editorial-eyebrow">
          <span className="awmc-pill">顺手工具</span>
        </Reveal>

        <Reveal className="editorial-head-main" delay={40}>
          <h2 id="tools-title">把繁琐的环节，交给顺手的工具</h2>
        </Reveal>

        <Reveal className="editorial-head-aside align-right" delay={80}>
          <p className="section-desc">
            无论是辅助创作还是微调细节，这里都有为你准备好的工具
          </p>
        </Reveal>
      </div>

      {/* Compact horizontal tab bar for tablet & mobile (< 960px) */}
      <div className="tools-compact-tabs" role="tablist" aria-label="核心编辑工具（移动端切换）">
        {toolTabs.map((tab, index) => {
          const Icon = tab.icon
          const selected = index === activeIndex
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={selected ? 'tools-compact-tab is-active' : 'tools-compact-tab'}
              onClick={() => setActiveIndex(index)}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{tab.shortLabel}</span>
            </button>
          )
        })}
      </div>

      <Reveal className="tools-workbench" delay={120}>
        <div
          ref={railRef}
          className="tools-rail"
          role="tablist"
          aria-label="核心编辑工具"
          aria-orientation="vertical"
          onKeyDown={onKeyDown}
        >
          {indicator && (
            <span
              className="tools-rail-indicator"
              aria-hidden="true"
              style={{
                transform: `translate3d(0, ${indicator.top}px, 0)`,
                height: `${indicator.height}px`,
              }}
            />
          )}

          {toolTabs.map((tab, index) => {
            const Icon = tab.icon
            const selected = index === activeIndex
            return (
              <div
                key={tab.id}
                ref={el => {
                  itemRefs.current[index] = el
                }}
                className={selected ? 'tool-rail-item is-active' : 'tool-rail-item'}
              >
                <button
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  className="tool-rail-trigger"
                  onClick={() => setActiveIndex(index)}
                >
                  <span className="tool-rail-num">0{index + 1}</span>
                  <span className="tool-rail-icon" aria-hidden="true">
                    <Icon size={17} />
                  </span>
                  <span className="tool-rail-heading">
                    <strong>{tab.tabLabel}</strong>
                    <small>{tab.tag}</small>
                  </span>
                </button>

                <div className="tool-rail-collapse" aria-hidden={!selected}>
                  <div className="tool-rail-collapse-inner">
                    <p>{tab.summary}</p>
                    <ul className="tools-bullets">
                      {tab.bullets.map(point => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div
          id={`panel-${current.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${current.id}`}
          className="tools-stage awmc-card with-brackets"
        >
          <div className="device-bar">
            <span className="device-label">
              <span className="tools-stage-index">0{activeIndex + 1} / 0{toolTabs.length}</span>
              {current.title}
            </span>
            <span className="device-song">{current.tag}</span>
          </div>

          <div className="tools-stage-viewport">
            {toolTabs.map((tab, index) => (
              <div
                key={tab.id}
                className={index === activeIndex ? 'tools-stage-slide is-active' : 'tools-stage-slide'}
                aria-hidden={index !== activeIndex}
              >
                <ShowcaseMedia slot={tab.slot} />
              </div>
            ))}
          </div>
        </div>

        {/* Active tool detail card for tablet & mobile (< 960px), right beneath the visual stage */}
        <div className="tools-compact-detail awmc-card">
          <div className="tools-compact-detail-head">
            <span className="tool-rail-num">0{activeIndex + 1}</span>
            <h3>{current.title}</h3>
            <span className="device-song">{current.tag}</span>
          </div>
          <p>{current.summary}</p>
          <ul className="tools-bullets">
            {current.bullets.map(point => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  )
}
