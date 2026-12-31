import { ArrowLeft as ArrowLeftGlyph, Calculator as CalculatorGlyph, Camera as CameraGlyph, CameraOff as CameraOffGlyph, Check as CheckGlyph, ChevronRight as ChevronRightGlyph, CircleAlert as CircleAlertGlyph, ClipboardCheck as ClipboardCheckGlyph, Clock as ClockGlyph, Droplet as DropletGlyph, EllipsisVertical as EllipsisVerticalGlyph, Hexagon as HexagonGlyph, Image as ImageGlyph, Lock as LockGlyph, Play as PlayGlyph, Plus as PlusGlyph, TriangleAlert as TriangleAlertGlyph, WifiOff as WifiOffGlyph, X as XGlyph } from 'lucide-react'
import { useState, useRef } from 'react'
import { HiveBeeMark } from '../../components/icons/HiveBeeMark'
import { QueenMark } from '../../components/icons/QueenMark'
import type {
  AiAnalysisViewState,
  AnalysisTarget,
  SelectedPhoto,
  InspectionSummary,
  InspectionData,
} from './types'
import {
  MOCK_INSPECTION_SUMMARY,
  MOCK_INSPECTION_DATA,
  MOCK_SELECTED_PHOTOS,
  MOCK_MAX_PHOTOS,
  MOCK_CONTEXT,
} from './mockData'
import styles from './AiAnalysisScreen.module.css'

interface Props {
  viewState: AiAnalysisViewState
  onBack: () => void
  onAnalysisComplete?: (inspectionId: string, colonyId: string) => void
  // context passed from SCR-021
  initialPhotos?: SelectedPhoto[]
  inspectionId?: string
  colonyId?: string
  apiaryId?: string
}

const MAX_PHOTOS = 10

// ── Icons ────────────────────────────────────────────────

function BackIcon() {
  return (
    <ArrowLeftGlyph size={24} aria-hidden />
  )
}

function MoreIcon() {
  return (
    <EllipsisVerticalGlyph size={24} aria-hidden />
  )
}

function ChevronRightIcon({ size = 16 }: { size?: number }) {
  return (
    <ChevronRightGlyph size={size} aria-hidden />
  )
}

function CheckIcon({ size = 12, color = 'white' }: { size?: number; color?: string }) {
  return (
    <CheckGlyph size={size} color={color} aria-hidden />
  )
}

function CloseIcon() {
  return (
    <XGlyph size={10} aria-hidden />
  )
}

function InspectionIcon() {
  return (
    <ClipboardCheckGlyph size={20} aria-hidden />
  )
}

function CameraIcon({ size = 18 }: { size?: number }) {
  return (
    <CameraGlyph size={size} aria-hidden />
  )
}

function PlusIcon() {
  return (
    <PlusGlyph size={16} aria-hidden />
  )
}

function LockIcon() {
  return (
    <LockGlyph size={18} aria-hidden />
  )
}

function ClockIcon() {
  return (
    <ClockGlyph size={16} aria-hidden />
  )
}

function PlayIcon() {
  return (
    <PlayGlyph size={18} aria-hidden />
  )
}

function PhotoPlaceholder() {
  return (
    <ImageGlyph size={24} aria-hidden />
  )
}

function BroodIcon() {
  return (
    <HexagonGlyph size={16} aria-hidden />
  )
}

function HoneyIcon() {
  return (
    <DropletGlyph size={16} aria-hidden />
  )
}

function EstimateIcon() {
  return (
    <CalculatorGlyph size={16} aria-hidden />
  )
}

function WifiOffIcon() {
  return (
    <WifiOffGlyph size={20} aria-hidden />
  )
}

function AlertIcon() {
  return (
    <TriangleAlertGlyph size={40} aria-hidden />
  )
}

// ── Step indicator ───────────────────────────────────────

function StepIndicator({ current }: { current: 1 | 2 | 3 }) {
  const steps = [
    { n: 1, label: '解析内容を確認' },
    { n: 2, label: '解析中' },
    { n: 3, label: '結果表示' },
  ] as const
  return (
    <div className={styles.steps}>
      {steps.flatMap((s, i) => {
        const items = [
          <div key={`step-${s.n}`} className={styles.stepItem}>
            <div className={`${styles.stepCircle} ${current === s.n ? styles.stepCircleActive : ''}`}>
              {s.n}
            </div>
            <span className={`${styles.stepLabel} ${current === s.n ? styles.stepLabelActive : ''}`}>
              {s.label}
            </span>
          </div>,
        ]
        if (i < steps.length - 1) items.push(<div key={`line-${i}`} className={styles.stepLine}/>)
        return items
      })}
    </div>
  )
}

// ── Screen Header ────────────────────────────────────────

function ScreenHeader({ onBack }: { onBack: () => void }) {
  return (
    <header className={styles.header}>
      <div className={styles.headerRow}>
        <button className={styles.iconBtn} onClick={onBack} aria-label="戻る">
          <BackIcon/>
        </button>
        <div className={styles.headerTitles}>
          <div className={styles.headerTitle}>AI解析</div>
          <div className={styles.headerSubtitle}>解析内容を確認</div>
        </div>
        {/* 三点メニュー: 利用可能な操作が未接続のため表示のみ */}
        <button style={{ visibility: 'hidden' }} className={styles.iconBtn} aria-label="メニュー" disabled>
          <MoreIcon/>
        </button>
      </div>
    </header>
  )
}

// ── Inspection target card ───────────────────────────────

function InspectionTargetCard({ summary }: { summary: InspectionSummary }) {
  return (
    <div className={styles.card}>
      <div className={styles.inspCard}>
        <div className={styles.inspIcon}>
          <InspectionIcon/>
        </div>
        <div className={styles.inspInfo}>
          <div className={styles.inspLabel}>{summary.colonyLabel}・{summary.dateLabel}の内検</div>
          <div className={styles.inspSub}>{summary.apiaryName}・{summary.boxName}</div>
        </div>
        <span className={styles.chevron}><ChevronRightIcon/></span>
      </div>
    </div>
  )
}

// ── Image card ───────────────────────────────────────────

function ImageCard({
  photos,
  onDelete,
  onCamera,
  onAdd,
  atMax,
  disabled = false,
}: {
  photos: SelectedPhoto[]
  onDelete: (id: string) => void
  onCamera: () => void
  onAdd: () => void
  atMax: boolean
  disabled?: boolean
}) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>解析画像<span className={styles.cardSubtitle}>（任意）</span></span>
        <span className={styles.cardRight}>
          <span className={styles.cardSubtitle}>最大10枚まで</span>
        </span>
      </div>

      {atMax && (
        <p className={styles.maxWarning} role="alert">上限の10枚に達しています。削除してから追加してください。</p>
      )}

      <div className={styles.imageScroll}>
        {photos.map((p) => (
          <div key={p.id} className={styles.imageTile}>
            {p.url ? (
              <img src={p.url} alt="" className={styles.tileImg}/>
            ) : (
              <div className={styles.imagePlaceholder}>
                <PhotoPlaceholder/>
              </div>
            )}
            <span className={styles.tileTime}>{p.timeLabel}</span>
            <button
              className={styles.deleteBtn}
              onClick={() => onDelete(p.id)}
              aria-label={`写真 ${p.timeLabel} を解析対象から除外`}
              disabled={disabled}
              style={disabled ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}
            >
              <CloseIcon/>
            </button>
          </div>
        ))}

        <button
          className={`${styles.actionTile} ${(atMax || disabled) ? styles.actionTileDisabled : ''}`}
          onClick={onCamera}
          aria-label="カメラで撮影して追加"
          disabled={atMax || disabled}
        >
          <CameraIcon size={20}/>
          <span className={styles.actionTileLabel}>撮影</span>
        </button>

        <button
          className={`${styles.actionTile} ${(atMax || disabled) ? styles.actionTileDisabled : ''}`}
          onClick={onAdd}
          aria-label="写真を追加"
          disabled={atMax || disabled}
        >
          <PlusIcon/>
          <span className={styles.actionTileLabel}>追加</span>
        </button>
      </div>
    </div>
  )
}

// ── Inspection data card ─────────────────────────────────

function DiffLabel({ diff }: { diff: number }) {
  if (diff === 0) return null
  const up = diff > 0
  return (
    <span className={`${styles.dataCellDiff} ${up ? styles.diffUp : styles.diffDown}`}>
      {up ? `↑ +${diff}` : `↓ ${diff}`}
    </span>
  )
}

function InspectionDataCard({ data }: { data: InspectionData }) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>内検データ<span className={styles.cardSubtitle}>（自動連携・必須）</span></span>
        <div className={styles.dataLinkedBadge}>
          <CheckIcon size={12} color="var(--color-ok, #16A34A)"/>
          連携済み
        </div>
      </div>
      <p className={styles.dataDesc}>この内検の記録データが自動で連携されています。</p>
      <div className={styles.dataGrid}>
        {/* Row 1 */}
        <div className={styles.dataCell}>
          <div className={styles.dataCellIcon}><HiveBeeMark size={16}/></div>
          <span className={styles.dataCellLabel}>蜂量</span>
          <span className={styles.dataCellValue}>{data.beePopulation.value}%</span>
          <DiffLabel diff={data.beePopulation.diff}/>
        </div>
        <div className={styles.dataCell}>
          <div className={styles.dataCellIcon}><BroodIcon/></div>
          <span className={styles.dataCellLabel}>育児</span>
          <span className={styles.dataCellValue}>{data.brood.value}%</span>
          <DiffLabel diff={data.brood.diff}/>
        </div>
        <div className={styles.dataCell}>
          <div className={styles.dataCellIcon}><HoneyIcon/></div>
          <span className={styles.dataCellLabel}>貯蜜</span>
          <span className={styles.dataCellValue}>{data.honey.value}%</span>
          <DiffLabel diff={data.honey.diff}/>
        </div>
        {/* Row 2 */}
        <div className={styles.dataCell}>
          <div className={styles.dataCellIcon}><QueenMark size={16}/></div>
          <span className={styles.dataCellLabel}>女王</span>
          {data.queenConfirmed === null && (
            <span className={styles.queenBadge}>未確認</span>
          )}
          {data.queenConfirmed === true && (
            <span className={styles.dataCellValue}>確認済</span>
          )}
          {data.queenConfirmed === false && (
            <span className={styles.queenBadge}>不在</span>
          )}
        </div>
        <div className={styles.dataCell}>
          <div className={styles.dataCellIcon}><EstimateIcon/></div>
          <span className={styles.dataCellLabel}>推定総蜂数</span>
          <span className={styles.dataCellValue}>{data.estimatedBees.toLocaleString('ja-JP')}匹</span>
        </div>
        <div className={`${styles.dataCell} ${styles.dataLinkCell}`}>
          <div className={styles.dataCellIcon}><InspectionIcon/></div>
          <span className={styles.dataCellLabel}>内容を確認</span>
          <span className={styles.dataLinkText}>
            確認 <ChevronRightIcon size={12}/>
          </span>
        </div>
      </div>
    </div>
  )
}

function DataMissingCard({ onRetry, isRetrying }: { onRetry: () => void; isRetrying: boolean }) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>内検データ<span className={styles.cardSubtitle}>（自動連携・必須）</span></span>
      </div>
      <div className={styles.dataMissingBox}>
        <div className={styles.dataMissingIcon}>
          <AlertIcon/>
        </div>
        <p className={styles.dataMissingText}>内検データを取得できませんでした。ネットワーク接続を確認してから再度お試しください。</p>
        <button className={styles.retryDataBtn} onClick={onRetry} disabled={isRetrying} aria-busy={isRetrying}>
          {isRetrying ? '再試行中…' : '再試行'}
        </button>
      </div>
    </div>
  )
}

// ── Analysis targets ─────────────────────────────────────

const ALL_TARGETS: { id: AnalysisTarget; label: string }[] = [
  { id: 'health', label: '健康状態' },
  { id: 'disease-pest', label: '病気・害虫' },
  { id: 'queen', label: '女王の有無' },
]

function AnalysisTargets({
  selected,
  onToggle,
  showError,
  disabled = false,
}: {
  selected: Set<AnalysisTarget>
  onToggle: (t: AnalysisTarget) => void
  showError: boolean
  disabled?: boolean
}) {
  return (
    <div className={styles.card}>
      <div className={styles.targetSection}>
        <div className={styles.targetTitle}>解析対象<span className={styles.cardSubtitle}>（複数選択可）</span></div>
        <div
          className={`${styles.targetChips} ${disabled ? styles.targetChipDisabled : ''}`}
          role="group"
          aria-label="解析対象の選択"
        >
          {ALL_TARGETS.map((t) => {
            const active = selected.has(t.id)
            return (
              <button
                key={t.id}
                className={`${styles.targetChip} ${active ? styles.targetChipActive : ''}`}
                onClick={() => onToggle(t.id)}
                aria-pressed={active}
                aria-label={t.label}
                disabled={disabled}
              >
                <span className={`${styles.chipCheck} ${active ? styles.chipCheckActive : ''}`} aria-hidden="true">
                  {active && <CheckIcon size={10}/>}
                </span>
                {t.label}
              </button>
            )
          })}
        </div>
        {showError && (
          <p className={styles.targetsError} role="alert">解析対象を1つ以上選択してください。</p>
        )}
      </div>
    </div>
  )
}

// ── Security notice ──────────────────────────────────────

function SecurityNotice() {
  return (
    <div className={styles.securityCard}>
      <span className={styles.securityIcon}><LockIcon/></span>
      <p className={styles.securityText}>
        画像と内検データを安全に送信して解析します。<br/>
        このデータはAI解析のみに使用されます。
      </p>
    </div>
  )
}

// ── Main screen ──────────────────────────────────────────

export function AiAnalysisScreen({
  viewState,
  onBack,
  onAnalysisComplete,
  initialPhotos,
  inspectionId = MOCK_CONTEXT.inspectionId,
  colonyId = MOCK_CONTEXT.colonyId,
}: Props) {
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const uploadInputRef = useRef<HTMLInputElement>(null)

  // Determine initial photos based on viewState
  const initPhotos = (): SelectedPhoto[] => {
    if (viewState === 'max-images') return MOCK_MAX_PHOTOS
    if (viewState === 'no-images') return []
    return initialPhotos ?? MOCK_SELECTED_PHOTOS
  }

  const [photos, setPhotos] = useState<SelectedPhoto[]>(initPhotos)
  const [targets, setTargets] = useState<Set<AnalysisTarget>>(
    viewState === 'targets-empty'
      ? new Set()
      : new Set<AnalysisTarget>(['health', 'disease-pest', 'queen'])
  )
  const [showTargetError, setShowTargetError] = useState(false)
  const [isRetrying, setIsRetrying] = useState(false)

  const atMax = photos.length >= MAX_PHOTOS

  const summary = MOCK_INSPECTION_SUMMARY
  const inspData = MOCK_INSPECTION_DATA

  function deletePhoto(id: string) {
    setPhotos((prev) => prev.filter((p) => p.id !== id))
  }

  function toggleTarget(t: AnalysisTarget) {
    setTargets((prev) => {
      const next = new Set(prev)
      if (next.has(t)) next.delete(t)
      else next.add(t)
      return next
    })
    setShowTargetError(false)
  }

  function handleStart(withImages: boolean) {
    if (targets.size === 0) {
      setShowTargetError(true)
      return
    }
    // AI解析バックエンドは未接続。成功を装わない。
    const photoIds = withImages ? photos.map((p) => p.id) : []
    console.log('[SCR-014] AI解析リクエスト（未接続）:', { inspectionId, colonyId, photoIds, targets: Array.from(targets) })
    onAnalysisComplete?.(inspectionId, colonyId)
  }

  function handleRetryData() {
    if (isRetrying) return
    setIsRetrying(true)
    // 内検データのみ再取得。選択済み画像・解析対象は保持。
    // 実装時: window.HoneyDB 経由で内検データを再フェッチ。
    console.log('[SCR-014] 内検データ再取得リクエスト（未接続）:', { inspectionId, colonyId })
    // モック: 2秒後にリセット（実装時は結果に応じて viewState を変更）
    setTimeout(() => setIsRetrying(false), 2000)
  }

  // ── Full-screen special states ─────────────────────────
  if (viewState === 'context-missing') {
    return (
      <div className={styles.stateScreen}>
        <ScreenHeader onBack={onBack}/>
        <div className={styles.stateBody}>
          <AlertIcon/>
          <p className={styles.stateTitle}>内検情報が見つかりません</p>
          <p className={styles.stateDesc}>内検画面から再度操作してください。</p>
          <button className={styles.retryBtn} onClick={onBack}>戻る</button>
        </div>
      </div>
    )
  }

  if (viewState === 'loading-inspection') {
    return (
      <div className={styles.stateScreen}>
        <ScreenHeader onBack={onBack}/>
        <StepIndicator current={1}/>
        <div className={styles.stateBody}>
          <div className={styles.spinner}/>
          <p className={styles.stateDesc}>内検データを読み込み中…</p>
        </div>
      </div>
    )
  }

  if (viewState === 'camera-permission-denied') {
    return (
      <div className={styles.stateScreen}>
        <ScreenHeader onBack={onBack}/>
        <StepIndicator current={1}/>
        <div className={styles.stateBody}>
          <CameraOffGlyph size={40} className={styles.stateIcon} aria-hidden />
          <p className={styles.stateTitle}>カメラのアクセスが拒否されました</p>
          <p className={styles.stateDesc}>設定からカメラのアクセスを<br/>許可してください。</p>
          <button className={styles.retryBtn} onClick={onBack}>戻る</button>
        </div>
      </div>
    )
  }

  // ── Normal / content layout ────────────────────────────
  const isPending = viewState === 'request-pending'
  const isError = viewState === 'request-error'
  const isOffline = viewState === 'offline'
  const isDataMissing = viewState === 'data-missing'
  // 内検データ必須: data-missing時は解析不可
  const canStart = targets.size > 0 && !isPending && !isDataMissing
  const canNoImage = targets.size > 0 && !isPending && !isDataMissing

  return (
    <div className={styles.screen} aria-busy={isPending}>
      <ScreenHeader onBack={onBack}/>
      <StepIndicator current={1}/>

      {isOffline && (
        <div className={styles.offlineBanner} role="status">
          <WifiOffIcon/>
          オフライン — キャッシュデータを表示しています
        </div>
      )}

      {isError && (
        <div className={styles.errorBanner} role="alert">
          <CircleAlertGlyph size={16} aria-hidden />
          解析リクエストに失敗しました。選択内容を確認して再試行してください。
        </div>
      )}

      <div className={styles.content}>
        {/* 3. 対象内検カード */}
        <InspectionTargetCard summary={summary}/>

        {/* 4. 解析画像カード */}
        <ImageCard
          photos={photos}
          onDelete={deletePhoto}
          onCamera={() => cameraInputRef.current?.click()}
          onAdd={() => uploadInputRef.current?.click()}
          atMax={atMax}
          disabled={isPending}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          aria-hidden="true"
        />
        <input
          ref={uploadInputRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: 'none' }}
          aria-hidden="true"
        />

        {/* 5. 内検データカード */}
        {isDataMissing ? <DataMissingCard onRetry={handleRetryData} isRetrying={isRetrying}/> : <InspectionDataCard data={inspData}/>}

        {/* 6. 解析対象 */}
        <AnalysisTargets
          selected={targets}
          onToggle={toggleTarget}
          showError={showTargetError}
          disabled={isPending}
        />

        {/* 7. セキュリティ案内 */}
        <SecurityNotice/>

        {/* 8. 解析時間 + CTA */}
        <div className={styles.timeRow}>
          <div className={styles.timeLeft}>
            <ClockIcon/>解析にかかる時間
          </div>
          <span className={styles.timeValue}>約30秒</span>
        </div>

        <div className={styles.ctaArea}>
          {isPending ? (
            <div className={styles.pendingOverlay} aria-live="polite">
              <div className={styles.spinner}/>
              解析リクエスト送信中…
            </div>
          ) : (
            <button
              className={styles.startBtn}
              onClick={() => handleStart(true)}
              disabled={!canStart}
              aria-label="AI解析を開始"
            >
              <PlayIcon/>AI解析を開始
            </button>
          )}

          <button
            className={styles.noImageLink}
            onClick={() => handleStart(false)}
            disabled={!canNoImage}
            aria-label="画像なしで解析する"
          >
            画像なしで解析する<ChevronRightIcon size={14}/>
          </button>
        </div>
      </div>
    </div>
  )
}
