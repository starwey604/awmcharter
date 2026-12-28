import { useEffect, useState } from 'react'
import { SHOWCASE_SPECS, showcaseImageSrc, type ShowcaseSlot } from '../data/showcase'
import { useTheme } from '../theme/ThemeContext'

export function ShowcaseMedia({
  slot,
  className,
  priority = false,
}: {
  slot: ShowcaseSlot
  className?: string
  priority?: boolean
}) {
  const { theme } = useTheme()
  const spec = SHOWCASE_SPECS[slot]
  const src = showcaseImageSrc(theme, slot)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  return (
    <div
      className={`showcase-media ${className ?? ''}`}
      style={{ aspectRatio: spec.aspectRatio }}
    >
      {!failed ? (
        <img
          src={src}
          alt={spec.alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="showcase-fallback" role="img" aria-label={spec.alt}>
          <span className="showcase-fallback-ring" aria-hidden="true" />
          <strong>{spec.label}</strong>
          <span>{theme === 'circle' ? 'Circle' : 'Magical'} 实机界面预览</span>
        </div>
      )}
    </div>
  )
}
