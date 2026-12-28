import { useEffect, useState } from 'react'
import {
  computeDockParams,
  loadingPoseAt,
  revealDuration,
  revealPoseAt,
  type DockParams,
  type Pose,
} from './timeline'

export type IntroPhase = 'loading' | 'revealing' | 'settled'

export interface BrandIntroState {
  phase: IntroPhase
  pose: Pose | undefined
  contentVisible: boolean
}

export function useBrandIntro(): BrandIntroState {
  // Default to settled for SSR / static markup and reduced-motion users.
  const [state, setState] = useState<BrandIntroState>({
    phase: 'settled',
    pose: undefined,
    contentVisible: true,
  })

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    let handle = 0
    let phase: 'loading' | 'revealing' = 'loading'
    let elapsed = 0
    let dock: DockParams | null = null
    let last = performance.now()
    let pageLoaded = document.readyState === 'complete'
    let fontsReady = !('fonts' in document)

    const onLoad = () => {
      pageLoaded = true
    }
    if (!pageLoaded) {
      window.addEventListener('load', onLoad, { once: true })
    }
    if (!fontsReady) {
      document.fonts.ready.then(() => {
        fontsReady = true
      }).catch(() => {
        fontsReady = true
      })
    }

    // Hold loader briefly so the wheel spin & C¹ dock-in transition feel deliberate.
    const minLoadingSeconds = 0.72
    const maxLoadingWaitSeconds = 2.4

    setState({
      phase: 'loading',
      pose: loadingPoseAt(0),
      contentVisible: false,
    })

    function tick(now: number) {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      elapsed += dt

      if (phase === 'loading') {
        const current = loadingPoseAt(elapsed)
        const readyToReveal = (pageLoaded && fontsReady && elapsed >= minLoadingSeconds)
          || elapsed >= maxLoadingWaitSeconds

        if (readyToReveal) {
          dock = computeDockParams(current.headAngle)
          phase = 'revealing'
          elapsed = 0
          setState({
            phase: 'revealing',
            pose: revealPoseAt(0, dock),
            contentVisible: false,
          })
        } else {
          setState({
            phase: 'loading',
            pose: current,
            contentVisible: false,
          })
        }
        handle = requestAnimationFrame(tick)
        return
      }

      if (elapsed >= revealDuration) {
        setState({
          phase: 'settled',
          pose: undefined,
          contentVisible: true,
        })
        return
      }

      const pose = revealPoseAt(elapsed, dock!)
      // Bring in Hero tagline & CTAs gently as the subtitle finishes cascading (~1.55s into reveal).
      const contentVisible = elapsed >= 1.55
      setState({
        phase: 'revealing',
        pose,
        contentVisible,
      })
      handle = requestAnimationFrame(tick)
    }

    handle = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(handle)
      window.removeEventListener('load', onLoad)
    }
  }, [])

  return state
}
