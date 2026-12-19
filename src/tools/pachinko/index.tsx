import { Play, ChevronsDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import {
  ballRadius,
  binWidth,
  dividers,
  launchX,
  pinRadius,
  pins,
  scoreLayout,
  simulate,
  summarize,
  width,
  type Point,
} from '../../lib/pachinko'

const colors = new Map([
  [10, '#bfdbfe'],
  [20, '#c4b5fd'],
  [30, '#fef0a6'],
  [50, '#ffaaaa'],
])

function emptyBoard() {
  return Array.from({ length: 10 }, () => 0)
}

export default function Pachinko() {
  const [position, setPosition] = useState(50)
  const [scores] = useState(scoreLayout)
  const [counts, setCounts] = useState(emptyBoard)
  const [last, setLast] = useState<number | null>(null)
  const [balls, setBalls] = useState<Point[]>([])
  const [busy, setBusy] = useState(false)
  const animation = useRef(0)
  const { total, shots, mean } = summarize(counts, scores)
  const high = Math.max(1, ...counts)

  useEffect(() => () => cancelAnimationFrame(animation.current), [])

  function shoot(amount: number) {
    if (busy) return
    const drops = Array.from({ length: amount }, () =>
      simulate(position, (Math.random() - 0.5) * 150),
    )
    const newCounts = [...counts]
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    setBusy(true)
    setLast(null)

    function frame(now: number) {
      const elapsed = (now - start) * 0.06
      const moving: Point[] = []
      let finished = 0
      const tally = [...newCounts]
      let latest = -1
      let endFrame = -1
      for (const [i, drop] of drops.entries()) {
        const offset = i * 4
        const index = Math.floor(elapsed - offset)
        if (reduced || index >= drop.path.length) {
          tally[drop.slot]++
          finished++
          if (offset + drop.path.length > endFrame) {
            endFrame = offset + drop.path.length
            latest = drop.slot
          }
        } else if (index >= 0) moving.push(drop.path[index])
      }
      setBalls(moving)
      if (finished > 0) {
        setCounts(tally)
        setLast(latest)
      }
      if (finished === amount) setBusy(false)
      else animation.current = requestAnimationFrame(frame)
    }
    animation.current = requestAnimationFrame(frame)
  }

  function aim(clientX: number, board: SVGSVGElement) {
    if (busy) return
    const rect = board.getBoundingClientRect()
    const x = ((clientX - rect.left) * width) / rect.width
    setPosition(Math.min(100, Math.max(0, Math.round(((x - 22) / (width - 44)) * 100))))
  }

  return (
    <div className="pachinko-layout grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
      <div className="bd min-w-0 overflow-hidden">
        <svg
          viewBox="0 0 600 460"
          className="well block w-full cursor-crosshair touch-pan-y select-none"
          role="img"
          aria-label="弹珠轨道，底部有十个不同分值的落点"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            aim(e.clientX, e.currentTarget)
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) aim(e.clientX, e.currentTarget)
          }}
        >
          <path d="M0 50H600" stroke="currentColor" strokeDasharray="4 5" opacity=".28" />
          <path d={`M${launchX(position)} 35v35`} stroke="currentColor" strokeDasharray="4 5" />
          <g fill="currentColor">
            {pins.map((pin) => (
              <circle key={`${pin.x}-${pin.y}`} cx={pin.x} cy={pin.y} r={pinRadius} />
            ))}
          </g>
          {dividers.map((x) => (
            <path
              key={x}
              d={`M${x} 378v44`}
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="4"
            />
          ))}
          {scores.map((score, i) => (
            <g key={i}>
              <rect
                x={i * binWidth}
                y="420"
                width={binWidth}
                height="40"
                fill={colors.get(score)}
                stroke="#162456"
                strokeWidth={last === i ? 4 : 1}
              />
              <text
                x={i * binWidth + 30}
                y="448"
                fill="#162456"
                textAnchor="middle"
                fontSize="22"
                fontWeight="bold"
              >
                {score}
              </text>
            </g>
          ))}
          {(!busy ? [{ x: launchX(position), y: 25 }] : balls).map((ball, i) => (
            <g key={i} transform={`translate(${ball.x} ${ball.y})`}>
              <circle r={ballRadius} fill="#ff8858" stroke="#822e2c" strokeWidth="1.5" />
              <circle r="3" cx="-3" cy="-3" fill="#fff7d3" />
            </g>
          ))}
        </svg>
        <div className="p-4 sm:p-5">
          <label className="flex items-center gap-3 text-sm">
            发射位置
            <input
              aria-label="发射位置"
              className="h-8 min-w-0 flex-1 accent-blue-700 dark:accent-blue-300"
              type="range"
              min={0}
              max={100}
              value={position}
              disabled={busy}
              onChange={(e) => setPosition(e.target.valueAsNumber)}
            />
            <span className="w-12 text-right">{position}%</span>
          </label>
          <div className="actions mt-3">
            <button
              type="button"
              disabled={busy}
              className="button primary"
              onClick={() => shoot(1)}
            >
              <Play size={17} />
              发射一颗
            </button>
            <button type="button" disabled={busy} className="button" onClick={() => shoot(30)}>
              <ChevronsDown size={19} />
              连发 30 颗
            </button>
          </div>
        </div>
      </div>
      <section className="panel">
        <h2 className="text-xl font-bold">落点分布</h2>
        <p role="status" className="subtle minor my-3">
          {busy
            ? '弹珠下落中…'
            : last === null
              ? '猜一猜，哪一格会接到最多弹珠？'
              : `上一颗落在第 ${last + 1} 格，得到 ${scores[last]} 分`}
        </p>
        <div className="flex h-48 gap-1" aria-label="每格落点次数">
          {counts.map((count, i) => (
            <div
              className="flex min-w-0 flex-1 flex-col justify-end text-center text-xs sm:text-sm"
              key={i}
            >
              <span className="sr-only">第 {i + 1} 格</span>
              <span>
                {count}
                <span className="sr-only"> 次</span>
              </span>
              <div
                className="bd-t mt-1"
                style={{ height: `${(count / high) * 74}%`, background: colors.get(scores[i]) }}
              />
              <span className="bd-t pt-1" aria-hidden="true">
                {i + 1}
              </span>
            </div>
          ))}
        </div>
        <p className="subtle minor my-4 text-center">从左至右 · 第 1 至 10 格</p>
        <dl className="bd-t grid grid-cols-3 gap-2 pt-4">
          {[
            ['发射数', shots],
            ['总分', total],
            ['平均分', shots ? mean.toFixed(1) : '—'],
          ].map(([name, value]) => (
            <div key={name}>
              <dt className="minor">{name}</dt>
              <dd className="mt-1 text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="subtle mt-6 leading-relaxed">
          保持发射位置不变，再试一次。结果和你想的一样吗？
        </p>
      </section>
    </div>
  )
}
