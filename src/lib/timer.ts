export function readDuration(minutes: string, seconds: string) {
  const m = Number(minutes)
  const s = Number(seconds)
  if (!Number.isInteger(m) || m < 0 || m > 99 || !Number.isInteger(s) || s < 0 || s > 59) return 0
  return m * 60 + s
}
export function formatTime(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0')).join(':')
}
