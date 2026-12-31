import { ArrowLeft as ArrowLeftGlyph, ChevronLeft as ChevronLeftGlyph, Circle as CircleGlyph, CircleAlert as CircleAlertGlyph, CircleCheck as CircleCheckGlyph, Info as InfoGlyph, ListPlus as ListPlusGlyph, NotebookPen as NotebookPenGlyph, WifiOff as WifiOffGlyph } from 'lucide-react'
import { useState } from 'react'
import type { RecommendedWorkState, RecommendedWorkItem, DiagnosisFinding } from './types'
import { MOCK_RECOMMENDED_WORK_DATA } from './mockData'
import styles from './RecommendedWorkScreen.module.css'

interface Props {
  viewState: RecommendedWorkState
  onBack: () => void
  onAddToTask?: (workId: string) => void
  onRecord?: (workId: string) => void
  onCreateTasks?: (selectedIds: string[]) => void
}

// ── Icons ─────────────────────────────────────────────────────────────────────

function BackIcon() {
  return (
    <ArrowLeftGlyph size={24} aria-hidden />
  )
}

function AlertCircleIcon({ size = 20 }: { size?: number }) {
  return (
    <CircleAlertGlyph size={size} aria-hidden />
  )
}

function CheckCircleFilledIcon() {
  return (
    <CircleCheckGlyph size={20} color="#E39A16" aria-hidden />
  )
}

function CircleOutlineIcon() {
  return (
    <CircleGlyph size={20} color="#D1D5DB" aria-hidden />
  )
}

function InfoIcon() {
  return (
    <InfoGlyph size={16} aria-hidden />
  )
}

function WifiOffIcon() {
  return (
    <WifiOffGlyph size={16} aria-hidden />
  )
}

function TaskAddIcon() {
  return (
    <ListPlusGlyph size={15} aria-hidden />
  )
}

function WorkRecordIcon() {
  return (
    <NotebookPenGlyph size={15} aria-hidden />
  )
}

function ChevronLeftIcon() {
  return (
    <ChevronLeftGlyph size={14} aria-hidden />
  )
}

// ── Header ────────────────────────────────────────────────────────────────────

function ScreenHeader({ colonyLabel, onBack }: { colonyLabel: string; onBack: () => void }) {
  return (
    <header className={styles.header}>
      <div className={styles.headerRow}>
        <button className={styles.iconBtn} onClick={onBack} aria-label="戻る">
          <BackIcon/>
        </button>
        <div className={styles.headerTitlesCentered}>
          <div className={styles.headerTitle}>推奨作業</div>
          <div className={styles.headerSubtitle}>{colonyLabel}・AI診断結果から作成</div>
        </div>
      </div>
    </header>
  )
}

// ── Diagnosis summary ─────────────────────────────────────────────────────────

function DiagnosisSummary({ findings }: { findings: DiagnosisFinding[] }) {
  return (
    <div className={styles.diagnosisSummary}>
      {findings.map((f, i) => (
        <div key={f.title} className={styles.diagnosisFindingWrap}>
          {i > 0 && <div className={styles.diagnosisDivider}/>}
          <div className={styles.diagnosisFinding}>
            <div className={styles.findingTop}>
              <span className={f.severity === 'danger' ? styles.findingIconDanger : styles.findingIconWarn}>
                <AlertCircleIcon size={13}/>
              </span>
              <span className={styles.findingTitle}>{f.title}</span>
            </div>
            <div className={f.severity === 'danger' ? styles.findingConfidenceDanger : styles.findingConfidenceWarn}>
              {f.confidence}%
            </div>
            <p className={styles.findingDesc}>{f.description}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Work card ─────────────────────────────────────────────────────────────────

function PriorityBadge({ priority }: { priority: 1 | 2 | 3 }) {
  const cls = priority === 1
    ? styles.priorityBadge1
    : priority === 2
    ? styles.priorityBadge2
    : styles.priorityBadge3
  return <span className={cls}>{priority}</span>
}

function WorkCard({
  item,
  selected,
  disabled,
  onToggle,
  onAddToTask,
  onRecord,
}: {
  item: RecommendedWorkItem
  selected: boolean
  disabled: boolean
  onToggle: () => void
  onAddToTask: (e: React.MouseEvent) => void
  onRecord: (e: React.MouseEvent) => void
}) {
  return (
    <div
      className={selected ? `${styles.workCard} ${styles.workCardSelected}` : styles.workCard}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${item.title}を${selected ? '選択解除' : '選択'}`}
      onClick={disabled ? undefined : onToggle}
      onKeyDown={(e) => {
        if (disabled) return
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle() }
      }}
    >
      <div className={styles.cardTop}>
        <span className={styles.selectCircle} aria-hidden="true">
          {selected ? <CheckCircleFilledIcon/> : <CircleOutlineIcon/>}
        </span>
        <div className={styles.cardMeta}>
          <div className={styles.cardTitleRow}>
            <PriorityBadge priority={item.priority}/>
            <span className={styles.cardTitle}>{item.title}</span>
          </div>
          <p className={styles.cardDesc}>{item.description}</p>
          <div className={styles.tagRow}>
            {item.tags.map((t) => (
              <span
                key={t.label}
                className={
                  t.variant === 'danger' ? styles.tagDanger
                  : t.variant === 'warn' ? styles.tagWarn
                  : styles.tagNeutral
                }
              >
                {t.label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.cardActions}>
        <button
          className={styles.cardActionBtn}
          disabled={disabled}
          onClick={onAddToTask}
          aria-label={`${item.title}をタスクに追加`}
        >
          <TaskAddIcon/>
          タスクに追加
        </button>
        <button
          className={styles.cardActionBtn}
          disabled={disabled}
          onClick={onRecord}
          aria-label={`${item.title}の作業記録を残す`}
        >
          <WorkRecordIcon/>
          作業記録を残す
        </button>
      </div>
    </div>
  )
}

// ── Full-screen state views ────────────────────────────────────────────────────

function StateScreen({ onBack, children }: { onBack: () => void; children: React.ReactNode }) {
  return (
    <div className={styles.stateScreen}>
      <header className={styles.header}>
        <div className={styles.headerRow}>
          <button className={styles.iconBtn} onClick={onBack} aria-label="戻る">
            <BackIcon/>
          </button>
          <div className={styles.headerTitles}>
            <div className={styles.headerTitle}>推奨作業</div>
          </div>
          <div style={{ width: 44 }} aria-hidden="true"/>
        </div>
      </header>
      <div className={styles.stateBody}>{children}</div>
    </div>
  )
}

function LoadingState({ onBack }: { onBack: () => void }) {
  return (
    <StateScreen onBack={onBack}>
      <div className={styles.spinner} aria-hidden="true"/>
      <p className={styles.stateDesc}>推奨作業を読み込み中…</p>
    </StateScreen>
  )
}

function ContextMissingState({ onBack }: { onBack: () => void }) {
  return (
    <StateScreen onBack={onBack}>
      <span className={styles.stateIcon}><AlertCircleIcon size={40}/></span>
      <p className={styles.stateTitle}>診断結果が見つかりません</p>
      <p className={styles.stateDesc}>AI診断結果から再度お試しください。</p>
      <button className={styles.retryBtn} onClick={onBack}>戻る</button>
    </StateScreen>
  )
}

function ErrorState({
  onBack,
  onRetry,
  isRetrying,
}: {
  onBack: () => void
  onRetry: () => void
  isRetrying: boolean
}) {
  return (
    <StateScreen onBack={onBack}>
      <span className={styles.stateIcon}><AlertCircleIcon size={40}/></span>
      <p className={styles.stateTitle}>推奨作業を取得できませんでした</p>
      <p className={styles.stateDesc}>ネットワーク接続を確認してから再度お試しください。</p>
      <div className={styles.stateActions}>
        <button
          className={styles.retryBtn}
          onClick={onRetry}
          disabled={isRetrying}
          aria-busy={isRetrying}
        >
          {isRetrying ? '再試行中…' : '再試行'}
        </button>
        <button className={styles.backLinkBtn} onClick={onBack}>戻る</button>
      </div>
    </StateScreen>
  )
}

function OfflineNoCacheState({ onBack }: { onBack: () => void }) {
  return (
    <StateScreen onBack={onBack}>
      <span className={styles.stateIcon}><WifiOffIcon/></span>
      <p className={styles.stateTitle}>保存済みの推奨作業がありません</p>
      <p className={styles.stateDesc}>オンライン時に診断結果を保存しておくと、オフラインでも確認できます。</p>
      <button className={styles.retryBtn} onClick={onBack}>戻る</button>
    </StateScreen>
  )
}

// ── Main export ───────────────────────────────────────────────────────────────

export function RecommendedWorkScreen({
  viewState,
  onBack,
  onAddToTask,
  onRecord,
  onCreateTasks,
}: Props) {
  const data = MOCK_RECOMMENDED_WORK_DATA

  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => {
    if (viewState === 'none-selected') return new Set()
    if (viewState === 'multi-selected') return new Set(data.items.map((i) => i.id))
    return new Set(['work-1'])
  })

  const [isRetrying, setIsRetrying] = useState(false)
  const [isCreating, setIsCreating] = useState<boolean>(() => viewState === 'creating-tasks')

  const isOffline = viewState === 'offline'
  const isDisabled = isCreating

  function toggleWork(id: string) {
    if (isDisabled) return
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function clearAll() {
    if (isDisabled) return
    setSelectedIds(new Set())
  }

  function handleRetry() {
    if (isRetrying) return
    setIsRetrying(true)
    console.log('[SCR-023] 推奨作業再取得リクエスト（未接続）')
    setTimeout(() => setIsRetrying(false), 2000)
  }

  function handleCreateTasks() {
    if (selectedIds.size === 0 || isCreating) return
    setIsCreating(true)
    console.log('[SCR-023] タスク作成リクエスト（未接続）', [...selectedIds])
    onCreateTasks?.([...selectedIds])
  }

  if (viewState === 'loading') return <LoadingState onBack={onBack}/>
  if (viewState === 'context-missing') return <ContextMissingState onBack={onBack}/>
  if (viewState === 'error') return <ErrorState onBack={onBack} onRetry={handleRetry} isRetrying={isRetrying}/>
  if (viewState === 'offline-no-cache') return <OfflineNoCacheState onBack={onBack}/>

  const hasSelection = selectedIds.size > 0

  return (
    <div className={styles.screen} aria-busy={isCreating}>
      <ScreenHeader colonyLabel={data.colonyLabel} onBack={onBack}/>

      {isOffline && (
        <div className={styles.offlineBanner} role="status">
          <WifiOffIcon/>
          オフライン — 保存済みの推奨作業を表示しています
        </div>
      )}

      <div className={styles.content}>
        <DiagnosisSummary findings={data.findings}/>

        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>おすすめの対応</h2>
          <button
            className={styles.clearBtn}
            onClick={clearAll}
            disabled={isDisabled}
            aria-label="すべての選択を解除"
          >
            選択の解除
          </button>
        </div>

        <div className={styles.workList}>
          {data.items.map((item) => (
            <WorkCard
              key={item.id}
              item={item}
              selected={selectedIds.has(item.id)}
              disabled={isDisabled}
              onToggle={() => toggleWork(item.id)}
              onAddToTask={(e) => {
                e.stopPropagation()
                console.log('[SCR-023] タスクに追加:', item.id, '（未接続）')
                onAddToTask?.(item.id)
              }}
              onRecord={(e) => {
                e.stopPropagation()
                console.log('[SCR-023] 作業記録を残す:', item.id, '（未接続）')
                onRecord?.(item.id)
              }}
            />
          ))}
        </div>

        <div className={styles.disclaimer}>
          <span className={styles.disclaimerIcon}><InfoIcon/></span>
          <p className={styles.disclaimerText}>推奨内容は補助情報です。実施前に状態を確認してください。</p>
        </div>

        <div className={styles.actionArea}>
          <button
            className={styles.primaryBtn}
            onClick={handleCreateTasks}
            disabled={!hasSelection || isCreating}
            aria-label={isCreating ? 'タスクを作成中' : '選択した内容でタスク作成'}
            aria-busy={isCreating}
          >
            {isCreating ? (
              <>
                <span className={styles.spinnerSmall} aria-hidden="true"/>
                タスクを作成中…
              </>
            ) : (
              '選択した内容でタスク作成'
            )}
          </button>
          <button className={styles.returnLink} onClick={onBack}>
            <ChevronLeftIcon/>
            診断結果に戻る
          </button>
        </div>
      </div>
    </div>
  )
}
