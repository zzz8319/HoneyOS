/** Next-inspection reminder: a task in the work list, plus a calendar file for a phone notification. */

const pad = (n: number) => String(n).padStart(2, '0')

/** "2027-01-02" + days, in local calendar terms. */
export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const date = new Date(y, m - 1, d + days)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const reminderTitle = (colonyLabel: string) => `${colonyLabel} の内検`

interface OpenTask { id: string; title: string; isCompleted?: boolean; colonyIds?: string[] }

/** Registers the reminder, replacing an older open one for the same colony. Returns the task id. */
export async function saveReminder(colonyId: string, colonyLabel: string, dueDate: string): Promise<string> {
  const db = window.HoneyDB
  if (!db?.saveTask) throw new Error('作業を保存できません')
  const title = reminderTitle(colonyLabel)
  const tasks = (await db.loadTasks?.() ?? []) as OpenTask[]
  const id = await db.saveTask({ title, dueDate, colonyIds: [colonyId], reminderEnabled: true })
  for (const t of tasks) {
    if (!t.isCompleted && t.title === title && t.colonyIds?.includes(colonyId)) await db.deleteTask?.(t.id)
  }
  return String(id)
}

/** All-day event with an alarm at 9:00 on the day. */
export function buildIcs(colonyLabel: string, isoDate: string, now = new Date()): string {
  const day = (iso: string) => iso.replaceAll('-', '')
  const stamp = now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const summary = reminderTitle(colonyLabel).replace(/[\\;,]/g, '\\$&')
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HoneyOS//JA',
    'BEGIN:VEVENT', `UID:${day(isoDate)}-${stamp}@honeyos`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${day(isoDate)}`, `DTEND;VALUE=DATE:${day(addDays(isoDate, 1))}`,
    `SUMMARY:${summary}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${summary}`, 'TRIGGER:PT9H', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
}
