export type QueenStatus = 'laying' | 'unconfirmed' | 'concern'

export interface FrameRecord {
  bee: number    // 蜂の量: share of the comb covered by bees, 0–100, independent of the rest
  brood: number  // 蜂児 = larva + pupa
  honey: number
  larva?: number // 卵・幼虫 (absent in old records: the whole brood counts as larva)
  pupa?: number  // 蛹
  pollen?: number
  // 空き = 100 - brood - honey - pollen (auto-computed)
}

export interface StageRecord {
  id: string
  label: string              // "1段目"
  frameCount: number         // 1–8
  frames: (FrameRecord | null)[]
  hasQueenExcluderAbove: boolean
  isExpanded: boolean
}

export interface InspectionSession {
  colonyId: string
  colonyLabel: string   // "A-05"
  apiaryName: string
  statusLabel: string
  inspDate: string
  weather: string
}

export type RecordViewState =
  | 'normal'
  | 'multi-stage'
  | 'unsaved'
  | 'saved'
  | 'draft-restore'
  | 'save-error'
  | 'offline'
