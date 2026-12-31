import { describe, expect, it } from 'vitest'
import { combOf, withPart } from './comb'

const zero = { bee: 80, brood: 0, honey: 0 }

describe('comb contents', () => {
  it('reads an old record: all brood is larva', () => {
    expect(combOf({ bee: 30, brood: 20, honey: 10 })).toEqual({ larva: 20, pupa: 0, honey: 10, pollen: 0, empty: 70 })
  })
  it('keeps brood = larva + pupa, independent of bees', () => {
    const f = withPart(withPart(zero, 'larva', 30), 'pupa', 25)
    expect(f).toMatchObject({ bee: 80, brood: 55, larva: 30, pupa: 25 })
    expect(combOf(f).empty).toBe(45)
  })
  it('never exceeds 100%', () => {
    const f = withPart(withPart(zero, 'honey', 90), 'pollen', 50)
    expect(f.pollen).toBe(10)
    expect(combOf(f).empty).toBe(0)
  })
})
