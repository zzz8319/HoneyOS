import { healthOf, scoreOfFrames, strengthScore } from '../../lib/colonyHealth'
/**
 * HoneyDB からの生データを ColonyListData 形式へ変換するユーティリティ
 */
import type { ColonyListData, ColonyListItem, ColonyStatus, Composition, CompositionDelta } from './mockData'
import { safeApiaryName } from '../../lib/farmName'

interface RawColony {
  id: string
  name: string
  farmId: string | null
  [key: string]: unknown
}

interface RawFarm {
  id: string
  name: string
  [key: string]: unknown
}

interface RawFrame {
  bee: number
  brood: number
  honey: number
}

interface RawInspRecord {
  id: string
  colony: string
  date: string
  frames?: RawFrame[]
  [key: string]: unknown
}

const EMPTY_COMPOSITION: Composition = { bee: 0, brood: 0, honey: 0, empty: 100 }

/**
 * フレーム配列から構成比を計算する。
 * 有効な数値データ（typeof===number・有限・非負・合計>0）を持つフレームが
 * 1件もない場合は null を返す（"未測定" / null / 文字列 を "実測ゼロ" と区別する）。
 */
export function calcComposition(frames: RawFrame[]): Composition | null {
  const filled = frames.filter(f => {
    if (f == null || typeof f !== 'object') return false
    const { bee, brood, honey } = f
    // null・undefined・文字列・NaN・Infinity・負数を除外
    if (typeof bee !== 'number' || typeof brood !== 'number' || typeof honey !== 'number') return false
    if (!Number.isFinite(bee) || !Number.isFinite(brood) || !Number.isFinite(honey)) return false
    if (bee < 0 || brood < 0 || honey < 0) return false
    return (bee + brood + honey) > 0
  })
  if (!filled.length) return null
  const sum = filled.reduce((acc, f) => ({
    bee: acc.bee + f.bee,
    brood: acc.brood + f.brood,
    honey: acc.honey + f.honey,
  }), { bee: 0, brood: 0, honey: 0 })
  const n = filled.length
  const bee = Math.round(sum.bee / n)
  const brood = Math.round(sum.brood / n)
  const honey = Math.round(sum.honey / n)
  return { bee, brood, honey, empty: Math.max(0, 100 - brood - honey) }
}

/**
 * 構成比からステータスを判定する。
 * comp=null は内検なし・フレームなし・有効値なし のいずれかを示し、
 * すべて 'unknown' を返す（"未取得"と"実測危険"を区別する）。
 */
function statusOfFrames(frames: RawFrame[]): ColonyStatus {
  const score = scoreOfFrames(frames)
  return score === null ? 'unknown' : healthOf(score)
}

export function colonyStatus(comp: Composition | null): ColonyStatus {
  if (comp === null) return 'unknown'
  return healthOf(strengthScore(comp.bee, comp.brood))
}

export function buildColonyListData(
  farms: unknown[],
  colonies: unknown[],
  inspRecords: unknown[],
): ColonyListData {
  const farmList = farms as RawFarm[]
  const colonyList = colonies as RawColony[]
  const recordList = inspRecords as RawInspRecord[]

  const farmMap = new Map<string, string>(farmList.map(f => [String(f.id), safeApiaryName(f.name)]))

  // 蜂群ごとに最新2件の内検記録を取得（compositionDelta 計算用）
  const byColony = new Map<string, RawInspRecord[]>()
  for (const r of recordList) {
    const key = r.colony
    if (!byColony.has(key)) byColony.set(key, [])
    byColony.get(key)!.push(r)
  }
  // date 降順ソート済みと仮定（loadInspRecords は created_at 降順）
  for (const recs of byColony.values()) {
    recs.sort((a, b) => b.date.localeCompare(a.date))
  }

  // 養蜂場ごとにグループ化
  const apiaryMap = new Map<string, ColonyListItem[]>()
  for (const colony of colonyList) {
    const farmId = colony.farmId ? String(colony.farmId) : 'unknown'
    const farmName = farmMap.get(farmId) ?? '養蜂場なし'

    const recs = byColony.get(colony.id) ?? []
    const latest = recs[0]
    const prev = recs[1]

    const latestFrames: RawFrame[] = latest?.frames ?? []
    const prevFrames: RawFrame[] = prev?.frames ?? []
    // null = "内検なし" または "有効フレームなし" のいずれか
    const rawComp = calcComposition(latestFrames)
    const prevRawComp = calcComposition(prevFrames)
    const composition: Composition = rawComp ?? EMPTY_COMPOSITION
    const prevComp: Composition = prevRawComp ?? EMPTY_COMPOSITION
    const compositionDelta: CompositionDelta = {
      bee:   composition.bee   - prevComp.bee,
      brood: composition.brood - prevComp.brood,
      honey: composition.honey - prevComp.honey,
      empty: composition.empty - prevComp.empty,
    }

    const item: ColonyListItem = {
      id: colony.id,
      name: colony.name,
      apiaryId: farmId,
      apiaryName: farmName,
      status: statusOfFrames(latestFrames),
      lastInspectedAt: latest?.date ?? '',
      composition,
      compositionDelta,
    }

    if (!apiaryMap.has(farmId)) apiaryMap.set(farmId, [])
    apiaryMap.get(farmId)!.push(item)
  }

  const apiaries = farmList
    .filter(f => apiaryMap.has(String(f.id)))
    .map(f => ({
      id: String(f.id),
      name: safeApiaryName(f.name),
      colonies: apiaryMap.get(String(f.id)) ?? [],
    }))

  // 農場なしの蜂群
  const unknownColonies = apiaryMap.get('unknown')
  if (unknownColonies?.length) {
    apiaries.push({ id: 'unknown', name: '養蜂場なし', colonies: unknownColonies })
  }

  return {
    apiaries,
    fetchedAt: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
  }
}
