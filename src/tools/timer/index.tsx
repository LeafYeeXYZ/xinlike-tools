import { Pause, Play, Plus, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { formatTime, readDuration } from '../../lib/timer'

function chime(context: AudioContext) {
  for (const [index, tone] of [523.25, 659.26, 783.99].entries()) {
    const sound = context.createOscillator()
    const volume = context.createGain()
    const start = context.currentTime + index * 0.22
    sound.frequency.value = tone
    volume.gain.setValueAtTime(0, start)
    volume.gain.linearRampToValueAtTime(0.11, start + 0.03)
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.85)
    sound.connect(volume).connect(context.destination)
    sound.start(start)
    sound.stop(start + 0.9)
  }
}

type Phase = 'ready' | 'running' | 'paused' | 'finished'

export default function Timer() {
  const [minutes, setMinutes] = useState('3')
  const [seconds, setSeconds] = useState('0')
  const [phase, setPhase] = useState<Phase>('ready')
  const [ms, setMs] = useState(0)
  const [extra, setExtra] = useState(0)
  const [sound, setSound] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const context = useRef<AudioContext | null>(null)
  const deadline = useRef(0)
  const initial = readDuration(minutes, seconds)
  const remaining = phase === 'ready' ? initial : Math.ceil(ms / 1000)
  const progress = remaining / Math.max(1, initial + extra)

  useEffect(
    () => () => {
      void context.current?.close()
    },
    [],
  )
  useEffect(() => {
    if (phase !== 'running') return
    const tick = () => {
      const rest = Math.max(0, deadline.current - Date.now())
      setMs(rest)
      if (rest === 0) {
        setPhase('finished')
        if (sound && context.current) chime(context.current)
      }
    }
    const timer = window.setInterval(tick, 125)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [phase, sound])

  function toggleSound() {
    if (sound) {
      setSound(false)
      return
    }
    try {
      context.current ??= new AudioContext()
      setSound(true)
      setAudioError(false)
      void context.current.resume().catch(() => {
        setSound(false)
        setAudioError(true)
      })
    } catch {
      setAudioError(true)
    }
  }
  function startOrPause() {
    if (phase === 'running') {
      const rest = Math.max(0, deadline.current - Date.now())
      setMs(rest)
      setPhase(rest ? 'paused' : 'finished')
    } else {
      const duration = phase === 'paused' ? ms : initial * 1000
      if (!duration) return
      if (phase !== 'paused') setExtra(0)
      deadline.current = Date.now() + duration
      setMs(duration)
      setPhase('running')
    }
  }

  function reset() {
    setPhase('ready')
    setExtra(0)
  }

  return (
    <section className="flex flex-col items-center gap-5">
      <div className="relative grid w-[min(100%,48dvh,32rem)] place-items-center">
        <svg viewBox="0 0 220 220" className="col-start-1 row-start-1 w-full" aria-hidden="true">
          <circle cx="110" cy="110" r="103" fill="none" stroke="var(--rule)" strokeWidth="7" />
          <circle
            cx="110"
            cy="110"
            r="103"
            fill="none"
            stroke={phase === 'finished' ? '#e4a032' : 'var(--accent)'}
            strokeWidth="7"
            strokeLinecap="round"
            transform="rotate(-90 110 110)"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={phase === 'finished' ? 0 : 1 - progress}
          />
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={i % 5 ? 'M110 14v2' : 'M110 14v5'}
              stroke="currentColor"
              opacity={i % 5 ? 0.35 : 0.75}
              transform={`rotate(${i * 6} 110 110)`}
            />
          ))}
        </svg>
        <div className="col-start-1 row-start-1 text-center">
          <p
            className="text-[min(18vw,10.3dvh,6.5rem)] leading-tight font-bold tracking-tight tabular-nums"
            role="timer"
          >
            {formatTime(remaining)}
          </p>
          <p className="mt-2 text-lg" role="status">
            {{ ready: '准备开始', running: '计时中', paused: '已暂停', finished: '时间到' }[phase]}
          </p>
        </div>
      </div>
      {phase === 'ready' && (
        <>
          <div className="actions gap-1! sm:gap-3!">
            {[1, 3, 5, 10, 15].map((n) => (
              <button
                type="button"
                className="button px-1.5! sm:px-3!"
                key={n}
                aria-pressed={initial === 60 * n}
                onClick={() => {
                  setMinutes(String(n))
                  setSeconds('0')
                }}
              >
                {n} 分
              </button>
            ))}
          </div>
          <div className="actions">
            <label>
              <input
                className="field mr-2 w-20!"
                type="number"
                min={0}
                max={99}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
              />
              分
            </label>
            <label>
              <input
                className="field mr-2 w-20!"
                type="number"
                min={0}
                max={59}
                value={seconds}
                onChange={(e) => setSeconds(e.target.value)}
              />
              秒
            </label>
          </div>
          {!initial && (
            <p className="error" role="alert">
              请设置 1 秒到 99 分 59 秒之间的有效时长
            </p>
          )}
        </>
      )}
      <div className="actions">
        <button type="button" className="button primary" disabled={!initial} onClick={startOrPause}>
          {phase === 'running' ? <Pause size={19} /> : <Play size={19} />}
          {{ ready: '开始计时', running: '暂停', paused: '继续', finished: '再来一次' }[phase]}
        </button>
        {(phase === 'running' || phase === 'paused') && (
          <button
            type="button"
            className="button"
            disabled={initial + extra > 5969}
            onClick={() => {
              deadline.current += 30000
              setMs(ms + 30000)
              setExtra(extra + 30)
            }}
          >
            <Plus size={18} />
            30 秒
          </button>
        )}
        {phase !== 'ready' && (
          <button type="button" className="button" onClick={reset}>
            <RotateCcw size={18} />
            调整时长
          </button>
        )}
        <button className="button" type="button" aria-pressed={sound} onClick={toggleSound}>
          {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}提示音{sound ? '开' : '关'}
        </button>
      </div>
      {audioError && (
        <p className="error" role="alert">
          当前浏览器无法播放提示音，将保留画面提醒
        </p>
      )}
    </section>
  )
}
