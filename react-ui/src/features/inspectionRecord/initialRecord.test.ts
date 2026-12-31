import { afterEach, describe, expect, it, vi } from 'vitest'
import { createEmptyStages, loadTodaysDraft } from './initialRecord'

const stored = (savedAt: string, filled: boolean) => {
  const stages = createEmptyStages()
  if (filled) stages[0].frames[0] = { bee: 10, brood: 0, honey: 0 }
  return JSON.stringify({ stages, queenStatus: null, observations: [], savedAt })
}
const stub = (value: string) => vi.stubGlobal('localStorage', { getItem: () => value })

describe('inspection record start', () => {
  afterEach(() => vi.unstubAllGlobals())
  const now = new Date('2026-05-01T12:00:00')

  it('starts with every frame unrecorded', () => {
    expect(createEmptyStages()[0].frames.every(f => f === null)).toBe(true)
  })
  it('restores only a draft from today that has input', () => {
    stub(stored('2026-05-01T09:00:00', true))
    expect(loadTodaysDraft('a', now)).not.toBeNull()
    stub(stored('2026-04-30T09:00:00', true))
    expect(loadTodaysDraft('a', now)).toBeNull()
    stub(stored('2026-05-01T09:00:00', false))
    expect(loadTodaysDraft('a', now)).toBeNull()
  })
})
