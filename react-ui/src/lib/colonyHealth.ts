/** One rule for a colony's condition, used by every screen. */
export const GOOD_LINE = 60
export const DANGER_LINE = 40
/** Days between inspections; a colony is overdue after this. */
export const INSPECTION_INTERVAL_DAYS = 7

export type Health = 'good' | 'warn' | 'danger'
export const HEALTH_LABEL: Record<Health, string> = { good: '良好', warn: '注意', danger: '危険' }

export function strengthScore(bee: number, brood: number): number {
  return Math.round(bee * 0.6 + brood * 0.4)
}

export function healthOf(score: number): Health {
  if (score >= GOOD_LINE) return 'good'
  return score >= DANGER_LINE ? 'warn' : 'danger'
}

interface Frame { bee?: number; brood?: number; honey?: number }

/**
 * null = nothing was measured (no inspection, no usable frame, or only all-zero frames):
 * the colony is "unrated", not "danger".
 */
export function scoreOfFrames(frames: ReadonlyArray<Frame | null> | undefined): number | null {
  const valid = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0
  const usable = (frames ?? []).filter((f): f is Frame => !!f && valid(f.bee) && valid(f.brood))
  if (!usable.length) return null
  const filled = usable.filter(f => (f.bee ?? 0) + (f.brood ?? 0) + (f.honey ?? 0) > 0)
  if (!filled.length) return null
  const avg = (key: 'bee' | 'brood') => Math.round(filled.reduce((s, f) => s + (f[key] ?? 0), 0) / filled.length)
  return strengthScore(avg('bee'), avg('brood'))
}
