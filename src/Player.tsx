import { useEffect, useRef, useState } from 'react'
import {
  Check, ChevronDown, LoaderCircle, Maximize, Minimize, Pause, Play, Repeat2, RotateCcw, StepBack, StepForward,
} from 'lucide-react'
import { BrandMotion } from './motion/BrandMotion'
import {
  beats,
  bpm,
  computeDockParams,
  duration,
  fps,
  frames,
  loadingDuration,
  loadingPoseAt,
  revealDuration,
  revealPoseAt,
  type DockParams,
  type Pose,
} from './motion/timeline'
import { Backdrop } from './Backdrop'
import './player.css'

const speeds = [.25, .5, .75, 1, 1.5, 2]
const clock = (seconds: number) => '0:' + seconds.toFixed(2).padStart(5, '0')

type LiveState =
  | { kind: 'idle' }
  | { kind: 'loading'; elapsed: number; pose: Pose }
  | { kind: 'revealing'; elapsed: number; dock: DockParams; pose: Pose }

function usePlayback() {
  const [time, setTime] = useState(duration)
  const [playing, setPlaying] = useState(false)
  const [loop, setLoop] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [live, setLive] = useState<LiveState>({ kind: 'idle' })
  const current = useRef(duration)
  const liveRef = useRef<LiveState>({ kind: 'idle' })

  function setLiveState(next: LiveState) {
    liveRef.current = next
    setLive(next)
  }

  function seek(t: number) {
    current.current = Math.min(duration, Math.max(0, t))
    setTime(current.current)
  }

  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      seek(0)
      setPlaying(true)
    }
  }, [])

  // Standard deterministic timeline playback.
  useEffect(() => {
    if (!playing || live.kind !== 'idle') return
    let previous = performance.now()
    let handle: number
    function tick(now: number) {
      const t = current.current + Math.max(0, now - previous) * speed / 1000
      previous = now
      if (!loop && t >= duration) {
        seek(duration)
        setPlaying(false)
        return
      }
      seek(t % duration)
      handle = requestAnimationFrame(tick)
    }
    handle = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(handle)
  }, [playing, speed, loop, live.kind])

  // Live indefinite loading loop -> seamless C¹-continuous reveal from any angle.
  useEffect(() => {
    if (live.kind === 'idle') return
    let previous = performance.now()
    let handle: number
    function tick(now: number) {
      const dt = Math.max(0, now - previous) * speed / 1000
      previous = now
      const state = liveRef.current
      if (state.kind === 'loading') {
        const elapsed = state.elapsed + dt
        const pose = loadingPoseAt(elapsed)
        setLiveState({ kind: 'loading', elapsed, pose })
        seek(elapsed % loadingDuration)
      } else if (state.kind === 'revealing') {
        const elapsed = state.elapsed + dt
        if (elapsed >= revealDuration) {
          setLiveState({ kind: 'idle' })
          seek(duration)
          setPlaying(false)
          return
        }
        const pose = revealPoseAt(elapsed, state.dock)
        setLiveState({ kind: 'revealing', elapsed, dock: state.dock, pose })
        seek(loadingDuration + elapsed)
      } else {
        return
      }
      handle = requestAnimationFrame(tick)
    }
    handle = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(handle)
  }, [live.kind, speed])

  function startLoading() {
    setPlaying(false)
    seek(0)
    setLiveState({ kind: 'loading', elapsed: 0, pose: loadingPoseAt(0) })
  }

  function finishLoading() {
    const state = liveRef.current
    if (state.kind !== 'loading') return
    const dock = computeDockParams(state.pose.headAngle)
    setLiveState({ kind: 'revealing', elapsed: 0, dock, pose: revealPoseAt(0, dock) })
    seek(loadingDuration)
  }

  function toggleLoading() {
    if (liveRef.current.kind === 'loading') finishLoading()
    else startLoading()
  }

  function toggle() {
    if (liveRef.current.kind === 'loading') {
      finishLoading()
      return
    }
    if (liveRef.current.kind === 'revealing') {
      setLiveState({ kind: 'idle' })
      setPlaying(false)
      return
    }
    if (current.current === duration) seek(0)
    setPlaying(!playing)
  }

  function scrub(frame: number) {
    if (liveRef.current.kind !== 'idle') setLiveState({ kind: 'idle' })
    setPlaying(false)
    seek(frame / fps)
  }

  const activePose = live.kind === 'idle' ? undefined : live.pose
  const isPlaying = playing || live.kind !== 'idle'

  return {
    time,
    playing: isPlaying,
    loadingMode: live.kind === 'loading',
    revealingLive: live.kind === 'revealing',
    activePose,
    toggle,
    toggleLoading,
    scrub,
    speed,
    setSpeed,
    loop,
    setLoop,
  }
}

export function Player() {
  const {
    time, playing, loadingMode, activePose, toggle, toggleLoading, scrub, speed, setSpeed, loop, setLoop,
  } = usePlayback()
  const stage = useRef<HTMLDivElement>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const frame = Math.round(time * fps)
  const done = !loadingMode && time === duration
  const action = loadingMode ? '完成加载' : playing ? '暂停' : done ? '重新播放' : '播放'
  const PlayIcon = loadingMode ? Check : playing ? Pause : done ? RotateCcw : Play

  useEffect(() => {
    function sync() { setFullscreen(document.fullscreenElement === stage.current) }
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  return (
    <main className="studio">
      <div className="title">
        <h1><span className="bars" aria-hidden="true" />Play the Logo</h1>
        <div className="meta">
          <span>{bpm} BPM</span><span>{fps} FPS</span>
        </div>
      </div>
      <div className="stage" ref={stage}
        onKeyDown={event => {
          if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return
          if (event.key === ' ' && event.target === event.currentTarget) toggle()
          else if (event.key === 'ArrowLeft') scrub(frame - 1)
          else if (event.key === 'ArrowRight') scrub(frame + 1)
          else return
          event.preventDefault()
        }}
        tabIndex={0} role="group" aria-label="品牌动效播放器">
        <button className="screen" type="button" aria-label={loadingMode ? '完成加载' : action + '动效'} onClick={toggle}>
          <Backdrop />
          <span className="crosses" aria-hidden="true" />
          <BrandMotion time={time} pose={activePose} />
        </button>
        <div className="deck">
          <div className="progress">
            <div className="rail" style={{ backgroundSize: `${100 * time / duration}% 100%` }} />
            {Array.from({ length: beats - 1 }, (_, i) =>
              <i key={i} style={{ left: `${(i + 1) * 100 / beats}%` }} />)}
            <input aria-label="动画帧" type="range" min={0} max={frames} value={frame}
              aria-valuetext={clock(time)} onChange={e => scrub(e.currentTarget.valueAsNumber)} />
          </div>
          <div className="controls">
            <button className="play" aria-label={action} title={action} onClick={toggle}>
              <PlayIcon fill={done || loadingMode ? 'none' : 'currentColor'} strokeWidth={done || loadingMode ? 2.25 : 1.5} />
            </button>
            <button aria-label="上一帧" title="上一帧" disabled={frame === 0 && !loadingMode} onClick={() => scrub(frame - 1)}><StepBack /></button>
            <button aria-label="下一帧" title="下一帧" disabled={frame === frames && !loadingMode} onClick={() => scrub(frame + 1)}><StepForward /></button>
            <div className="time">
              {loadingMode ? <span className="live-tag">LOADING</span> : <>{clock(time)} <span>/</span> <span>{clock(duration)}</span></>}
            </div>
            <button className="loader-toggle" type="button" aria-pressed={loadingMode}
              title={loadingMode ? '点击结束加载并滚入 Logo' : '模拟持续加载循环，随时点击结束并滚入 Logo'}
              onClick={toggleLoading}>
              {loadingMode ? <Check size={15} /> : <LoaderCircle size={15} />}
              <span>{loadingMode ? '完成加载' : '模拟加载'}</span>
            </button>
            <label className="speed">
              {speed}× <ChevronDown size={14} />
              <select aria-label="播放速度" value={speed} onChange={e => setSpeed(Number(e.target.value))}>
                {speeds.map(s => <option key={s} value={s}>{s}×</option>)}
              </select>
            </label>
            <button aria-label="循环播放" title="循环播放" aria-pressed={loop} onClick={() => setLoop(!loop)}><Repeat2 /></button>
            {typeof document !== 'undefined' && document.fullscreenEnabled && (
              <button aria-label={fullscreen ? '退出全屏' : '全屏'} title={fullscreen ? '退出全屏' : '全屏'}
                onClick={() => fullscreen ? document.exitFullscreen() : stage.current?.requestFullscreen()}>
                {fullscreen ? <Minimize /> : <Maximize />}
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
