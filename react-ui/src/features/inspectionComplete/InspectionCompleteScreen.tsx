import { ReminderCard } from './ReminderCard'
import { Calendar as CalendarGlyph, ChartColumn as ChartColumnGlyph, Check as CheckGlyph, ChevronRight as ChevronRightGlyph, CircleAlert as CircleAlertGlyph, Droplet as DropletGlyph, Hexagon as HexagonGlyph, Sparkles as SparklesGlyph, Sun as SunGlyph, TriangleAlert as TriangleAlertGlyph, Warehouse as WarehouseGlyph, WifiOff as WifiOffGlyph } from 'lucide-react'
import { useState } from 'react'
import { HiveBeeMark } from '../../components/icons/HiveBeeMark'
import { QueenMark } from '../../components/icons/QueenMark'
import type { CompleteViewState, ComparisonMetric, InspectionCompleteData } from './types'
import { getMockData } from './mockData'
import styles from './InspectionCompleteScreen.module.css'

export type { CompleteViewState }

// ── Inline SVG icons ─────────────────────────────────────────────────────────

function CheckSvg() {
  return (
    <CheckGlyph className={styles.checkSvg} aria-hidden />
  )
}

function WarnTriangle() {
  return (
    <TriangleAlertGlyph className={styles.warnTriangle} aria-hidden />
  )
}

function ChevronRight({ cls }: { cls?: string }) {
  return (
    <ChevronRightGlyph className={cls ?? styles.warnChevron} aria-hidden />
  )
}

function SunIcon() {
  return (
    <SunGlyph className={styles.sunIcon} aria-hidden />
  )
}

function HiveIcon() {
  return (
    <WarehouseGlyph className={styles.hiveIcon} aria-hidden />
  )
}

function CalendarIcon() {
  return (
    <CalendarGlyph className={styles.calIcon} aria-hidden />
  )
}

// AI chip/circuit icon — square chip with pins on sides
function AiChipIcon() {
  return (
    <SparklesGlyph className={styles.aiChipIcon} aria-hidden />
  )
}

function WifiOffIcon() {
  return (
    <WifiOffGlyph className={styles.stateIconSvg} aria-hidden />
  )
}

function AlertCircleIcon() {
  return (
    <CircleAlertGlyph className={styles.stateIconSvg} aria-hidden />
  )
}

// Metric row icons (18×18 visible area)
function MetricIcon({ type }: { type: 'bee' | 'brood' | 'honey' | 'strength' }) {
  if (type === 'bee') return <HiveBeeMark size={18} color="var(--color-text-secondary)" />
  if (type === 'strength') {
    return (
      <ChartColumnGlyph color="var(--color-text-secondary)" aria-hidden />
    )
  }
  if (type === 'brood') {
    return (
      <HexagonGlyph color="#DC2626" aria-hidden />
    )
  }
  // honey
  return (
    <DropletGlyph color="#D97706" aria-hidden />
  )
}

// ── Loading / Error / Offline screens ────────────────────────────────────────

function LoadingScreen() {
  return (
    <div className={styles.screen}>
      <div className={styles.stateCenter}>
        <div className={styles.spinner} aria-label="保存中" role="status" />
        <p className={styles.stateMsg}>保存中…</p>
      </div>
    </div>
  )
}

function ErrorScreen({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className={styles.screen}>
      <div className={styles.stateCenter}>
        <AlertCircleIcon />
        <p className={styles.stateTitle}>保存に失敗しました</p>
        <p className={styles.stateMsg}>ネットワークエラーが発生しました。<br />再度お試しください。</p>
        <button className={styles.retryBtn} onClick={onRetry}>再試行</button>
      </div>
    </div>
  )
}

function OfflineScreen({ onDashboard }: { onDashboard?: () => void }) {
  return (
    <div className={styles.screen}>
      <div className={styles.stateCenter}>
        <WifiOffIcon />
        <p className={styles.stateTitle}>オフライン保存しました</p>
        <p className={styles.stateMsg}>オンラインに復帰したときに<br />自動で同期されます。</p>
        <button className={styles.dashBtn} onClick={onDashboard}>ダッシュボードへ</button>
      </div>
    </div>
  )
}

function MissingRecordScreen({ onDashboard, onNextColony }: { onDashboard?: () => void; onNextColony?: () => void }) {
  return (
    <div className={styles.screen}>
      <div className={styles.stateCenter}>
        <AlertCircleIcon />
        <p className={styles.stateTitle}>記録が見つかりません</p>
        <p className={styles.stateMsg}>対象の内検記録を読み込めませんでした。</p>
        <button className={styles.retryBtn} onClick={onNextColony}>内検開始へ戻る</button>
        <button className={styles.dashBtn} onClick={onDashboard}>ダッシュボードへ</button>
      </div>
    </div>
  )
}

// ── ComparisonRows ────────────────────────────────────────────────────────────

const BAR_CLASS: Record<string, string> = {
  bee:   styles.barBee,
  brood: styles.barBrood,
  honey: styles.barHoney,
}

function CompRow({ metric }: { metric: ComparisonMetric }) {
  const { key, label, current, previous, unit } = metric
  const isFirst = previous === null
  const diff    = isFirst ? null : current - previous

  let diffLabel: string
  let diffCls: string
  if (diff === null) {
    diffLabel = ''
    diffCls   = ''
  } else if (diff > 0) {
    diffLabel = `↑ +${diff}`
    diffCls   = styles.compDiffUp
  } else if (diff < 0) {
    diffLabel = `↓ ${diff}`
    diffCls   = styles.compDiffDown
  } else {
    diffLabel = '±0'
    diffCls   = styles.compDiffSame
  }

  const barColor = key === 'strength'
    ? (current >= 60 ? 'var(--color-ok)' : 'var(--color-danger)')
    : undefined

  return (
    <div className={styles.compRow}>
      <div className={styles.compIconWrap}>
        <MetricIcon type={key} />
      </div>
      <span className={styles.compLabel}>{label}</span>
      <span className={styles.compValue}>{current}{unit}</span>
      <span className={`${styles.compDiffSlot} ${diffCls}`}>{diffLabel}</span>
      <div className={styles.compBarTrack}>
        <div
          className={key !== 'strength' ? `${styles.compBarFill} ${BAR_CLASS[key] ?? ''}` : styles.compBarFill}
          style={{ width: `${Math.min(100, current)}%`, ...(barColor ? { background: barColor } : {}) }}
        />
      </div>
    </div>
  )
}

// ── Toggle ────────────────────────────────────────────────────────────────────

function Toggle({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <label className={styles.toggle} htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span className={styles.toggleTrack} />
      <span className={styles.toggleThumb} />
    </label>
  )
}

// ── Queen label ───────────────────────────────────────────────────────────────

function queenLabel(status: InspectionCompleteData['queenStatus']) {
  if (status === 'laying')      return { text: '産卵中', green: true }
  if (status === 'unconfirmed') return { text: '未確認', green: false }
  return { text: '要注意', green: false }
}

// ── Main screen ───────────────────────────────────────────────────────────────

interface Props {
  viewState: CompleteViewState
  data?: InspectionCompleteData
  onNextColony?: () => void
  onAddNote?: () => void
  onDashboard?: () => void
  onEdit?: () => void
  onAiAnalyze?: () => void
}

export function InspectionCompleteScreen({
  viewState,
  data: dataProp,
  onNextColony,
  onAddNote,
  onDashboard,
  onEdit,
  onAiAnalyze,
}: Props) {
  const [reminderOn, setReminderOn] = useState(viewState !== 'reminder-off')

  if (viewState === 'loading')        return <LoadingScreen />
  if (viewState === 'error')          return <ErrorScreen onRetry={onNextColony} />
  if (viewState === 'offline')        return <OfflineScreen onDashboard={onDashboard} />
  if (viewState === 'missing-record') return <MissingRecordScreen onDashboard={onDashboard} onNextColony={onNextColony} />

  const data = dataProp ?? getMockData(viewState)
  if (!data) return <MissingRecordScreen onDashboard={onDashboard} onNextColony={onNextColony} />

  const showWarning = data.strengthScore < 60
  const isFirstInsp = data.previousInspDate === null
  const { stageSummary, comparison, aiDiagnosis, nextInspection } = data
  const queen       = queenLabel(data.queenStatus)
  const displayDate = nextInspection.userDate ?? nextInspection.suggestedDate

  return (
    <div className={styles.screen}>

      {/* Section 1: Compact header */}
      <header className={styles.header}>
        <div className={styles.checkCircle} aria-hidden="true">
          <CheckSvg />
        </div>
        <div className={styles.headerText}>
          <h1 className={styles.headerTitle}>内検を保存しました</h1>
          <p className={styles.headerMeta}>{data.colonyLabel}・{data.inspDate}</p>
        </div>
      </header>

      {/* Section 2: Warning banner (strength < 60 only) */}
      {showWarning && (
        <div className={styles.warningBanner} role="alert">
          <WarnTriangle />
          <p className={styles.warnText}>注意：簡易強さスコアが60未満</p>
          <ChevronRight />
        </div>
      )}

      {/* Section 3: 4-column summary */}
      <div className={styles.card}>
        <div className={styles.summaryGrid}>
          {/* Bees */}
          <div className={styles.summaryCell}>
            <div className={styles.summaryIconWrap}>
              <HiveBeeMark size={22} color="var(--color-text-secondary)" />
            </div>
            <span className={styles.summaryLabel}>推定総蜂数</span>
            <span className={styles.summaryValue}>
              {data.estimatedBeeCount.toLocaleString('ja-JP')}匹
            </span>
          </div>
          {/* Queen */}
          <div className={styles.summaryCell}>
            <div className={styles.summaryIconWrap}>
              <QueenMark size={22} color="var(--color-text-secondary)" />
            </div>
            <span className={styles.summaryLabel}>女王</span>
            <span className={`${styles.summaryValue} ${queen.green ? styles.summaryValueGreen : ''}`}>
              {queen.text}
            </span>
          </div>
          {/* Stages — no label, value only */}
          <div className={styles.summaryCell}>
            <div className={styles.summaryIconWrap}>
              <HiveIcon />
            </div>
            <span className={styles.summaryValue}>{stageSummary.stageCount}段・{stageSummary.totalFrames}枠</span>
          </div>
          {/* Weather — weather name as label, temp as value */}
          <div className={styles.summaryCell}>
            <div className={styles.summaryIconWrap}>
              <SunIcon />
            </div>
            <span className={styles.summaryLabel}>{data.weather}</span>
            <span className={styles.summaryValue}>{data.tempCelsius ?? '—'}℃</span>
          </div>
        </div>
      </div>

      {/* Section 4: Comparison card */}
      <div className={styles.card}>
        <div className={styles.cardTitleRow}>
          <span className={styles.cardTitle}>前回との比較</span>
          {!isFirstInsp && (
            <span className={styles.cardSubtitle}>前回：{data.previousInspDate}</span>
          )}
        </div>
        {isFirstInsp ? (
          <p className={styles.firstInspNote}>初回記録のため比較データがありません。</p>
        ) : (
          <>
            <div className={styles.compRows}>
              {comparison.map(m => <CompRow key={m.key} metric={m} />)}
            </div>
            <p className={styles.compNote}>※ 簡易強さスコアの基準値は60以上です。</p>
          </>
        )}
      </div>

      {/* Section 5: AI diagnosis card */}
      <div className={styles.card}>
        <div className={styles.aiCard}>
          <AiChipIcon />
          <div className={styles.aiLeft}>
            <div className={styles.aiTitleRow}>
              <span className={styles.aiLabel}>AI診断</span>
              {aiDiagnosis ? (
                <span className={`${styles.aiBadge} ${styles.aiBadgeAnalyzed}`}>解析済み</span>
              ) : (
                <span className={styles.aiBadge}>画像解析なし</span>
              )}
            </div>
            <p className={styles.aiDesc}>
              {aiDiagnosis
                ? aiDiagnosis.summary
                : '内検写真から、巣の状態をAIが解析します。'}
            </p>
          </div>
          <button className={styles.aiActionBtn} onClick={onAiAnalyze}>
            {aiDiagnosis ? '結果を確認' : 'AI解析を行う'}
            <ChevronRight cls={styles.aiChevron} />
          </button>
        </div>
      </div>

      {/* Section 6: Next inspection card */}
      {nextInspection.dateIso ? (
        <ReminderCard
          key={data.inspectionId}
          colonyId={data.colonyId}
          colonyLabel={data.colonyLabel}
          initialDate={nextInspection.dateIso}
        />
      ) : (
        <div className={styles.card}>
          <div className={styles.nextCard}>
            <div className={styles.nextLeft}>
              <CalendarIcon />
              <div className={styles.nextDateWrap}>
                <span className={styles.nextTitle}>次回内検</span>
                <span className={styles.nextDate}>{displayDate}</span>
                <span className={styles.nextSub}>
                  {reminderOn
                    ? `${nextInspection.daysBefore}日後にリマインドします。`
                    : 'リマインダーはオフです。'}
                </span>
              </div>
            </div>
            <div className={styles.nextRight}>
              <Toggle id="reminder-toggle" checked={reminderOn} onChange={setReminderOn} />
              <button className={styles.editBtn} onClick={onEdit}>編集</button>
            </div>
          </div>
        </div>
      )}

      {/* Sections 7–9: CTAs */}
      <div className={styles.ctaSection}>
        <button className={styles.primaryBtn} onClick={onNextColony}>
          次の蜂群を内検
        </button>
        <div className={styles.secondaryActions}>
          <button className={styles.secondaryBtn} onClick={onAddNote}>作業記録を追加</button>
          <button className={styles.secondaryBtn} onClick={onDashboard}>ダッシュボードへ</button>
        </div>
        <button className={styles.editLink} onClick={onEdit}>記録を編集</button>
      </div>

      <div className={styles.bottomPad} />
    </div>
  )
}
