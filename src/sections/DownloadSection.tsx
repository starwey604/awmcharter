import { useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Laptop,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Terminal,
} from 'lucide-react'
import { Reveal } from '../components/Reveal'
import {
  GITHUB_RELEASES_URL,
  detectUserPlatform,
  formatBytes,
  formatReleaseDate,
  useLatestRelease,
  type PlatformId,
} from '../data/releases'

const QQ_GROUP_NAME = 'AWMCharter交流群'
const QQ_GROUP_ID = '1141885015'

const platformOrder: { id: PlatformId; icon: typeof Laptop }[] = [
  { id: 'windows', icon: Laptop },
  { id: 'linux', icon: Terminal },
  { id: 'android', icon: Smartphone },
]

export function DownloadSection() {
  const release = useLatestRelease()
  const detected = detectUserPlatform()
  const [copied, setCopied] = useState(false)
  const [notes, setNotes] = useState<string>()
  const [showNotes, setShowNotes] = useState(false)

  async function toggleNotes() {
    setShowNotes(!showNotes)
    if (showNotes || notes || !release.changelogUrl) return
    try {
      const response = await fetch(release.changelogUrl, { signal: AbortSignal.timeout(5000) })
      if (!response.ok) throw new Error('No changelog')
      setNotes(await response.text())
    } catch {
      setNotes('')
    }
  }

  async function copyGroupId() {
    try {
      await navigator.clipboard.writeText(QQ_GROUP_ID)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      // Fallback: ignore if clipboard API unavailable
    }
  }

  const publishedDate = formatReleaseDate(release.publishedAt)

  return (
    <section id="download" className="section-block download-section" aria-labelledby="download-title">
      <div className="editorial-head">
        <Reveal className="editorial-eyebrow">
          <span className="awmc-pill">获取安装包</span>
        </Reveal>

        <Reveal className="editorial-head-main" delay={40}>
          <h2 id="download-title">下载 AWMCharter</h2>
        </Reveal>

        <Reveal className="editorial-head-aside" delay={80}>
          <p className="section-desc">
            旧版本和测试版请前往{' '}
            <a href={GITHUB_RELEASES_URL} target="_blank" rel="noreferrer">
              GitHub Releases <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </p>
          <div className="release-meta">
            {release.status === 'ready' && release.versionTag ? (
              <>
                <span className="release-tag">最新稳定版 {release.versionTag.replace(/^awmc-/, '')}</span>
                {publishedDate && <span>{publishedDate}</span>}
                {release.changelogUrl ? (
                  <button className="release-toggle" type="button" aria-expanded={showNotes}
                    aria-controls="release-notes" onClick={toggleNotes}>
                    {showNotes ? '收起日志' : '更新日志'}
                  </button>
                ) : (
                  <a href={release.releasePageUrl} target="_blank" rel="noreferrer">更新日志</a>
                )}
                {release.checksumUrl && (
                  <a href={release.checksumUrl} target="_blank" rel="noreferrer">
                    <ShieldCheck size={14} aria-hidden="true" />
                    <span>SHA256 校验</span>
                  </a>
                )}
              </>
            ) : release.status === 'loading' ? '正在获取最新版本…' : '暂未获取到稳定版，请前往 GitHub 查看。'}
          </div>
        </Reveal>
      </div>

      <div id="release-notes" className="release-notes" hidden={!showNotes}>
        {showNotes && (
          <>
            {notes === undefined && <p>正在读取更新日志…</p>}
            {notes === '' && <p>暂时无法读取更新日志。</p>}
            {notes && notes.split(/\r?\n/).map((line, index) => {
              if (line.startsWith('## ')) return <h3 key={index}>{line.slice(3)}</h3>
              if (line.trim()) return <p key={index}>{line.replace(/^- /, '• ')}</p>
            })}
            <a href={release.releasePageUrl} target="_blank" rel="noreferrer">在 GitHub 查看完整说明 ↗</a>
          </>
        )}
      </div>

      <div className="download-editorial">
        <Reveal className="platform-cards" delay={100}>
          {platformOrder.map(({ id, icon: Icon }) => {
            const item = release.platforms[id]
            const isRecommended = detected === id
            const sizeLabel = formatBytes(item.sizeBytes)

            return (
              <article
                key={id}
                className={`platform-card awmc-card ${isRecommended ? 'with-brackets is-recommended' : ''}`}
              >
                <div className="platform-card-info">
                  <div className="platform-card-top">
                    <span className="platform-icon" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <div className="platform-title">
                      <div className="platform-title-row">
                        <h3>{item.label}</h3>
                        {isRecommended && <span className="recommend-badge">推荐</span>}
                      </div>
                      <span>{item.arch}</span>
                    </div>
                  </div>
                </div>

                <div className="platform-card-action">
                  <div className="platform-file">
                    <span title={item.fileName}>{item.formatHint}</span>
                    {sizeLabel && <span>{sizeLabel}</span>}
                  </div>

                  <a
                    className={isRecommended ? 'btn-primary platform-btn' : 'btn-secondary platform-btn'}
                    href={item.downloadUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Download size={16} aria-hidden="true" />
                    <span>{item.isDirectAsset ? `下载 ${item.label} 版` : '前往 Releases 获取'}</span>
                  </a>
                  {item.githubUrl && (
                    <a className="platform-mirror" href={item.githubUrl} target="_blank" rel="noreferrer">
                      GitHub 备用下载 <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            )
          })}
        </Reveal>

        <Reveal className="download-community-col" delay={150}>
          <aside className="community-card awmc-card with-brackets" aria-labelledby="community-title">
            <div className="community-body">
              <div className="community-head">
                <span className="chip-icon" aria-hidden="true">
                  <MessageSquare size={17} />
                </span>
                <div>
                  <h3 id="community-title">或者，来这里水水群？</h3>
                  <p>交流写谱心得、反馈 Bug、第一时间蹲新版本</p>
                </div>
              </div>

              <div className="qq-info">
                <div className="qq-text">
                  <strong>{QQ_GROUP_NAME}</strong>
                  <span className="qq-number">群号：{QQ_GROUP_ID}</span>
                </div>
                <button
                  type="button"
                  className="btn-secondary qq-copy-btn"
                  onClick={copyGroupId}
                  aria-label={`复制 QQ 群号 ${QQ_GROUP_ID}`}
                >
                  {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                  <span>{copied ? '已复制' : '复制群号'}</span>
                </button>
              </div>
            </div>

            <div className="qr-frame">
              <img
                src="/media/qq-group-qr.webp"
                alt={`${QQ_GROUP_NAME} 二维码（群号 ${QQ_GROUP_ID}）`}
                loading="lazy"
                decoding="async"
              />
            </div>
          </aside>
        </Reveal>
      </div>
    </section>
  )
}
