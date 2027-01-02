import { describe, expect, it } from 'vitest'
import { healthOf, scoreOfFrames } from '../colonyHealth'

describe('colony health', () => {
  it('uses 60 and 40 as the lines', () => {
    expect([60, 59, 40, 39].map(healthOf)).toEqual(['good', 'warn', 'warn', 'danger'])
  })
  it('is unrated without a measured frame', () => {
    expect(scoreOfFrames([null])).toBeNull()
    expect(scoreOfFrames([{ bee: 0, brood: 0, honey: 0 }])).toBeNull()
    expect(scoreOfFrames([{ bee: 80, brood: 30, honey: 0 }])).toBe(60)
  })
})
