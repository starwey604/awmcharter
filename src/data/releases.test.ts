import { afterEach, describe, expect, test, vi } from 'vitest'
import {
  GITHUB_RELEASES_URL,
  DOWNLOAD_ORIGIN,
  GITHUB_LATEST_API_URL,
  LATEST_URL,
  loadLatestRelease,
  parseStableManifest,
  detectUserPlatform,
  fallbackReleaseInfo,
  formatBytes,
  parseReleaseAssets,
} from './releases'

describe('GitHub Releases asset matching & platform detection', () => {
  test('matches Windows, Linux, Android installers and skips debug symbol archives', () => {
    const info = parseReleaseAssets({
      tag_name: 'awmc-v0.1.0',
      html_url: 'https://github.com/starwey604/awmcharter/releases/tag/awmc-v0.1.0',
      published_at: '2026-12-28T10:00:00Z',
      assets: [
        {
          name: 'awmcharter-0.1.0-windows-x64-pdb.zip',
          browser_download_url: 'https://example.invalid/win-pdb.zip',
          size: 40_000_000,
        },
        {
          name: 'awmcharter-0.1.0-windows-x64.zip',
          browser_download_url: 'https://example.invalid/win.zip',
          size: 26_500_000,
        },
        {
          name: 'awmcharter-0.1.0-linux-x64-symbols.tar.xz',
          browser_download_url: 'https://example.invalid/linux-sym.tar.xz',
          size: 18_000_000,
        },
        {
          name: 'awmcharter-0.1.0-linux-x64.tar.xz',
          browser_download_url: 'https://example.invalid/linux.tar.xz',
          size: 16_200_000,
        },
        {
          name: 'awmcharter-0.1.0-android-arm64-v8a.apk',
          browser_download_url: 'https://example.invalid/android.apk',
          size: 22_000_000,
        },
        {
          name: 'SHA256SUMS.txt',
          browser_download_url: 'https://example.invalid/SHA256SUMS.txt',
          size: 512,
        },
      ],
    })

    expect(info.status).toBe('ready')
    expect(info.versionTag).toBe('awmc-v0.1.0')
    expect(info.checksumUrl).toBe('https://example.invalid/SHA256SUMS.txt')
    expect(info.platforms.windows.downloadUrl).toBe('https://example.invalid/win.zip')
    expect(info.platforms.windows.isDirectAsset).toBe(true)
    expect(info.platforms.linux.downloadUrl).toBe('https://example.invalid/linux.tar.xz')
    expect(info.platforms.android.downloadUrl).toBe('https://example.invalid/android.apk')
  })

  test('falls back cleanly to GitHub Releases page when no release exists yet', () => {
    const info = fallbackReleaseInfo()
    expect(info.status).toBe('fallback')
    expect(info.releasePageUrl).toBe(GITHUB_RELEASES_URL)
    expect(info.platforms.windows.downloadUrl).toBe(GITHUB_RELEASES_URL)
    expect(info.platforms.linux.isDirectAsset).toBe(false)
    expect(info.platforms.android.isDirectAsset).toBe(false)
  })

  test('detects user platform accurately from User-Agent strings', () => {
    expect(detectUserPlatform('Mozilla/5.0 (Linux; Android 15; Pixel 9)')).toBe('android')
    expect(detectUserPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows')
    expect(detectUserPlatform('Mozilla/5.0 (X11; Linux x86_64)')).toBe('linux')
    expect(detectUserPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 15_0)')).toBeNull()
    expect(formatBytes(26_500_000)).toBe('25.3 MB')
  })
})

describe('stable channel', () => {
  const base = `${DOWNLOAD_ORIGIN}/installers/0.5.2`
  const stable = {
    schema: 1, channel: 'stable', version: '0.5.2', published_at: '2026-12-28T10:38:46Z',
    release_url: `${GITHUB_RELEASES_URL}/tag/awmc-v0.5.2`,
    changelog: `${DOWNLOAD_ORIGIN}/changelog/0.5.2.md`,
    checksum_url: `${base}/SHA256SUMS.txt`,
    assets: ['windows-x64.zip', 'linux-x64.tar.xz', 'android-arm64-v8a.apk'].map(suffix => {
      const name = `awmcharter-0.5.2-${suffix}`
      return { name, size: 123, url: `${base}/${name}` }
    }),
  }
  afterEach(() => vi.unstubAllGlobals())

  test('uses R2 without contacting GitHub and provides matching GitHub mirrors', async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json(stable))
    vi.stubGlobal('fetch', fetch)
    const result = await loadLatestRelease(new AbortController().signal)
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([LATEST_URL])
    expect(result.platforms.linux.downloadUrl).toBe(stable.assets[1]?.url)
    expect(result.platforms.linux.githubUrl).toBe(`${GITHUB_RELEASES_URL}/download/awmc-v0.5.2/awmcharter-0.5.2-linux-x64.tar.xz`)
    expect(result.changelogUrl).toBe(stable.changelog)
  })

  test('rejects foreign URLs, missing platforms and previews', () => {
    for (const data of [
      { ...stable, channel: 'preview' }, { ...stable, version: '0.6.0-alpha.1' },
      { ...stable, assets: stable.assets.slice(1) },
      { ...stable, assets: stable.assets.map(a => ({ ...a, url: 'https://example.org/install.exe' })) },
    ]) expect(() => parseStableManifest(data)).toThrow()
  })

  test('falls back to stable GitHub release, then the releases page', async () => {
    const fetch = vi.fn().mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(Response.json({ tag_name: 'awmc-v0.5.2', assets: [] }))
      .mockResolvedValueOnce(Response.json({})).mockResolvedValueOnce(Response.json({ prerelease: true }))
    vi.stubGlobal('fetch', fetch)
    const signal = new AbortController().signal
    expect((await loadLatestRelease(signal)).versionTag).toBe('awmc-v0.5.2')
    expect(fetch.mock.calls[1]?.[0]).toBe(GITHUB_LATEST_API_URL)
    expect((await loadLatestRelease(signal)).status).toBe('fallback')
  })
})
