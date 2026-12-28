import { useState } from 'react'
import { Monitor, Smartphone, Tablet } from 'lucide-react'
import { ShowcaseMedia } from '../components/ShowcaseMedia'

type DeviceView = 'all' | 'desktop' | 'tablet' | 'mobile'

const deviceTabs: { id: DeviceView; label: string }[] = [
  { id: 'all', label: '三端同屏' },
  { id: 'desktop', label: '桌面双栏' },
  { id: 'tablet', label: '平板分屏' },
  { id: 'mobile', label: '手机竖屏' },
]

export function CrossPlatformSection() {
  const [view, setView] = useState<DeviceView>('all')

  return (
    <section id="cross-platform" className="section-block" aria-labelledby="cross-platform-title">
      <div className="section-head centered">
        <span className="awmc-pill">跨平台 · 移动端优先</span>
        <h2 id="cross-platform-title">不止在电脑前，打开手机就能写谱</h2>
        <p className="section-desc">
          原生支持 Linux、Windows 与 Android，针对桌面双栏、平板分屏与手机竖屏分别设计了交互布局。
          在家用键鼠与代码精细打磨，出门坐车或闲着没事时，掏出手机竖屏也能顺手写上几小节。
        </p>
      </div>

      <div className="device-switcher" role="tablist" aria-label="切换设备展示视图">
        {deviceTabs.map(tab => (
          <button
            key={tab.id}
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

      {view === 'all' ? (
        <div className="multi-device-stage">
          <figure className="device-frame frame-desktop awmc-card with-brackets">
            <div className="device-bar">
              <span className="device-label"><Monitor size={14} aria-hidden="true" />Linux / Windows · 桌面双栏</span>
              <span className="device-song">Irregular</span>
            </div>
            <ShowcaseMedia slot="desktop" priority />
          </figure>

          <div className="device-mobile-pair">
            <figure className="device-frame frame-tablet awmc-card">
              <div className="device-bar">
                <span className="device-label"><Tablet size={14} aria-hidden="true" />平板分屏</span>
                <span className="device-song">Irregular</span>
              </div>
              <ShowcaseMedia slot="tablet" />
            </figure>

            <figure className="device-frame frame-mobile awmc-card">
              <div className="device-bar">
                <span className="device-label"><Smartphone size={14} aria-hidden="true" />手机竖屏</span>
                <span className="device-song">Irregular</span>
              </div>
              <ShowcaseMedia slot="mobile" />
            </figure>
          </div>
        </div>
      ) : (
        <div className={`single-device-stage is-${view}`}>
          <figure className="device-frame awmc-card with-brackets">
            <div className="device-bar">
              <span className="device-label">
                {view === 'desktop' && <><Monitor size={14} aria-hidden="true" />Linux / Windows · 桌面双栏</>}
                {view === 'tablet' && <><Tablet size={14} aria-hidden="true" />平板分屏布局</>}
                {view === 'mobile' && <><Smartphone size={14} aria-hidden="true" />Android 手机竖屏</>}
              </span>
              <span className="device-song">示例曲目：Irregular</span>
            </div>
            <ShowcaseMedia slot={view} />
          </figure>
        </div>
      )}
    </section>
  )
}
