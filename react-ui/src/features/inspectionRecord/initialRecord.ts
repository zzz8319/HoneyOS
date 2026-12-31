import { DraftStore } from './InspectionDraftStore'
import type { StageRecord } from './types'

/** A real inspection starts with nothing recorded. */
export function createEmptyStages(): StageRecord[] {
  return [{
    id: 'stage-1',
    label: '1段目',
    frameCount: 8,
    frames: Array<null>(8).fill(null),
    hasQueenExcluderAbove: false,
    isExpanded: true,
  }]
}

// the "-v2" key skips drafts written while the screen was pre-filled with sample frames
export const draftKey = (colonyId: string) => `v2-${colonyId}`

/** Only a draft from today with at least one recorded frame is worth restoring. */
export function loadTodaysDraft(colonyId: string, now = new Date()) {
  const draft = DraftStore.load(draftKey(colonyId))
  if (!draft || new Date(draft.savedAt).toDateString() !== now.toDateString()) return null
  return draft.stages.some(s => s.frames.some(Boolean)) ? draft : null
}
