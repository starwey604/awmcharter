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
  githubUrl?: string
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
  changelogUrl?: string
  platforms: Record<PlatformId, PlatformDownload>
}

export const DOWNLOAD_ORIGIN = 'https://download.awmc.cafe'
export const LATEST_URL = `${DOWNLOAD_ORIGIN}/latest.json`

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

function formatInstaller(name: string) {
  const lower = name.toLowerCase()
  if (lower.endsWith('.tar.xz')) return '压缩包 · tar.xz'
  if (lower.endsWith('.tar.gz')) return '压缩包 · tar.gz'
  if (lower.endsWith('.appimage')) return 'AppImage'
  if (lower.endsWith('.zip')) return '便携版 · ZIP'
  return `安装包 · ${name.split('.').at(-1)?.toUpperCase()}`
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

  for (const [id, asset] of [
    ['windows', windowsAsset], ['linux', linuxAsset], ['android', androidAsset],
  ] as const) {
    if (!asset) continue
    platforms[id] = {
      ...platforms[id],
      downloadUrl: asset.browser_download_url,
      fileName: asset.name,
      formatHint: formatInstaller(asset.name),
      sizeBytes: asset.size,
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

interface StableManifest {
  schema: number
  version: string
  channel: string
  published_at: string
  release_url: string
  changelog: string
  checksum_url: string
  assets: { name: string; url: string; size: number }[]
}

export function parseStableManifest(data: StableManifest): ReleaseInfo {
  const version = data.version
  const tag = `awmc-v${version}`
  const base = `${DOWNLOAD_ORIGIN}/installers/${version}`
  if (
    data.schema !== 1 || data.channel !== 'stable' || typeof version !== 'string' ||
    !/^\d+\.\d+\.\d+$/.test(version) || !formatReleaseDate(data.published_at) ||
    data.release_url !== `${GITHUB_RELEASES_URL}/tag/${tag}` ||
    data.changelog !== `${DOWNLOAD_ORIGIN}/changelog/${version}.md` ||
    data.checksum_url !== `${base}/SHA256SUMS.txt` || !Array.isArray(data.assets)
  ) throw new Error('Invalid stable release')

  const info = parseReleaseAssets({
    tag_name: tag,
    html_url: data.release_url,
    published_at: data.published_at,
    assets: data.assets.map(({ name, url, size }) => {
      if (!/^[a-zA-Z0-9._-]+$/.test(name) || !name.startsWith(`awmcharter-${version}-`) ||
          isDebugArtifact(name) || url !== `${base}/${name}` || !Number.isSafeInteger(size) || size <= 0) {
        throw new Error('Invalid release asset')
      }
      return { name, size, browser_download_url: url }
    }),
  })
  for (const item of Object.values(info.platforms)) {
    if (!item.fileName) throw new Error('Incomplete release')
    item.githubUrl = `${GITHUB_RELEASES_URL}/download/${tag}/${item.fileName}`
  }
  return { ...info, changelogUrl: data.changelog, checksumUrl: data.checksum_url }
}

async function request(url: string, signal: AbortSignal) {
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
    cache: 'no-store',
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

export async function loadLatestRelease(signal: AbortSignal): Promise<ReleaseInfo> {
  try {
    return parseStableManifest(await request(LATEST_URL, signal))
  } catch {
    if (signal.aborted) return fallbackReleaseInfo()
  }
  try {
    const github: GitHubReleasePayload = await request(GITHUB_LATEST_API_URL, signal)
    if (github.prerelease || !/^awmc-v\d+\.\d+\.\d+$/.test(github.tag_name)) return fallbackReleaseInfo()
    return parseReleaseAssets(github)
  } catch {
    return fallbackReleaseInfo()
  }
}

export function useLatestRelease(): ReleaseInfo {
  const [info, setInfo] = useState<ReleaseInfo>(() => ({ ...fallbackReleaseInfo(), status: 'loading' }))
  useEffect(() => {
    const controller = new AbortController()
    loadLatestRelease(controller.signal).then(release => {
      if (!controller.signal.aborted) setInfo(release)
    })
    return () => controller.abort()
  }, [])
  return info
}
