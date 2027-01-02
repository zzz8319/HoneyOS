import { ArrowLeft, Construction } from 'lucide-react'
import styles from './ComingSoon.module.css'

/** Shown instead of screens that only have sample data, so nobody mistakes it for their own. */
export function ComingSoon({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <button type="button" className={styles.back} onClick={onBack} aria-label="戻る">
          <ArrowLeft size={22} aria-hidden />
        </button>
        <h1 className={styles.title}>{title}</h1>
      </header>
      <main className={styles.body}>
        <Construction size={40} aria-hidden />
        <p className={styles.lead}>この機能は準備中です</p>
        <p className={styles.sub}>使えるようになるまで、しばらくお待ちください。</p>
        <button type="button" className={styles.button} onClick={onBack}>戻る</button>
      </main>
    </div>
  )
}
