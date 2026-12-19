import { shuffle } from './random.ts'

export const width = 600
export const binWidth = 60
export const floor = 410
export const ballRadius = 10
export const pinRadius = 5
export type Point = { x: number; y: number }
export type Drop = { path: Point[]; slot: number }

export const pins = Array.from({ length: 8 }, (_, row) =>
  Array.from({ length: row % 2 ? 9 : 10 }, (_pin, i) => ({
    x: (i + 1) * binWidth - (row % 2 ? 0 : binWidth / 2),
    y: 78 + row * 39,
  })),
).flat()
export const dividers = Array.from({ length: 9 }, (_, i) => (i + 1) * binWidth)
export function scoreLayout() {
  return [10, ...shuffle([10, 10, 10, 20, 20, 20, 30, 50]), 10]
}
export function launchX(percent: number) {
  return 22 + (percent / 100) * (width - 44)
}

// 先以固定步长计算轨迹，单发与连发共用同一碰撞模型，显示帧率不影响得分
export function simulate(percent: number, velocity: number): Drop {
  const dt = 1 / 180
  let x = launchX(percent)
  let y = 25
  let vx = velocity
  let vy = 20
  const path: Point[] = [{ x, y }]

  function collide(cx: number, cy: number, r: number) {
    const dx = x - cx
    const dy = y - cy
    const min = ballRadius + r
    const length = Math.hypot(dx, dy)
    if (length >= min || length === 0) return
    const nx = dx / length
    const ny = dy / length
    x = cx + min * nx
    y = cy + min * ny
    const incoming = vx * nx + vy * ny
    if (incoming < 0) {
      vx -= 1.55 * incoming * nx
      vy -= 1.55 * incoming * ny
      // 正中钉顶时加入极小的水平扰动，避免理想对称造成永久静止
      if (Math.abs(vx) < 1 && Math.abs(nx) < 0.02) vx = velocity < 0 ? -1 : 1
    }
  }

  for (let step = 0; step < 1800 && y < floor; step++) {
    vy += 985 * dt
    x += vx * dt
    y += vy * dt
    for (const pin of pins) {
      if (Math.abs(pin.y - y) < ballRadius + pinRadius) collide(pin.x, pin.y, pinRadius)
    }
    if (y > 373 - ballRadius) {
      for (const wall of dividers) collide(wall, Math.max(378, y), 2)
    }
    if (x < ballRadius || x > width - ballRadius) {
      x = Math.max(ballRadius, Math.min(width - ballRadius, x))
      vx *= -0.65
    }
    if (step % 3 === 2) path.push({ x, y: Math.min(y, floor) })
  }
  const slot = Math.floor(x / binWidth)
  path.push({ x, y: floor })
  return { slot, path }
}

export function summarize(counts: number[], scores: number[]) {
  const total = counts.reduce((sum, count, i) => sum + count * scores[i], 0)
  const shots = counts.reduce((sum, count) => sum + count, 0)
  return { total, shots, mean: shots ? total / shots : 0 }
}
