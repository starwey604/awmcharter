import { memo } from 'react'
import { slideStar } from '../motion/glyphs'

// 4 core AWMCharter note silhouettes normalized to an identical ~26-28px optical footprint:
// 1. Tap (double ring)  2. Star (hollow 5-point star)
// 3. Hold (compact hex) 4. Touch (simplified 4-petal cross)

const TAP_PATH =
  'M0 -12 A12 12 0 1 0 0 12 A12 12 0 1 0 0 -12 Z M0 -7.2 A7.2 7.2 0 1 1 0 7.2 A7.2 7.2 0 1 1 0 -7.2 Z'

const HOLD_PATH =
  'M0 -13.5 L10.8 -7.2 V7.2 L0 13.5 L-10.8 7.2 V-7.2 Z M0 -8.6 L6.6 -4.6 V4.6 L0 8.6 L-6.6 4.6 V-4.6 Z'

// One simplified inward-pointing rounded petal (top), repeated at 0/90/180/270 deg.
const TOUCH_PETAL_SIMPLE =
  'M-4.6 -12.6 H4.6 Q6.4 -12.6 5.4 -10.9 L1.1 -4.4 Q0 -2.8 -1.1 -4.4 L-5.4 -10.9 Q-6.4 -12.6 -4.6 -12.6 Z'

function TapGlyph({ x, y }: { x: number; y: number }) {
  return <path d={TAP_PATH} transform={`translate(${x} ${y})`} strokeWidth="1.35" />
}

function HoldGlyph({ x, y }: { x: number; y: number }) {
  return <path d={HOLD_PATH} transform={`translate(${x} ${y})`} strokeWidth="1.35" />
}

function StarGlyph({ x, y }: { x: number; y: number }) {
  // slideStar sits in 126x126 (radius ~51.5); scale 0.275 normalizes diameter to ~28px.
  return (
    <path
      d={slideStar}
      transform={`translate(${x} ${y}) scale(0.275) translate(-63 -63)`}
      strokeWidth="4.9"
    />
  )
}

function TouchGlyph({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeWidth="1.35">
      <path d={TOUCH_PETAL_SIMPLE} />
      <path d={TOUCH_PETAL_SIMPLE} transform="rotate(90)" />
      <path d={TOUCH_PETAL_SIMPLE} transform="rotate(180)" />
      <path d={TOUCH_PETAL_SIMPLE} transform="rotate(270)" />
      <circle r="1.9" />
    </g>
  )
}

/**
 * Seamless 288x288 equidistant 45° diamond-lattice backdrop featuring
 * uniformly sized, upright, monochrome AWMCharter note icons.
 * Drifts smoothly along its 45° symmetry axis and follows Circle / Magical themes.
 */
export const NoteBackdrop = memo(function NoteBackdrop() {
  return (
    <div className="note-backdrop" aria-hidden="true">
      <div className="note-backdrop-layer">
        <svg className="note-backdrop-svg" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="awmc-note-pattern"
              width="288"
              height="288"
              patternUnits="userSpaceOnUse"
            >
              <g
                className="note-motif-shapes"
                fillRule="evenodd"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                {/* Row 0 (y = 36) */}
                <TapGlyph x={36} y={36} />
                <HoldGlyph x={180} y={36} />

                {/* Row 1 (y = 108, half-step offset) */}
                <StarGlyph x={108} y={108} />
                <TouchGlyph x={252} y={108} />

                {/* Row 2 (y = 180, alternating pair) */}
                <HoldGlyph x={36} y={180} />
                <TapGlyph x={180} y={180} />

                {/* Row 3 (y = 252, half-step alternating pair) */}
                <TouchGlyph x={108} y={252} />
                <StarGlyph x={252} y={252} />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#awmc-note-pattern)" />
        </svg>
      </div>
    </div>
  )
})
