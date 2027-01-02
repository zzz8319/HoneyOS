import { useState } from 'react'
import { ChevronRight, CircleCheck } from 'lucide-react'
import type { TodayItem } from './todayData'
import styles from './TodayList.module.css'

const LIMIT = 5

interface Props {
  items: TodayItem[]
  onColony?: (colonyId: string) => void
  onTask?: () => void
}

export function TodayList({ items, onColony, onTask }: Props) {
  const [showAll, setShowAll] = useState(false)
  return (
    <div className={styles.card}>
      <h2 className={styles.title}>
        今日見るべき蜂群
        {items.length > 0 && <span className={styles.count}>{items.length}件</span>}
      </h2>
      {items.length === 0 && (
        <p className={styles.none}><CircleCheck size={22} aria-hidden />今日対応が必要な蜂群はありません</p>
      )}
      <ul className={styles.list}>
        {items.slice(0, showAll ? items.length : LIMIT).map(item => (
          <li key={item.id}>
            <button
              type="button"
              className={styles.row}
              onClick={() => (item.colonyId ? onColony?.(item.colonyId) : onTask?.())}
            >
              <span className={styles.main}>
                <span className={styles.name}>{item.name}</span>
                <span className={styles.reasons}>
                  {item.reasons.map(r => <span key={r.text} className={styles[r.tone]}>{r.text}</span>)}
                </span>
              </span>
              <ChevronRight size={20} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {items.length > LIMIT && (
        <button type="button" className={styles.more} onClick={() => setShowAll(v => !v)}>
          {showAll ? '閉じる' : `あと${items.length - LIMIT}件を表示`}
        </button>
      )}
    </div>
  )
}
