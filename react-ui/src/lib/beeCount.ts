/** Bees on one frame (both sides) when 蜂の量 is 100%. */
export const BEES_PER_FRAME = 4000

export function estimateBees(frames: ReadonlyArray<{ bee: number } | null>): number {
  return frames.reduce((sum, f) => sum + (f ? Math.round((f.bee / 100) * BEES_PER_FRAME) : 0), 0)
}
