import type { Composition, CompositionDelta } from './mockData'

export const COMP_SEGMENTS: {
  key: keyof Composition & keyof CompositionDelta
  label: string
  color: string
}[] = [
  { key: 'brood', label: '蜂児', color: '#EAB308' },
  { key: 'honey', label: '貯蜜', color: '#E39A16' },
  { key: 'empty', label: '花粉・空き', color: '#D1D5DB' },
]
