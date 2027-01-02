import { describe, expect, it } from 'vitest'
import { buildTodayList } from '../todayData'

const colonies = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }]
const insp = (colony: string, date: string, bee: number) => ({ colony, date, frames: [{ bee, brood: bee, honey: 0 }] })

describe('buildTodayList', () => {
  it('lists weak, overdue and due colonies, most urgent first, and skips healthy ones', () => {
    const list = buildTodayList(
      colonies,
      [insp('a', '2027-01-01', 80), insp('b', '2026-12-20', 80), insp('c', '2027-01-01', 20)],
      [{ id: 't', title: '給餌', dueDate: '2027-01-02' }, { id: 'done', title: 'x', dueDate: '2027-01-01', isCompleted: true }],
      '2027-01-02',
    )
    expect(list.map(i => i.name)).toEqual(['C', '給餌', 'B'])
    expect(list[2].reasons[0].text).toBe('13日間 内検していません')
  })

  it('attaches a due task to its colony', () => {
    const list = buildTodayList([colonies[0]], [insp('a', '2027-01-01', 80)],
      [{ id: 't', title: 'Aの内検', dueDate: '2027-01-01', colonyIds: ['a'] }], '2027-01-02')
    expect(list).toHaveLength(1)
    expect(list[0].reasons[0].text).toBe('期限切れ: Aの内検')
  })
})
