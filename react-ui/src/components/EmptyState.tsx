import { Inbox, type LucideIcon } from 'lucide-react'
import { PrimaryButton } from './PrimaryButton'
import styles from './EmptyState.module.css'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({ icon: Icon = Inbox, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className={styles.container} role="status" aria-live="polite">
      <span className={styles.emoji} aria-hidden><Icon size={40} aria-hidden /></span>
      <h2 className={styles.title}>{title}</h2>
      {description && <p className={styles.description}>{description}</p>}
      {actionLabel && onAction && (
        <PrimaryButton onClick={onAction} size="md">
          {actionLabel}
        </PrimaryButton>
      )}
    </div>
  )
}
