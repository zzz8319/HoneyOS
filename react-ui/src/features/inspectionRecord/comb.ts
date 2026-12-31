import type { FrameRecord } from './types'

/** What is in the comb. These four and 空き add up to 100%. */
export const COMB_PARTS = [
  { key: 'larva',  label: '卵・幼虫', color: '#E07B6A' },
  { key: 'pupa',   label: '蛹',       color: '#A8503F' },
  { key: 'honey',  label: '貯蜜',     color: '#D97706' },
  { key: 'pollen', label: '花粉',     color: '#EAB308' },
] as const

export type CombKey = (typeof COMB_PARTS)[number]['key']

export function combOf(frame: FrameRecord | null): Record<CombKey, number> & { empty: number } {
  const larva = frame?.larva ?? frame?.brood ?? 0
  const pupa = frame?.pupa ?? 0
  const honey = frame?.honey ?? 0
  const pollen = frame?.pollen ?? 0
  return { larva, pupa, honey, pollen, empty: Math.max(0, 100 - larva - pupa - honey - pollen) }
}

export function withPart(frame: FrameRecord, key: CombKey, value: number): FrameRecord {
  const comb = combOf(frame)
  const others = 100 - comb.empty - comb[key]
  const next = { ...comb, [key]: Math.min(value, 100 - others) }
  return {
    bee: frame.bee,
    brood: next.larva + next.pupa,
    honey: next.honey,
    larva: next.larva,
    pupa: next.pupa,
    pollen: next.pollen,
  }
}
