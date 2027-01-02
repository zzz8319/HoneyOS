import { HEALTH_LABEL, INSPECTION_INTERVAL_DAYS, healthOf, scoreOfFrames } from '../../lib/colonyHealth'

interface RawColony { id: string; name: string }
interface RawInsp { colony: string; date: string; frames?: Parameters<typeof scoreOfFrames>[0] }
interface RawTask { id: string; title: string; dueDate?: string | null; isCompleted?: boolean; colonyIds?: string[] }

export interface TodayReason { tone: 'danger' | 'warn' | 'info'; text: string }
export interface TodayItem {
  id: string
  /** null for a task that is not tied to a colony */
  colonyId: string | null
  name: string
  reasons: TodayReason[]
  priority: number
}

const dayNumber = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) / 86400000

/** What needs a look today, most urgent first. `today` is a local "YYYY-MM-DD". */
export function buildTodayList(colonies: unknown[], inspRecords: unknown[], tasks: unknown[], today: string): TodayItem[] {
  const due = (tasks as RawTask[]).filter(t => !t.isCompleted && t.dueDate && t.dueDate.slice(0, 10) <= today)
  const covered = new Set<string>()

  const items = (colonies as RawColony[]).flatMap((c): TodayItem[] => {
    const id = String(c.id)
    const latest = (inspRecords as RawInsp[])
      .filter(r => String(r.colony) === id)
      .sort((a, b) => b.date.localeCompare(a.date))[0]
    const reasons: TodayReason[] = []
    let priority = 0

    const score = scoreOfFrames(latest?.frames)
    const health = score === null ? null : healthOf(score)
    if (health === 'danger' || health === 'warn') {
      reasons.push({ tone: health, text: `${HEALTH_LABEL[health]} 強さ${score}` })
      priority += health === 'danger' ? 4000 : 1000
    }

    for (const t of due.filter(t => t.colonyIds?.map(String).includes(id))) {
      covered.add(t.id)
      const late = t.dueDate!.slice(0, 10) < today
      reasons.push({ tone: late ? 'danger' : 'info', text: `${late ? '期限切れ' : '今日'}: ${t.title}` })
      priority += 2000
    }

    const days = latest ? dayNumber(today) - dayNumber(latest.date) : null
    if (days === null) {
      reasons.push({ tone: 'info', text: 'まだ内検していません' })
      priority += 100
    } else if (days > INSPECTION_INTERVAL_DAYS) {
      reasons.push({ tone: 'warn', text: `${days}日間 内検していません` })
      priority += 500 + Math.min(days, 400)
    }

    return reasons.length ? [{ id, colonyId: id, name: c.name, reasons, priority }] : []
  })

  for (const t of due) {
    if (covered.has(t.id)) continue
    const late = t.dueDate!.slice(0, 10) < today
    items.push({
      id: `task-${t.id}`, colonyId: null, name: t.title,
      reasons: [{ tone: late ? 'danger' : 'info', text: late ? '期限切れの作業' : '今日の作業' }],
      priority: 2000,
    })
  }

  return items.sort((a, b) => b.priority - a.priority || a.name.localeCompare(b.name, 'ja'))
}
