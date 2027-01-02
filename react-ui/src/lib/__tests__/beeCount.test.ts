import { describe, expect, it } from 'vitest'
import { estimateBees } from '../beeCount'

describe('estimateBees', () => {
  it('counts 2,000 bees for a fully covered frame and skips unrecorded ones', () => {
    expect(estimateBees([{ bee: 100 }, { bee: 50 }, null])).toBe(3000)
  })
})
