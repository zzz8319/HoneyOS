import { CircleCheck, CircleHelp, type LucideIcon, OctagonAlert, TriangleAlert } from 'lucide-react'
import styles from './StatusBadge.module.css'

export type Status = 'good' | 'warn' | 'danger' | 'unknown'

const STATUS_CONFIG: Record<Status, { label: string; Icon: LucideIcon }> = {
  good:    { label: '良好',   Icon: CircleCheck },
  warn:    { label: '注意',   Icon: TriangleAlert },
  danger:  { label: '危険',   Icon: OctagonAlert },
  unknown: { label: '不明',   Icon: CircleHelp },
}

interface StatusBadgeProps {
  status: Status
  /** ラベルテキストを上書きする場合 */
  label?: string
  showEmoji?: boolean
}

export function StatusBadge({ status, label, showEmoji = false }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status]
  return (
    <span className={`${styles.badge} ${styles[status]}`} role="status">
      {showEmoji && <><config.Icon size={14} aria-hidden /> </>}
      {label ?? config.label}
    </span>
  )
}
