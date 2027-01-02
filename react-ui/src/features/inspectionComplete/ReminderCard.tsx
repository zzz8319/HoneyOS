import { useEffect, useRef, useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import { buildIcs, saveReminder } from '../../lib/reminder'
import styles from './ReminderCard.module.css'

interface Props {
  colonyId: string
  colonyLabel: string
  initialDate: string // YYYY-MM-DD
}

type Status = 'saving' | 'saved' | 'off' | 'error'

export function ReminderCard({ colonyId, colonyLabel, initialDate }: Props) {
  const [date, setDate] = useState(initialDate)
  const [status, setStatus] = useState<Status>('saving')
  const taskId = useRef<string | null>(null)
  const started = useRef(false)
  // one write at a time, so quick taps cannot leave a duplicate task
  const queue = useRef(Promise.resolve())

  const sync = (on: boolean, due: string) => {
    setStatus('saving')
    queue.current = queue.current.then(async () => {
      try {
        if (on) {
          taskId.current = await saveReminder(colonyId, colonyLabel, due)
        } else if (taskId.current) {
          await window.HoneyDB?.deleteTask?.(taskId.current)
          taskId.current = null
        }
        setStatus(on ? 'saved' : 'off')
      } catch {
        setStatus('error')
      }
    })
  }

  useEffect(() => {
    if (started.current) return
    started.current = true
    queue.current = queue.current.then(async () => {
      try {
        taskId.current = await saveReminder(colonyId, colonyLabel, initialDate)
        setStatus('saved')
      } catch {
        setStatus('error')
      }
    })
  }, [colonyId, colonyLabel, initialDate])

  const downloadCalendar = () => {
    const url = URL.createObjectURL(new Blob([buildIcs(colonyLabel, date)], { type: 'text/calendar' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `honeyos-${date}.ics`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <section className={styles.card} aria-label="次回内検のリマインド">
      <label className={styles.row}>
        <span className={styles.title}>次回内検</span>
        <input
          className={styles.date}
          type="date"
          value={date}
          onChange={e => {
            if (!e.target.value) return
            setDate(e.target.value)
            if (status !== 'off') sync(true, e.target.value)
          }}
        />
      </label>
      <label className={styles.row}>
        <span>作業リストに登録する</span>
        <input
          className={styles.check}
          type="checkbox"
          checked={status !== 'off'}
          disabled={status === 'saving'}
          onChange={e => sync(e.target.checked, date)}
        />
      </label>
      <p className={styles.note} role="status">
        {status === 'saving' && '登録しています…'}
        {status === 'saved' && '作業リストに登録しました。'}
        {status === 'off' && '作業リストには登録していません。'}
        {status === 'error' && '登録できませんでした。チェックを入れ直してください。'}
      </p>
      <button type="button" className={styles.calBtn} onClick={downloadCalendar}>
        <CalendarPlus size={18} aria-hidden />
        カレンダーに追加して通知を受け取る
      </button>
    </section>
  )
}
