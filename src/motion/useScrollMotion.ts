import { useEffect, useRef, useState, type RefObject } from 'react'

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

let revealInitialized = false

function ensureRevealSystem(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false
  }
  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
    return false
  }
  if (!revealInitialized) {
    revealInitialized = true
    document.documentElement.dataset.revealReady = 'true'
  }
  return true
}

export function useReveal<T extends HTMLElement = HTMLDivElement>(threshold = 0.12) {
  const ref = useRef<T | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    if (!ensureRevealSystem()) {
      setVisible(true)
      return
    }

    const rect = node.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.94) {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.94) {
            setVisible(true)
            observer.disconnect()
            break
          }
        }
      },
      { threshold, rootMargin: '0px 0px -6% 0px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [threshold])

  return { ref, visible }
}

export function useScrollProgress(barRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const node = barRef.current
    if (!node || typeof window === 'undefined') return

    let rafId = 0

    const update = () => {
      rafId = 0
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0
      node.style.transform = `scaleX(${ratio.toFixed(4)})`
    }

    const onScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [barRef])
}

export function useSectionParallax(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const node = containerRef.current
    if (!node || typeof window === 'undefined' || prefersReducedMotion()) return

    let rafId = 0

    const update = () => {
      rafId = 0
      const rect = node.getBoundingClientRect()
      const viewportH = window.innerHeight || 1
      const center = rect.top + rect.height / 2
      const normalized = (viewportH / 2 - center) / (viewportH * 0.75)
      const clamped = Math.max(-1, Math.min(1, normalized))
      node.style.setProperty('--parallax', clamped.toFixed(4))
    }

    const onScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [containerRef])
}

export function useActiveSection(ids: readonly string[]): string | null {
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || ids.length === 0) return

    let rafId = 0

    const update = () => {
      rafId = 0
      const probeY = window.innerHeight * 0.34
      let current: string | null = null

      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= probeY && rect.bottom > 96) {
          current = id
        }
      }

      setActiveId(prev => (prev === current ? prev : current))
    }

    const onScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [ids])

  return activeId
}
