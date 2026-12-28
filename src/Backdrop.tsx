import { memo } from 'react'

// Fine strands of a waveform frame the stage, separate from the portable logo.
export const Backdrop = memo(function Backdrop() {
  return (
    <svg viewBox="0 0 1400 700" preserveAspectRatio="none" className="waves" aria-hidden="true">
      <defs>
        <linearGradient id="spectrum">
          <stop stopColor="#3680ff" />
          <stop offset=".16" stopColor="#00ddff" />
          <stop offset=".33" stopColor="#196ee3" stopOpacity="0" />
          <stop offset=".67" stopColor="#1347cc" stopOpacity="0" />
          <stop offset=".84" stopColor="#277fff" />
          <stop offset="1" stopColor="#32e4ff" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#spectrum)">
        {Array.from({ length: 44 }, (_, i) => {
          const t = i / 43
          return (
            <path key={i} opacity={.16 + .48 * Math.pow(1 - t, 4)} strokeWidth={i === 0 ? 2 : 1}
              d={`M-10 ${360 + t * 238}
                C185 ${650 - t * 480} 235 ${343 + t * 470} 530 500
                C790 370 895 152 1050 ${195 + t * 15}
                C1240 ${240 + t * 240} 1270 ${335 - t * 440} 1410 ${126 + t * 232}`} />
          )
        })}
      </g>
    </svg>
  )
})
