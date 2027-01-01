import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { BrandMotion } from './BrandMotion'
import { letters, wordmark } from './glyphs'
import {
  C_END_DEG,
  C_STAGE_X,
  C_STAGE_Y,
  MARK_SCALE,
  WHEEL_STAGE_X,
  WHEEL_STAGE_Y,
  arcPoint,
  bpm,
  computeDockParams,
  duration,
  fps,
  frames,
  letterOpacity,
  loadingDuration,
  loadingPoseAt,
  poseAt,
  revealPoseAt,
  wheelTransform,
} from './timeline'

const render = (frame: number, compact = false) =>
  renderToStaticMarkup(<BrandMotion time={frame / fps} compact={compact} />)

describe('Play the Logo — Wheel Slide Loader to AWMC Reveal', () => {
  test('loading phase spins a minimal circular slide without glow gradients', () => {
    expect(bpm).toBe(120)
    expect(duration).toBe(4)
    expect(loadingDuration).toBe(1.5)
    expect(frames).toBe(240)

    const pStart = poseAt(0.5)
    expect(pStart.dock).toBe(0)
    expect(pStart.wheelRing).toBe(1)
    expect(pStart.slideChevrons).toBe(1)
    expect(pStart.cSolid).toBe(0)
    expect(pStart.plate).toBe(0)
    expect(pStart.wmInk).toBe(0)
    expect(pStart.aInk).toBe(0)
    expect(pStart.word).toBe(0)
    expect(pStart.subtitle).toBe(0)

    // Counter-clockwise continuous spin: 360 deg/s.
    expect(poseAt(1.0).headAngle - poseAt(0.5).headAngle).toBeCloseTo(-180, 5)
    // Live loader loops cleanly past loadingDuration.
    const live2 = loadingPoseAt(2.3)
    expect(live2.dock).toBe(0)
    expect(live2.headAngle).toBeCloseTo(loadingPoseAt(0.3).headAngle - 720, 5)

    // Restrained flat vector loader: no radialGradient blur halos.
    expect(render(30)).not.toContain('<radialGradient')
  })

  test('wheel rolls and shrinks from stage center into C exact coordinates', () => {
    const startFull = wheelTransform(0, 1, false)
    expect(startFull.x).toBeCloseTo(WHEEL_STAGE_X)
    expect(startFull.y).toBeCloseTo(WHEEL_STAGE_Y)

    const endFull = wheelTransform(1, 1, false)
    expect(endFull.x).toBeCloseTo(C_STAGE_X)
    expect(endFull.y).toBeCloseTo(C_STAGE_Y)
    expect(endFull.scale).toBeCloseTo(MARK_SCALE)

    // Mid-flight glides along a subtle arc and solidifies into C.
    const mid = poseAt(loadingDuration + 0.45)
    expect(mid.dock).toBeGreaterThan(0.5)
    expect(mid.dock).toBeLessThan(1)
    expect(mid.cSolid).toBeGreaterThan(0)
    expect(mid.slideChevrons).toBeGreaterThan(0)

    // Dock finishes aligned to C_END_DEG (mod 360).
    const docked = poseAt(loadingDuration + 0.75)
    expect(docked.dock).toBe(1)
    expect(docked.cSolid).toBe(1)
    expect(docked.slideChevrons).toBe(0)
    expect(docked.wheelRing).toBe(0)
    expect((((docked.headAngle - C_END_DEG) % 360) + 360) % 360).toBeCloseTo(0, 5)
  })

  test('arbitrary live loading stop angles dock smoothly onto C without reversing', () => {
    for (const stopAngle of [-147, -20, 45, -327, -512.3, -999.9]) {
      const dock = computeDockParams(stopAngle)
      expect(dock.deltaAngle).toBeLessThanOrEqual(-210)
      expect(dock.deltaAngle).toBeGreaterThan(-570)
      let prev = revealPoseAt(0, dock).headAngle
      for (let i = 1; i <= 30; i++) {
        const cur = revealPoseAt(0.75 * i / 30, dock).headAngle
        expect(cur).toBeLessThanOrEqual(prev + 1e-6)
        prev = cur
      }
      const endAngle = revealPoseAt(0.75, dock).headAngle
      expect((((endAngle - C_END_DEG) % 360) + 360) % 360).toBeCloseTo(0, 4)
    }
  })

  test('remaining letters draw after wheel arrives at C, then wordmark C echoes once', () => {
    const start = arcPoint(0)
    const end = arcPoint(1)
    expect(start.y).toBeLessThan(end.y)
    expect(start.x).toBeCloseTo(end.x)

    // Right as wheel approaches C, plate & W/M start drawing, followed by A & wordmark.
    const drawing = poseAt(2.35)
    expect(drawing.plate).toBeGreaterThan(0.5)
    expect(drawing.wmInk).toBeGreaterThan(0)
    expect(drawing.aInk).toBeGreaterThan(0)
    expect(drawing.wmInk).toBeGreaterThan(drawing.aInk)
    expect(drawing.word).toBeGreaterThan(0)

    const midSvg = render(144)
    expect(midSvg.match(/<mask id="[^"]+"/g)).toHaveLength(3)
    expect(new Set(midSvg.match(/<mask id="[^"]+"/g)).size).toBe(3)

    // Wordmark completes and C echoes in ice cyan.
    expect(letters).toHaveLength('AWMCharter'.length)
    expect(letters.every((_, i) => letterOpacity(1, i) === 1)).toBe(true)
    const echoTime = loadingDuration + 1.48 // revealBeat = 2.96
    expect(poseAt(echoTime).word).toBe(1)
    expect(poseAt(echoTime).echo).toBeGreaterThan(0.9)
    expect(render(Math.round(echoTime * fps))).toContain(letters[3] + '" fill="#00d4ff"')
  })

  test.each([true, false])('viewBox and lockup anchor remain fixed (compact: %s)', compact => {
    const box = compact ? '225 336 1150 228' : '0 0 1600 900'
    for (const frame of [0, 30, 90, 115, 135, 150, 180, frames]) {
      const svg = render(frame, compact)
      expect(svg).toContain(`viewBox="${box}"`)
      expect(svg).toContain('aria-label="AWMCharter — Advanced Wheel Music-Game Charter"')
    }
  })

  test('the final hold is a motionless, unmasked brand lockup', () => {
    const end = renderToStaticMarkup(<BrandMotion />)
    expect(end).not.toContain('<mask')
    expect(end).not.toContain('radialGradient')
    expect(end).toContain(wordmark)
    expect(end).toContain('dvanced')
    expect(end).toContain('heel')
    expect(end).toContain('usic-Game')
    expect(end).toContain('harter')
    for (let frame = 216; frame < frames; frame++) expect(render(frame)).toBe(end)
    expect(poseAt(-1)).toEqual(poseAt(0))
    expect(poseAt(10)).toEqual(poseAt(duration))
  })

  test('supports Magical light theme palette while keeping dark Circle as default', () => {
    const circleSvg = renderToStaticMarkup(<BrandMotion theme="circle" compact />)
    const magicalSvg = renderToStaticMarkup(<BrandMotion theme="magical" compact />)
    expect(circleSvg).toContain('fill="#f4f5f6"')
    expect(magicalSvg).toContain('fill="#1F3831"')
    expect(magicalSvg).toContain('fill="#192F30"')
  })
})
