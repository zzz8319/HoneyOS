import { afterEach, describe, expect, it, vi } from 'vitest'
import { addDays, buildIcs, saveReminder } from '../reminder'

describe('reminder', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-25', 14)).toBe('2027-01-08')
  })
  it('builds an all-day event with an alarm', () => {
    const ics = buildIcs('A-02', '2027-01-16')
    expect(ics).toContain('DTSTART;VALUE=DATE:20270116')
    expect(ics).toContain('DTEND;VALUE=DATE:20270117')
    expect(ics).toContain('SUMMARY:A-02 の内検')
    expect(ics).toContain('BEGIN:VALARM')
  })
  it('replaces only the open reminder of the same colony', async () => {
    const deleted: string[] = []
    vi.stubGlobal('window', { HoneyDB: {
      loadTasks: async () => [
        { id: 'old', title: 'A-02 の内検', colonyIds: ['c'], isCompleted: false },
        { id: 'done', title: 'A-02 の内検', colonyIds: ['c'], isCompleted: true },
        { id: 'other', title: '給餌', colonyIds: ['c'], isCompleted: false },
      ],
      saveTask: async () => 'new',
      deleteTask: async (id: string) => { deleted.push(id) },
    } })
    expect(await saveReminder('c', 'A-02', '2027-01-16')).toBe('new')
    expect(deleted).toEqual(['old'])
  })
})
