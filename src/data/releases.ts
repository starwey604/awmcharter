import { useEffect, useState } from 'react'

export const GITHUB_REPO = 'starwey604/awmcharter'
export const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO}`
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`
export const GITHUB_LATEST_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`

export type PlatformId = 'windows' | 'linux' | 'android'

export interface GitHubReleaseAsset {
  name: string
  browser_download_url: string
  size: number
}

export interface GitHubReleasePayload {
  tag_name: string
  name?: string | null
  html_url: string
  published_at?: string | null
  prerelease?: boolean
  assets?: GitHubReleaseAsset[]
}

export interface PlatformDownload {
  id: PlatformId
  label: string
  arch: string
  formatHint: string
  downloadUrl: string
  fileName?: string
  sizeBytes?: number
  isDirectAsset: boolean
}

export interface ReleaseInfo {
  status: 'loading' | 'ready' | 'fallback'
  versionTag?: string
  publishedAt?: string
  releasePageUrl: string
  checksumUrl?: string
  platforms: Record<PlatformId, PlatformDownload>
}

const CACHE_KEY = 'awmc-latest-release-v1'
const CACHE_TTL_MS = 5 * 60 * 1000

function basePlatforms(releasePageUrl: string): Record<PlatformId, PlatformDownload> {
  return {
    windows: {
      id: 'windows',
      label: 'Windows',
      arch: 'x64',
      formatHint: '便携压缩包 / 安装包',
      downloadUrl: releasePageUrl,
      isDirectAsset: false,
    },
    linux: {
      id: 'linux',
      label: 'Linux',
      arch: 'x64 (glibc 2.39+)',
      formatHint: '.tar.xz / AppImage',
      downloadUrl: releasePageUrl,
      isDirectAsset: false,
    },
    android: {
      id: 'android',
      label: 'Android',
      arch: 'arm64-v8a',
      formatHint: '.apk 安装包',
      downloadUrl: releasePageUrl,
      isDirectAsset: false,
    },
  }
}

function isDebugArtifact(name: string) {
  const lower = name.toLowerCase()
  return lower.includes('symbols') || lower.includes('-pdb') || lower.endsWith('.pdb')
}

export function parseReleaseAssets(payload: GitHubReleasePayload): ReleaseInfo {
  const releasePageUrl = payload.html_url || GITHUB_RELEASES_URL
  const platforms = basePlatforms(releasePageUrl)
  const assets = payload.assets ?? []

  let windowsAsset: GitHubReleaseAsset | undefined
  let linuxAsset: GitHubReleaseAsset | undefined
  let androidAsset: GitHubReleaseAsset | undefined
  let checksumAsset: GitHubReleaseAsset | undefined

  for (const asset of assets) {
    const lower = asset.name.toLowerCase()
    if (lower === 'sha256sums.txt' || lower.endsWith('sha256sums.txt')) {
      checksumAsset = asset
      continue
    }
    if (isDebugArtifact(lower)) continue

    if (lower.endsWith('.apk')) {
      androidAsset ??= asset
    } else if (lower.includes('windows') && (lower.endsWith('.exe') || lower.endsWith('.zip') || lower.endsWith('.msi'))) {
      if (!windowsAsset || lower.endsWith('.exe')) windowsAsset = asset
    } else if (lower.includes('linux') && (lower.endsWith('.appimage') || lower.endsWith('.tar.xz') || lower.endsWith('.tar.gz'))) {
      if (!linuxAsset || lower.endsWith('.appimage')) linuxAsset = asset
    }
  }

  if (windowsAsset) {
    platforms.windows = {
      ...platforms.windows,
      downloadUrl: windowsAsset.browser_download_url,
      fileName: windowsAsset.name,
      sizeBytes: windowsAsset.size,
      isDirectAsset: true,
    }
  }
  if (linuxAsset) {
    platforms.linux = {
      ...platforms.linux,
      downloadUrl: linuxAsset.browser_download_url,
      fileName: linuxAsset.name,
      sizeBytes: linuxAsset.size,
      isDirectAsset: true,
    }
  }
  if (androidAsset) {
    platforms.android = {
      ...platforms.android,
      downloadUrl: androidAsset.browser_download_url,
      fileName: androidAsset.name,
      sizeBytes: androidAsset.size,
      isDirectAsset: true,
    }
  }

  return {
    status: 'ready',
    versionTag: payload.tag_name,
    publishedAt: payload.published_at ?? undefined,
    releasePageUrl,
    checksumUrl: checksumAsset?.browser_download_url,
    platforms,
  }
}

export function fallbackReleaseInfo(): ReleaseInfo {
  return {
    status: 'fallback',
    releasePageUrl: GITHUB_RELEASES_URL,
    platforms: basePlatforms(GITHUB_RELEASES_URL),
  }
}

export function detectUserPlatform(userAgent?: string): PlatformId | null {
  const ua = (userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '')).toLowerCase()
  if (!ua) return null
  if (ua.includes('android')) return 'android'
  if (ua.includes('win')) return 'windows'
  if (ua.includes('linux') || ua.includes('x11')) return 'linux'
  return null
}

export function formatBytes(bytes?: number): string | null {
  if (!bytes || bytes <= 0) return null
  const mb = bytes / (1024 * 1024)
  return mb >= 100 ? `${mb.toFixed(0)} MB` : `${mb.toFixed(1)} MB`
}

export function formatReleaseDate(iso?: string): string | null {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function useLatestRelease(): ReleaseInfo {
  const [info, setInfo] = useState<ReleaseInfo>(() => fallbackReleaseInfo())

  useEffect(() => {
    let active = true

    try {
      const raw = window.sessionStorage.getItem(CACHE_KEY)
      if (raw) {
        const cached = JSON.parse(raw) as { savedAt: number; payload: GitHubReleasePayload }
        if (Date.now() - cached.savedAt < CACHE_TTL_MS && cached.payload?.tag_name) {
          setInfo(parseReleaseAssets(cached.payload))
          return
        }
      }
    } catch {
      // ignore storage errors
    }

    const controller = new AbortController()
    setInfo(prev => ({ ...prev, status: 'loading' }))

    fetch(GITHUB_LATEST_API_URL, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then(res => (res.ok ? res.json() as Promise<GitHubReleasePayload> : null))
      .then(payload => {
        if (!active) return
        if (!payload?.tag_name) {
          setInfo(fallbackReleaseInfo())
          return
        }
        try {
          window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), payload }))
        } catch {
          // ignore storage errors
        }
        setInfo(parseReleaseAssets(payload))
      })
      .catch(() => {
        if (active) setInfo(fallbackReleaseInfo())
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [])

  return info
}
