import type { ColonySummary, ColonySummaryItem } from './mockData'
import styles from './ColonySummaryCard.module.css'

const WARN_LINE = 60
const Y_LABELS  = [100, 60, 0]

// カタログに合わせた縦棒グラフ（CSS ベース）
function BarChart({ colonies }: { colonies: ColonySummaryItem[] }) {
  return (
    <div className={styles.chartWrap} role="img" aria-label="蜂群スコア棒グラフ">
      {/* Y軸 */}
      <div className={styles.yAxis} aria-hidden>
        {Y_LABELS.map(v => (
          <span
            key={v}
            className={styles.yLabel}
            style={{ bottom: `${v}%` }}
          >
            {v}
          </span>
        ))}
      </div>

      {/* プロットエリア */}
      <div className={styles.plotArea}>
        {/* 棒グループ */}
        {colonies.map(c => {
          const rated = c.status !== 'unrated'
          const barCls =
            !rated ? styles.barUnrated
            : c.status === 'good'   ? styles.barGood
            : c.status === 'warn' ? styles.barWarn
            : styles.barDanger
          const delta = rated ? c.delta : null
          const deltaUp = (delta ?? 0) >= 0
          return (
            <div
              key={c.id}
              className={styles.barGroup}
              aria-label={rated ? `${c.name} スコア${c.score}${delta === null ? '' : ` 前回比${deltaUp ? '+' : ''}${delta}`}` : `${c.name} 未評価`}
            >
              {/* bar and warning line share this track, so the line matches the score */}
              <div className={styles.track}>
                <div className={styles.warnDash} style={{ bottom: `${WARN_LINE}%` }} aria-hidden />
                <div
                  className={`${styles.bar} ${barCls}`}
                  style={{ height: `${rated ? c.score : 0}%` }}
                />
                <span className={styles.scoreLabel} style={{ bottom: `${rated ? c.score : 0}%` }}>{rated ? c.score : '—'}</span>
              </div>
              {/* X軸ラベル: 群名 */}
              <span className={styles.xName}>{c.name}</span>
              {/* 前回比 */}
              <span className={deltaUp ? styles.deltaUp : styles.deltaDown}>
                {delta === null ? '\u00a0' : `${deltaUp ? '↑' : '↓'}${Math.abs(delta)}`}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

interface ColonySummaryCardProps {
  data: ColonySummary
  onMethodClick?: () => void
}

export function ColonySummaryCard({ data, onMethodClick }: ColonySummaryCardProps) {
  const { average, good, warn, danger, unrated = 0, colonies } = data
  return (
    <div className={styles.card}>
      {/* ヘッダー */}
      <div className={styles.header}>
        <span className={styles.title}>蜂群の強さ</span>
        <span className={styles.beta}>簡易指標 β</span>
        <button className={styles.methodLink} onClick={onMethodClick} tabIndex={0}>
          算出方法 ›
        </button>
      </div>

      {/* 平均スコア + 集計 */}
      <div className={styles.summaryRow}>
        <div className={styles.avgBlock}>
          <span className={styles.avgLabel}>平均</span>
          <span className={styles.avgVal}>{colonies.length > 0 && unrated === colonies.length ? '—' : average}</span>
        </div>
        <div className={styles.countRow}>
          <span className={styles.countItem}>
            <span className={styles.dot} data-s="good" aria-hidden />
            良好 {good}
          </span>
          <span className={styles.countItem}>
            <span className={styles.dot} data-s="warn" aria-hidden />
            注意 {warn}
          </span>
          <span className={styles.countItem}>
            <span className={styles.dot} data-s="danger" aria-hidden />
            危険 {danger}
          </span>
          {unrated > 0 && (
            <span className={styles.countItem}>
              <span className={styles.dot} data-s="unrated" aria-hidden />
              未評価 {unrated}
            </span>
          )}
        </div>
      </div>

      <BarChart colonies={colonies} />

      <p className={styles.note}>
        注意ライン {WARN_LINE}（破線）／ スコアは合成指標・β版
      </p>
    </div>
  )
}
