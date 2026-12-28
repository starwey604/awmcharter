import { useLayoutEffect, useRef, useState } from 'react'
import { Monitor, Smartphone, Tablet } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { ShowcaseMedia } from '../components/ShowcaseMedia'
import { useSectionParallax } from '../motion/useScrollMotion'

type DeviceView = 'all' | 'desktop' | 'tablet' | 'mobile'

const deviceTabs: { id: DeviceView; label: string }[] = [
  { id: 'all', label: '三端同屏' },
  { id: 'desktop', label: '桌面双栏' },
  { id: 'tablet', label: '平板分屏' },
  { id: 'mobile', label: '手机竖屏' },
]

export function CrossPlatformSection() {
  const [view, setView] = useState<DeviceView>('all')
  const stageRef = useRef<HTMLDivElement | null>(null)
  const switcherRef = useRef<HTMLDivElement | null>(null)
  const tabRefs = useRef<Record<DeviceView, HTMLButtonElement | null>>({
    all: null,
    desktop: null,
    tablet: null,
    mobile: null,
  })
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null)

  useSectionParallax(stageRef)

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const activeBtn = tabRefs.current[view]
      if (!activeBtn) return
      setIndicator({
        left: activeBtn.offsetLeft,
        width: activeBtn.offsetWidth,
      })
    }

    updateIndicator()

    if (typeof ResizeObserver === 'undefined' || !switcherRef.current) return
    const observer = new ResizeObserver(updateIndicator)
    observer.observe(switcherRef.current)
    return () => observer.disconnect()
  }, [view])

  return (
    <section id="cross-platform" className="section-block" aria-labelledby="cross-platform-title">
      <div className="editorial-head">
        <Reveal className="editorial-eyebrow">
          <span className="awmc-pill">跨平台 · 移动端优先</span>
        </Reveal>

        <Reveal className="editorial-head-main" delay={40}>
          <h2 id="cross-platform-title">
            <span className="clause">不止在电脑前，</span>
            <span className="clause">打开手机就能写谱</span>
          </h2>
        </Reveal>

        <Reveal className="editorial-head-aside" delay={80}>
          <p className="section-desc">
            原生支持 Linux、Windows 与 Android，针对桌面双栏、平板分屏与手机竖屏分别设计了交互布局。
            在家用键鼠与代码精细打磨，出门坐车或闲着没事时，掏出手机竖屏也能顺手写上几小节。
          </p>

          <div
            ref={switcherRef}
            className="device-switcher"
            role="tablist"
            aria-label="切换设备展示视图"
          >
            {indicator && (
              <span
                className="device-switcher-pill"
                aria-hidden="true"
                style={{
                  transform: `translate3d(${indicator.left}px, 0, 0)`,
                  width: `${indicator.width}px`,
                }}
              />
            )}
            {deviceTabs.map(tab => (
              <button
                key={tab.id}
                ref={el => {
                  tabRefs.current[tab.id] = el
                }}
                type="button"
                role="tab"
                aria-selected={view === tab.id}
                className={view === tab.id ? 'is-active' : undefined}
                onClick={() => setView(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </Reveal>
      </div>

      <Reveal className="cross-platform-stage-wrap" delay={140}>
        {view === 'all' ? (
          <>
            <div ref={stageRef} className="layered-device-stage">
              <figure
                className="device-frame layered-desktop awmc-card with-brackets"
                onClick={() => setView('desktop')}
                title="点击放大查看桌面双栏"
              >
                <div className="device-bar">
                  <span className="device-label">
                    <Monitor size={14} aria-hidden="true" />
                    Linux / Windows · 桌面双栏
                  </span>
                  <span className="device-song">Irregular</span>
                </div>
                <ShowcaseMedia slot="desktop" priority />
              </figure>

              <figure
                className="device-frame layered-tablet awmc-card"
                onClick={() => setView('tablet')}
                title="点击放大查看平板分屏"
              >
                <div className="device-bar">
                  <span className="device-label">
                    <Tablet size={14} aria-hidden="true" />
                    平板分屏
                  </span>
                  <span className="device-song">Irregular</span>
                </div>
                <ShowcaseMedia slot="tablet" />
              </figure>

              <figure
                className="device-frame layered-mobile awmc-card"
                onClick={() => setView('mobile')}
                title="点击放大查看手机竖屏"
              >
                <div className="device-bar">
                  <span className="device-label">
                    <Smartphone size={14} aria-hidden="true" />
                    手机竖屏
                  </span>
                </div>
                <ShowcaseMedia slot="mobile" />
              </figure>
            </div>
            <p className="mobile-swipe-hint" aria-hidden="true">
              左右滑动浏览三端实机界面 · 点击标签可单独聚焦
            </p>
          </>
        ) : (
          <div key={view} className={`single-device-stage is-${view}`}>
            <figure className="device-frame awmc-card with-brackets">
              <div className="device-bar">
                <span className="device-label">
                  {view === 'desktop' && (
                    <>
                      <Monitor size={14} aria-hidden="true" />
                      Linux / Windows · 桌面双栏
                    </>
                  )}
                  {view === 'tablet' && (
                    <>
                      <Tablet size={14} aria-hidden="true" />
                      平板分屏布局
                    </>
                  )}
                  {view === 'mobile' && (
                    <>
                      <Smartphone size={14} aria-hidden="true" />
                      Android 手机竖屏
                    </>
                  )}
                </span>
                <span className="device-song">示例曲目：Irregular</span>
              </div>
              <ShowcaseMedia slot={view} />
            </figure>
          </div>
        )}
      </Reveal>
    </section>
  )
}
