import { describe, expect, test } from 'vitest'
import {
  GITHUB_RELEASES_URL,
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
