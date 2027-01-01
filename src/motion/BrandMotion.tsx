import { useId, type ReactNode } from 'react'
import * as glyph from './glyphs'
import {
  C_END_DEG,
  C_LOCAL_R,
  C_LOCAL_X,
  C_LOCAL_Y,
  C_START_DEG,
  MARK_SCALE,
  MARK_X,
  MARK_Y,
  arcPoint,
  duration,
  letterProgress,
  poseAt,
  subtitleWordPose,
  subtitleWords,
  wheelTransform,
  type Pose,
} from './timeline'

export type BrandTheme = 'circle' | 'magical'

interface BrandPalette {
  ice: string
  starBlue: string
  markInk: string
  wordInk: string
  plateFill: string
  plateStroke: string
  wheelRing: string
  subtitleInitial: string
  subtitleMuted: string
  subtitleSpark: string
  echoFill: string
}

const palettes: Record<BrandTheme, BrandPalette> = {
  circle: {
    ice: '#00d4ff',
    starBlue: '#009cff',
    markInk: '#f4f5f6',
    wordInk: '#f4f5f6',
    plateFill: '#12151C',
    plateStroke: '#2E3648',
    wheelRing: '#282F3E',
    subtitleInitial: '#E5EAF2',
    subtitleMuted: '#8E98AC',
    subtitleSpark: '#45B6E5',
    echoFill: '#00d4ff',
  },
  magical: {
    ice: '#00c4ee',
    starBlue: '#0092e0',
    markInk: '#FAF6EC',
    wordInk: '#1F3831',
    plateFill: '#192F30',
    plateStroke: '#C3B295',
    wheelRing: '#DDD1BC',
    subtitleInitial: '#1F3831',
    subtitleMuted: '#64746C',
    subtitleSpark: '#235F51',
    echoFill: '#235F51',
  },
}

const subtitleFont = "'Manrope Variable', 'Manrope', system-ui, -apple-system, sans-serif"

// Four acronym words evenly distributed across the 876-unit width of AWMCharter.
const subtitleSlots = [
  { word: subtitleWords[0], x: 2 },
  { word: subtitleWords[1], x: 254 },
  { word: subtitleWords[2], x: 441 },
  { word: subtitleWords[3], x: 738 },
] as const

const tracks = {
  a: 'M178 476 L308 207 438 476',
  w: 'M505 185 L579 451 689 213 799 451 873 185',
}

function polar(radius: number, degrees: number) {
  const rad = degrees * Math.PI / 180
  return { x: radius * Math.cos(rad), y: radius * Math.sin(rad) }
}

const C_R_IN = 66
const C_R_OUT = 149
const C_R_MID = (C_R_IN + C_R_OUT) / 2

function annularChevronPath(a0: number, a1: number, vDeg: number) {
  const out0 = polar(C_R_OUT, a0)
  const out1 = polar(C_R_OUT, a1)
  const tip = polar(C_R_MID, a1 - vDeg)
  const in1 = polar(C_R_IN, a1)
  const in0 = polar(C_R_IN, a0)
  const notch = polar(C_R_MID, a0 - vDeg)
  const f = (n: number) => n.toFixed(2)
  return `M${f(out0.x)} ${f(out0.y)}A${C_R_OUT} ${C_R_OUT} 0 0 0 ${f(out1.x)} ${f(out1.y)}L${f(tip.x)} ${f(tip.y)}L${f(in1.x)} ${f(in1.y)}A${C_R_IN} ${C_R_IN} 0 0 1 ${f(in0.x)} ${f(in0.y)}L${f(notch.x)} ${f(notch.y)}Z`
}

// 11 wide, tightly-nested annular chevron wedges matching C's exact r=66..149 band and maimai slide density.
const slideChevrons = Array.from({ length: 11 }, (_, i) => {
  const pitch = 25.2
  const solid = 19.6
  const a0 = C_START_DEG - i * pitch
  const a1 = a0 - solid
  const u = (i + 0.5) / 11
  return { d: annularChevronPath(a0, a1, 15.5), u }
})

function smooth01(t: number) {
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}

// Trace the centerline, then remove the mask to leave the exact brand outline.
function Trace({ track, progress, strokeColor, children }: {
  track: keyof typeof tracks
  progress: number
  strokeColor: string
  children: ReactNode
}) {
  const id = useId()
  if (progress <= 0) return null
  if (progress === 1) return children
  const path = tracks[track]
  const guideOpacity = 0.52 * Math.min(1, progress * 8) * Math.min(1, (1 - progress) * 5)
  return (
    <g>
      <path d={path} opacity={guideOpacity} stroke={strokeColor}
        strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
        <path d={path} pathLength="1" fill="none" stroke="white" strokeWidth={74 + 60 * progress}
          strokeDasharray={`${progress} 1`} strokeLinejoin="round" strokeLinecap="round" />
      </mask>
      <g mask={`url(#${id})`} opacity={Math.min(1, progress * 10)}>{children}</g>
    </g>
  )
}

function SlideStar({ x, y, spin, scale, pal }: { x: number; y: number; spin: number; scale: number; pal: BrandPalette }) {
  if (scale <= 0) return null
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${spin.toFixed(2)}) scale(${scale.toFixed(4)}) translate(-63 -63)`}>
      <path d={glyph.slideStar} fill={pal.starBlue} fillRule="evenodd"
        stroke={pal.markInk} strokeWidth="5.2" strokeLinejoin="round" strokeLinecap="round" />
    </g>
  )
}

function BrandC({ tip, middle, pal }: { tip: number; middle: number; pal: BrandPalette }) {
  return (
    <g fill={pal.ice} stroke={pal.ice} strokeWidth="12" strokeLinejoin="round">
      <path d={glyph.cBody} />
      <path d={glyph.cMiddle} />
      <path d={glyph.cTip} />
      {(tip > 0 || middle > 0) && (
        <g fill="white" stroke="white">
          {middle > 0 && <path d={glyph.cMiddle} opacity={middle} />}
          {tip > 0 && <path d={glyph.cTip} opacity={tip} />}
        </g>
      )}
    </g>
  )
}

function LockRipple({ progress, cx, cy, pal }: { progress: number; cx: number; cy: number; pal: BrandPalette }) {
  if (progress <= 0 || progress >= 1) return null
  const ease = 1 - Math.pow(1 - progress, 3)
  const r = C_LOCAL_R + 72 * ease
  const opacity = 0.42 * (1 - ease)
  return (
    <circle cx={cx} cy={cy} r={r.toFixed(2)} fill="none" stroke={pal.ice}
      strokeWidth={(8 * (1 - 0.55 * ease)).toFixed(2)} opacity={opacity.toFixed(3)} />
  )
}

/** Tight, wide annular chevron slide with AWMCharter's hollow blue/white star head. */
function WheelSlide({ pose, compact, pal }: { pose: Pose; compact: boolean; pal: BrandPalette }) {
  if (pose.dock >= 1) return null
  const { x, y, scale } = wheelTransform(pose.dock, pose.intro, compact)
  const slideRot = pose.headAngle - C_END_DEG
  const starPos = polar(C_LOCAL_R, pose.headAngle)

  // Star sits snugly at the head, slightly wider than the r=66..149 chevron band.
  const starScale = pose.star * 1.06 * Math.pow(1.26 / 1.06, pose.dock)

  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(5)})`}>
      {pose.wheelRing > 0 && (
        <circle r={C_LOCAL_R} fill="none" stroke={pal.wheelRing} strokeWidth="2.6"
          opacity={(0.55 * pose.wheelRing).toFixed(3)} />
      )}

      <g transform={`rotate(${slideRot.toFixed(2)})`}>
        {pose.slideChevrons > 0 && (
          <g fill={pal.ice} stroke={pal.ice} strokeWidth="4.5" strokeLinejoin="round"
            opacity={pose.slideChevrons.toFixed(3)}>
            {slideChevrons.map(({ d, u }) => {
              const tailFloor = 0.42 + 0.58 * pose.dock
              const alpha = tailFloor + (1 - tailFloor) * Math.pow(u, 0.75)
              return <path key={u} d={d} opacity={alpha.toFixed(3)} />
            })}
          </g>
        )}

        {pose.cSolid > 0 && (
          <g transform={`translate(${-C_LOCAL_X} ${-C_LOCAL_Y})`} opacity={pose.cSolid.toFixed(3)}>
            <BrandC tip={pose.tip} middle={pose.middle} pal={pal} />
          </g>
        )}
      </g>

      <LockRipple progress={pose.lockRipple} cx={0} cy={0} pal={pal} />
      <SlideStar x={starPos.x} y={starPos.y} spin={pose.headAngle * 1.45} scale={starScale} pal={pal} />
    </g>
  )
}

function Mark({ pose, pal }: { pose: Pose; pal: BrandPalette }) {
  // Rotate the entire trace, not just the outline. W and M write in opposition.
  const w = (
    <Trace track="w" progress={pose.wmInk} strokeColor={pal.markInk}>
      <path d={glyph.m} transform="rotate(180 512 512)" />
    </Trace>
  )
  const plateScale = 0.92 + 0.08 * pose.plate
  const endPoint = arcPoint(1)
  return (
    <g fill={pal.markInk}>
      {pose.plate > 0 && (
        <path d={glyph.plate} fill={pal.plateFill} stroke={pal.plateStroke} strokeWidth="7"
          opacity={pose.plate < 1 ? pose.plate.toFixed(3) : undefined}
          transform={pose.plate < 1 ? `translate(512 512) scale(${plateScale.toFixed(4)}) translate(-512 -512)` : undefined} />
      )}
      <Trace track="a" progress={pose.aInk} strokeColor={pal.markInk}>
        <path d={glyph.a} transform="translate(2 0)" />
      </Trace>
      {w}
      <g transform="rotate(180 512 512)">{w}</g>
      {pose.dock >= 1 && (
        <g>
          <BrandC tip={pose.tip} middle={pose.middle} pal={pal} />
          <LockRipple progress={pose.lockRipple} cx={C_LOCAL_X} cy={C_LOCAL_Y} pal={pal} />
          <SlideStar x={endPoint.x} y={endPoint.y} spin={pose.headAngle * 1.45} scale={pose.star * 1.26} pal={pal} />
        </g>
      )}
    </g>
  )
}

export function AppMark({ theme = 'circle' }: { theme?: BrandTheme }) {
  const pal = palettes[theme]
  return (
    <svg aria-hidden="true" viewBox="-4 -4 1032 1032">
      <Mark pose={poseAt(duration)} pal={pal} />
    </svg>
  )
}

function Wordmark({ word, echo, pal }: Pose & { pal: BrandPalette }) {
  if (word <= 0) return null
  return (
    <g transform="translate(491 378)" fill={pal.wordInk} fillRule="evenodd">
      {word === 1 ? <path d={glyph.wordmark} /> : glyph.letters.map((letter, i) => {
        const p = letterProgress(word, i)
        if (p <= 0) return null
        if (p === 1) return <path key={i} d={letter} />
        const s = smooth01(p)
        const strokeRaw = Math.min(1, p / 0.72)
        const strokeDraw = strokeRaw * (2 - strokeRaw)
        const strokeAlpha = 1 - smooth01((p - 0.50) / 0.50)
        const fillAlpha = smooth01((p - 0.24) / 0.66)
        const lift = (1 - s) * 8
        return (
          <g key={i} transform={lift > 0.05 ? `translate(0 ${lift.toFixed(2)})` : undefined}>
            {fillAlpha > 0 && <path d={letter} fillOpacity={fillAlpha.toFixed(3)} />}
            {strokeAlpha > 0 && (
              <path d={letter} fill="none" stroke={i === 3 ? pal.echoFill : pal.wordInk} strokeWidth="2.6"
                strokeLinecap="round" strokeLinejoin="round" pathLength="1"
                strokeDasharray={`${strokeDraw.toFixed(4)} 1`} strokeOpacity={(strokeAlpha * 0.9).toFixed(3)} />
            )}
          </g>
        )
      })}
      {echo > 0 && <path d={glyph.letters[3]} fill={pal.echoFill} opacity={echo.toFixed(3)} />}
    </g>
  )
}

function Subtitle({ subtitle, echo, pal }: Pose & { pal: BrandPalette }) {
  if (subtitle <= 0) return null
  return (
    <g transform="translate(491 527)" fontFamily={subtitleFont} fontSize="34" letterSpacing="1.8">
      {subtitleSlots.map(({ word, x }, i) => {
        const { lead, body, spark } = subtitleWordPose(subtitle, i)
        if (lead <= 0) return null
        const initial = word[0]
        const rest = word.slice(1)
        const initialLift = (1 - lead) * 6
        const bodyShift = (1 - body) * -10
        const accent = i === 3 ? Math.max(spark, echo) : spark
        return (
          <g key={word} transform={`translate(${x} ${initialLift > 0.05 ? initialLift.toFixed(2) : 0})`}>
            <text fill={pal.subtitleMuted} fontWeight="500">
              <tspan fill={pal.subtitleInitial} fontWeight="700" fillOpacity={lead < 1 ? lead.toFixed(3) : undefined}>
                {initial}
              </tspan>
              {body > 0 && (
                <tspan dx={bodyShift < -0.05 ? bodyShift.toFixed(2) : undefined}
                  fillOpacity={body < 1 ? body.toFixed(3) : undefined}>
                  {rest}
                </tspan>
              )}
            </text>
            {accent > 0.01 && (
              <text fill={pal.subtitleSpark} fontWeight="700" opacity={accent.toFixed(3)} aria-hidden="true">
                {initial}
              </text>
            )}
          </g>
        )
      })}
    </g>
  )
}

/**
 * Both crops stay fixed: a 16:9 video frame or a tight inline wordmark.
 * Pass `time` for deterministic playback/export, or `pose` for live loading-to-reveal transitions.
 */
export function BrandMotion({ time = duration, compact = false, pose: customPose, theme = 'circle' }: {
  time?: number
  compact?: boolean
  pose?: Pose
  theme?: BrandTheme
}) {
  const pose = customPose ?? poseAt(time)
  const pal = palettes[theme]
  return (
    <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AWMCharter — Advanced Wheel Music-Game Charter"
      viewBox={compact ? '225 336 1150 228' : '0 0 1600 900'}>
      <g transform={`translate(${MARK_X} ${MARK_Y}) scale(${MARK_SCALE})`}>
        <Mark pose={pose} pal={pal} />
      </g>
      <Wordmark {...pose} pal={pal} />
      <Subtitle {...pose} pal={pal} />
      <WheelSlide pose={pose} compact={compact} pal={pal} />
    </svg>
  )
}
