import { letters } from './glyphs'

export const bpm = 120
export const loadingBeats = 3
export const revealBeats = 5
export const beats = loadingBeats + revealBeats
export const duration = beats * 60 / bpm
export const loadingDuration = loadingBeats * 60 / bpm
export const revealDuration = revealBeats * 60 / bpm
export const fps = 60
export const frames = Math.round(duration * fps)

// Shared coordinate system between the 16:9 stage and the 1024-unit brand mark.
export const MARK_X = 233
export const MARK_Y = 344
export const MARK_SCALE = 212 / 1024
export const C_LOCAL_X = 762
export const C_LOCAL_Y = 693
export const C_LOCAL_R = 108
export const C_STAGE_X = MARK_X + C_LOCAL_X * MARK_SCALE
export const C_STAGE_Y = MARK_Y + C_LOCAL_Y * MARK_SCALE
export const WHEEL_STAGE_X = 800
export const WHEEL_STAGE_Y = 450

// The C glyph's chevrons sweep 294° counter-clockwise from -33° (upper lip) to -327° (lower lip).
export const C_START_DEG = -33
export const C_SPAN_DEG = 294
export const C_END_DEG = C_START_DEG - C_SPAN_DEG // -327° (≡ +33°)

// Loading spin rate: one full 360° CCW revolution every 2 beats (1.0 s at 120 BPM).
export const SPIN_DEG_PER_BEAT = -180
export const SPIN_DEG_PER_SEC = SPIN_DEG_PER_BEAT * bpm / 60
export const LOADING_START_ANGLE = C_END_DEG - loadingBeats * SPIN_DEG_PER_BEAT // +213° (≡ -147°)

export interface DockParams {
  startAngle: number
  deltaAngle: number
  initialSlope: number
}

export const defaultDock: DockParams = {
  startAngle: C_END_DEG,
  deltaAngle: -360,
  initialSlope: 0.75,
}

export interface Pose {
  /** Normalized wheel-to-C dock progress: 0 = centered loader, 1 = seated on C. */
  dock: number
  /** Wheel entrance opacity/scale factor (0 -> 1 over the opening 0.18s). */
  intro: number
  /** Current CCW angle (deg) of the leading slide star on the wheel. */
  headAngle: number
  /** Visibility of the 8-button judgement wheel ring. */
  wheelRing: number
  /** Visibility of the luminous chevron slide arc on the wheel. */
  slideChevrons: number
  /** Solidification progress of the vector C glyph (cBody / cMiddle / cTip). */
  cSolid: number
  /** Scale/visibility of the spinning 5-point slide star. */
  star: number
  /** Lock-in impact ring progress (0..1, 0 when inactive). */
  lockRipple: number
  /** White wake pulse across C's upper chevron segments. */
  tip: number
  middle: number
  /** Squircle plate entrance progress (0..1). */
  plate: number
  /** Centerline-to-outline draw progress for W & M (adjacent to C) and A (opposite). */
  wmInk: number
  aInk: number
  /** Left-to-right draw progress for the AWMCharter wordmark. */
  word: number
  /** Staggered reveal progress for the "Advanced Wheel Music-Game Charter" subtitle. */
  subtitle: number
  /** Single cyan echo on the wordmark's C after drawing finishes. */
  echo: number
  /** True when the logo has reached the motionless, unmasked final lockup. */
  settled: boolean
}

function unit(t: number) {
  return Math.max(0, Math.min(1, t))
}

function smooth(t: number) {
  const x = unit(t)
  return x * x * (3 - 2 * x)
}

function easeInOutCubic(t: number) {
  const x = unit(t)
  return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

// Keep the nib moving from frame one, easing off just as it lands.
function draw(t: number) {
  const x = unit(t)
  return x + x * x * (1 - x)
}

// Monotonic cubic Hermite curve on [0, 1] with h(0)=0, h(1)=1, h'(0)=v0, h'(1)=0.
function dockSpinEase(u: number, v0: number) {
  const x = unit(u)
  const x2 = x * x
  return (v0 - 2) * x2 * x + (3 - 2 * v0) * x2 + v0 * x
}

// Follow the logo's chevrons from the upper lip around the left to the lower lip.
export function arcPoint(t: number) {
  const degrees = C_START_DEG - C_SPAN_DEG * t
  const angle = degrees * Math.PI / 180
  return {
    x: C_LOCAL_X + C_LOCAL_R * Math.cos(angle),
    y: C_LOCAL_Y + C_LOCAL_R * Math.sin(angle),
    tangent: degrees - 90,
  }
}

/** Compute C¹-continuous docking rotation params from any live loading star angle. */
export function computeDockParams(currentAngle: number): DockParams {
  const rem = (((currentAngle - C_END_DEG) % 360) + 360) % 360
  const extra = rem < 210 ? rem + 360 : rem
  // Dock lasts 1.5 beats; matching -180°/beat gives linear travel 270°.
  const initialSlope = Math.min(2.2, Math.max(0.45, 270 / extra))
  return {
    startAngle: currentAngle,
    deltaAngle: -extra,
    initialSlope,
  }
}

/** Wheel stage position and scale (in 108-unit local wheel coordinates) for a given dock progress. */
export function wheelTransform(dock: number, intro: number, compact = false) {
  const startRadius = compact ? 58 : 86
  const startScale = startRadius / C_LOCAL_R
  const p = easeInOutCubic(dock)
  const arcLift = compact ? 10 : 34
  const x = WHEEL_STAGE_X + (C_STAGE_X - WHEEL_STAGE_X) * p
  const y = WHEEL_STAGE_Y + (C_STAGE_Y - WHEEL_STAGE_Y) * p - arcLift * Math.sin(Math.PI * p)
  const introScale = 0.88 + 0.12 * intro
  const scale = startScale * Math.pow(MARK_SCALE / startScale, p) * (dock === 0 ? introScale : 1)
  return { x, y, scale }
}

/** Pose for an indefinite loading loop (elapsedSeconds >= 0). */
export function loadingPoseAt(elapsedSeconds: number): Pose {
  const t = Math.max(0, elapsedSeconds)
  const intro = smooth(t / 0.18)
  const headAngle = LOADING_START_ANGLE + t * SPIN_DEG_PER_SEC
  return {
    dock: 0,
    intro,
    headAngle,
    wheelRing: intro,
    slideChevrons: intro,
    cSolid: 0,
    star: intro,
    lockRipple: 0,
    tip: 0,
    middle: 0,
    plate: 0,
    wmInk: 0,
    aInk: 0,
    word: 0,
    subtitle: 0,
    echo: 0,
    settled: false,
  }
}

/** Pose for the wheel-to-C dock and logo reveal after loading finishes. */
export function revealPoseAt(elapsedSinceFinish: number, dockParams: DockParams = defaultDock): Pose {
  const beat = unit(elapsedSinceFinish / revealDuration) * revealBeats
  const dock = unit(beat / 1.5)
  const spinT = dockSpinEase(dock, dockParams.initialSlope)
  const headAngle = dockParams.startAngle + dockParams.deltaAngle * spinT

  const wheelRing = 1 - smooth((dock - 0.14) / 0.62)
  const cSolid = smooth((dock - 0.46) / 0.44)
  const slideChevrons = 1 - smooth((dock - 0.56) / 0.40)

  // Star rides all the way into C's lower-right lip, flares slightly, then dissolves.
  const starFade = 1 - smooth((beat - 1.42) / 0.46)
  const starFlare = 1 + 0.14 * smooth((beat - 1.32) / 0.14) * (1 - smooth((beat - 1.46) / 0.24))
  const star = starFade > 0 ? starFade * starFlare : 0

  const lockRipple = beat > 1.26 && beat < 2.08 ? unit((beat - 1.26) / 0.82) : 0

  // Signature white wake across C's upper chevron segments as the wheel locks in.
  const wake = (at: number) =>
    smooth((beat - at) / 0.12) * (1 - smooth((beat - at - 0.12) / 0.28))

  const plate = smooth((beat - 1.12) / 0.72)
  const wmInk = draw((beat - 1.20) / 1.40)
  const aInk = draw((beat - 1.34) / 1.40)
  const word = unit((beat - 1.35) / 1.50)
  const subtitle = unit((beat - 1.85) / 1.55)
  const echo = smooth((beat - 2.75) / 0.20) * (1 - smooth((beat - 2.95) / 0.65))

  const settled =
    dock === 1 &&
    wheelRing === 0 &&
    slideChevrons === 0 &&
    cSolid === 1 &&
    star === 0 &&
    lockRipple === 0 &&
    plate === 1 &&
    wmInk === 1 &&
    aInk === 1 &&
    word === 1 &&
    subtitle === 1 &&
    echo === 0

  return {
    dock,
    intro: 1,
    headAngle,
    wheelRing,
    slideChevrons,
    cSolid,
    star,
    lockRipple,
    tip: wake(1.26),
    middle: wake(1.44),
    plate,
    wmInk,
    aInk,
    word,
    subtitle,
    echo,
    settled,
  }
}

/** Deterministic pose along the full 8-beat (4.0 s) Play the Logo timeline. */
export function poseAt(seconds: number): Pose {
  const t = Math.max(0, Math.min(duration, seconds))
  if (t < loadingDuration) return loadingPoseAt(t)
  return revealPoseAt(t - loadingDuration, defaultDock)
}

export function letterProgress(word: number, index: number) {
  const start = .56 * index / (letters.length - 1)
  return unit((word - start) / .44)
}

export function letterOpacity(word: number, index: number) {
  return smooth(letterProgress(word, index))
}

export const subtitleWords = ['Advanced', 'Wheel', 'Music-Game', 'Charter'] as const

/** Per-word progress (0..1) and initial-letter cyan spark (0..1) for the subtitle cascade. */
export function subtitleWordPose(subtitle: number, index: number) {
  const start = 0.45 * index / (subtitleWords.length - 1)
  const local = unit((subtitle - start) / 0.55)
  const lead = smooth(local / 0.32)
  const body = smooth((local - 0.16) / 0.84)
  const spark = lead * (1 - smooth((local - 0.24) / 0.62))
  return { lead, body, spark }
}
