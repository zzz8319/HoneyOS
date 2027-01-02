import type { WorkHistoryRecord } from './types'
import styles from '../../components/LegalSheet.module.css'

/** Read-only view of one saved work record. */
export function WorkRecordSheet({ record, onClose }: { record: WorkHistoryRecord; onClose: () => void }) {
  const d = record.details ?? {}
  const rows: Array<[string, string | number | undefined]> = [
    ['作業日', [record.performedDate, record.performedTime].filter(Boolean).join(' ')],
    ['養蜂場', record.apiaryName],
    ['蜂群', record.colonyLabels.join('、')],
    ['採蜜量', d.harvestAmount != null ? `${d.harvestAmount} kg` : undefined],
    ['採蜜方法', d.harvestUnit],
    ['餌の種類', d.feedType],
    ['給餌量', d.feedAmount],
    ['薬剤', d.treatmentName],
    ['次回の投薬日', d.nextTreatmentDate],
    ['メモ', record.memo],
  ]
  return (
    <div className={styles.overlay}>
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-label="作業の詳細">
        <div className={styles.head}>
          <h2 className={styles.title}>{record.title}</h2>
          <button type="button" className={styles.close} onClick={onClose}>閉じる</button>
        </div>
        <dl className={styles.body}>
          {rows.filter(([, v]) => v != null && v !== '').map(([label, value]) => (
            <div key={label}>
              <dt className={styles.heading}>{label}</dt>
              <dd className={styles.text}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
