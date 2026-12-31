import { ArrowLeft as ArrowLeftGlyph, Bot as BotGlyph, Calendar as CalendarGlyph, Camera as CameraGlyph, CameraOff as CameraOffGlyph, Check as CheckGlyph, ChevronRight as ChevronRightGlyph, CircleAlert as CircleAlertGlyph, EllipsisVertical as EllipsisVerticalGlyph, FileText as FileTextGlyph, Image as ImageGlyph, Maximize2 as Maximize2Glyph, Upload as UploadGlyph, Video as VideoGlyph, WifiOff as WifiOffGlyph } from 'lucide-react'
import { useState, useRef } from 'react'
import type { CameraViewState, CameraTabId, PhotoItem, InspectionGroup, AutoCaptureGroup } from './types'
import { MOCK_DATA, DEFAULT_SELECTED_IDS } from './mockData'
import styles from './CameraImagesScreen.module.css'

interface Props {
  viewState: CameraViewState
  onBack: () => void
  onAnalyze?: (photoIds: string[]) => void
}

// ── Icons ────────────────────────────────────────────────

function PlaceholderIcon() {
  return (
    <ImageGlyph size={32} aria-hidden />
  )
}

function CalendarIcon() {
  return (
    <CalendarGlyph size={16} aria-hidden />
  )
}

function RobotIcon({ size = 16 }: { size?: number }) {
  return (
    <BotGlyph size={size} aria-hidden />
  )
}

function ExpandIcon() {
  return (
    <Maximize2Glyph size={14} aria-hidden />
  )
}

function CheckIcon() {
  return (
    <CheckGlyph size={12} aria-hidden />
  )
}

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

function CameraIcon({ size = 18 }: { size?: number }) {
  return (
    <CameraGlyph size={size} aria-hidden />
  )
}

function UploadIcon() {
  return (
    <UploadGlyph size={18} aria-hidden />
  )
}

function VideoIcon() {
  return (
    <VideoGlyph size={20} aria-hidden />
  )
}

function ChevronRightIcon() {
  return (
    <ChevronRightGlyph size={16} aria-hidden />
  )
}

// ── Header (shared across all states) ────────────────────

function ScreenHeader({ onBack, subtitle }: { onBack: () => void; subtitle: string }) {
  return (
    <header className={styles.header}>
      <div className={styles.headerTop}>
        <button className={styles.backBtn} onClick={onBack} aria-label="戻る">
          <BackIcon/>
        </button>
        <div className={styles.headerTitles}>
          <div className={styles.headerTitle}>カメラ画像</div>
          <div className={styles.headerSubtitle}>{subtitle}</div>
        </div>
        {/* 三点メニュー: 利用可能な操作が未接続のため表示のみ */}
        <button style={{ visibility: 'hidden' }} className={styles.moreBtn} aria-label="メニュー" disabled>
          <MoreIcon/>
        </button>
      </div>
    </header>
  )
}

// ── Footer (shared across all states) ────────────────────

function Footer({
  count,
  onClear,
  onAnalyze,
  disabled,
}: {
  count: number
  onClear: () => void
  onAnalyze: () => void
  disabled: boolean
}) {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerLeft}>
        <span className={styles.footerCount}>{count}枚選択</span>
        <button className={styles.clearBtn} onClick={onClear} disabled={disabled}>
          解除
        </button>
      </div>
      <button className={styles.analyzeBtn} onClick={onAnalyze} disabled={disabled}>
        AI解析にかける
      </button>
    </footer>
  )
}

// ── Camera / Upload action row ────────────────────────────

function ActionRow({
  cameraRef,
  uploadRef,
}: {
  cameraRef: React.RefObject<HTMLInputElement | null>
  uploadRef: React.RefObject<HTMLInputElement | null>
}) {
  return (
    <div className={styles.actionRow}>
      <button className={styles.actionBtn} onClick={() => cameraRef.current?.click()}>
        <CameraIcon/>撮影
      </button>
      <button className={styles.actionBtn} onClick={() => uploadRef.current?.click()}>
        <UploadIcon/>アップロード
      </button>
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        aria-hidden="true"
      />
      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        aria-hidden="true"
      />
    </div>
  )
}

// ── Live feed card ────────────────────────────────────────

function LiveFeedCard() {
  return (
    <div className={styles.liveFeedCard} aria-disabled="true">
      <span className={styles.liveFeedIcon}><VideoIcon/></span>
      <div className={styles.liveFeedBody}>
        <div className={styles.liveFeedTop}>
          <span className={styles.liveFeedLabel}>ライブ映像</span>
          <span className={styles.liveFeedBadge}>将来対応</span>
        </div>
        <p className={styles.liveFeedDesc}>巣箱のライブ映像は今後対応予定です。</p>
      </div>
      <span className={styles.liveFeedChevron}><ChevronRightIcon/></span>
    </div>
  )
}

// ── Photo tile ────────────────────────────────────────────

function PhotoTile({
  photo,
  selected,
  isAutoCapture,
  onToggle,
}: {
  photo: PhotoItem
  selected: boolean
  isAutoCapture: boolean
  onToggle: (id: string) => void
}) {
  return (
    <div
      className={`${styles.tile} ${selected ? styles.tileSelected : ''}`}
      onClick={() => onToggle(photo.id)}
      role="checkbox"
      aria-checked={selected}
      aria-label={`写真 ${photo.timeLabel}`}
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') onToggle(photo.id) }}
    >
      {photo.url ? (
        <img src={photo.url} alt="" className={styles.tileImg}/>
      ) : (
        <div className={styles.tilePlaceholder}>
          <PlaceholderIcon/>
        </div>
      )}

      <div className={`${styles.tileSelectCircle} ${selected ? styles.tileSelectCircleActive : ''}`}>
        {selected && <CheckIcon/>}
      </div>

      <span className={styles.tileTime}>{photo.timeLabel}</span>

      {isAutoCapture ? (
        <span className={styles.tileRobot}><RobotIcon size={14}/></span>
      ) : (
        <span className={styles.tileExpand}><ExpandIcon/></span>
      )}
    </div>
  )
}

// ── Inspection group card ─────────────────────────────────

function InspectionGroupCard({
  group,
  selectedIds,
  onToggle,
}: {
  group: InspectionGroup
  selectedIds: Set<string>
  onToggle: (id: string) => void
}) {
  return (
    <div className={styles.groupCard}>
      <div className={styles.groupHeader}>
        <span className={styles.groupIcon}><CalendarIcon/></span>
        <span className={styles.groupDate}>{group.dateLabel}の内検</span>
        <span className={styles.groupCount}>{group.photos.length}枚</span>
      </div>
      <div className={styles.photoGrid}>
        {group.photos.map((p) => (
          <PhotoTile
            key={p.id}
            photo={p}
            selected={selectedIds.has(p.id)}
            isAutoCapture={false}
            onToggle={onToggle}
          />
        ))}
      </div>
    </div>
  )
}

// ── Auto-capture group card ───────────────────────────────

function AutoCaptureGroupCard({
  group,
  selectedIds,
  onToggle,
}: {
  group: AutoCaptureGroup
  selectedIds: Set<string>
  onToggle: (id: string) => void
}) {
  return (
    <div className={styles.groupCard}>
      <div className={styles.groupHeader}>
        <span className={styles.groupIcon}><RobotIcon/></span>
        <div className={styles.groupHeaderText}>
          <span className={styles.groupDate}>ロボット自動撮影</span>
          <span className={styles.groupSubDate}>{group.dateLabel}</span>
        </div>
        <span className={styles.groupCount}>{group.photos.length}枚</span>
      </div>
      <div className={styles.photoGrid}>
        {group.photos.map((p) => (
          <PhotoTile
            key={p.id}
            photo={p}
            selected={selectedIds.has(p.id)}
            isAutoCapture={true}
            onToggle={onToggle}
          />
        ))}
      </div>
    </div>
  )
}

// ── Main screen ───────────────────────────────────────────

export function CameraImagesScreen({ viewState, onBack, onAnalyze }: Props) {
  const [activeTab, setActiveTab] = useState<CameraTabId>(() => {
    if (viewState === 'inspection-tab') return 'inspection'
    if (viewState === 'auto-capture-tab') return 'auto-capture'
    return 'all'
  })
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => {
    if (viewState === 'none-selected') return new Set()
    if (viewState === 'auto-capture-tab') return new Set()
    if (
      viewState === 'loading' || viewState === 'error' || viewState === 'offline'
      || viewState === 'empty' || viewState === 'camera-permission-denied'
      || viewState === 'context-missing'
    ) return new Set()
    return new Set(DEFAULT_SELECTED_IDS)
  })

  const cameraInputRef = useRef<HTMLInputElement>(null)
  const uploadInputRef = useRef<HTMLInputElement>(null)

  const data = MOCK_DATA

  function togglePhoto(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function clearSelection() { setSelectedIds(new Set()) }

  const selectedCount = selectedIds.size
  const subtitle = `${data.colonyLabel}・${data.apiaryName}`

  // ── Loading ──────────────────────────────────────────────
  if (viewState === 'loading') {
    return (
      <div className={styles.screen}>
        <ScreenHeader onBack={onBack} subtitle={subtitle}/>
        <div className={styles.stateBox}>
          <div className={styles.spinner}/>
          <p className={styles.stateBody}>読み込み中…</p>
        </div>
        <Footer count={0} onClear={clearSelection} onAnalyze={() => {}} disabled/>
      </div>
    )
  }

  // ── Error ────────────────────────────────────────────────
  if (viewState === 'error') {
    return (
      <div className={styles.screen}>
        <ScreenHeader onBack={onBack} subtitle={subtitle}/>
        <div className={styles.stateBox}>
          <span className={styles.stateIcon}>
            <CircleAlertGlyph size={40} aria-hidden />
          </span>
          <p className={styles.stateTitle}>読み込みエラー</p>
          <p className={styles.stateBody}>画像を取得できませんでした。</p>
          <button className={styles.retryBtn} onClick={onBack}>戻る</button>
        </div>
        <Footer count={0} onClear={clearSelection} onAnalyze={() => {}} disabled/>
      </div>
    )
  }

  // ── Offline ──────────────────────────────────────────────
  if (viewState === 'offline') {
    return (
      <div className={styles.screen}>
        <ScreenHeader onBack={onBack} subtitle={subtitle}/>
        <div className={styles.stateBox}>
          <span className={styles.stateIcon}>
            <WifiOffGlyph size={40} aria-hidden />
          </span>
          <p className={styles.stateTitle}>オフライン</p>
          <p className={styles.stateBody}>ネットワークに接続して<br/>再度お試しください。</p>
        </div>
        <Footer count={0} onClear={clearSelection} onAnalyze={() => {}} disabled/>
      </div>
    )
  }

  // ── Camera permission denied ──────────────────────────────
  if (viewState === 'camera-permission-denied') {
    return (
      <div className={styles.screen}>
        <ScreenHeader onBack={onBack} subtitle={subtitle}/>
        <div className={styles.stateBox}>
          <span className={styles.stateIcon}>
            <CameraOffGlyph size={40} aria-hidden />
          </span>
          <p className={styles.stateTitle}>カメラのアクセスが拒否されました</p>
          <p className={styles.stateBody}>設定からカメラのアクセスを<br/>許可してください。</p>
        </div>
        <Footer count={0} onClear={clearSelection} onAnalyze={() => {}} disabled/>
      </div>
    )
  }

  // ── Context missing ───────────────────────────────────────
  if (viewState === 'context-missing') {
    return (
      <div className={styles.screen}>
        <ScreenHeader onBack={onBack} subtitle="—"/>
        <div className={styles.stateBox}>
          <span className={styles.stateIcon}>
            <FileTextGlyph size={40} aria-hidden />
          </span>
          <p className={styles.stateTitle}>内検情報が見つかりません</p>
          <p className={styles.stateBody}>巣箱を選択してから<br/>カメラ画面を開いてください。</p>
          <button className={styles.retryBtn} onClick={onBack}>戻る</button>
        </div>
        <Footer count={0} onClear={clearSelection} onAnalyze={() => {}} disabled/>
      </div>
    )
  }

  // ── Normal / content states ───────────────────────────────
  const allInspectionPhotos = data.inspectionGroups.flatMap((g) => g.photos)
  const allAutoCapturePhotos = data.autoCaptureGroups.flatMap((g) => g.photos)

  const showInspection = activeTab === 'all' || activeTab === 'inspection'
  const showAutoCapture = activeTab === 'all' || activeTab === 'auto-capture'

  const hasNoPhotos = viewState === 'empty'
    || (activeTab === 'inspection' && allInspectionPhotos.length === 0)
    || (activeTab === 'auto-capture' && allAutoCapturePhotos.length === 0)

  return (
    <div className={styles.screen}>
      {/* 1. ヘッダー */}
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <button className={styles.backBtn} onClick={onBack} aria-label="戻る">
            <BackIcon/>
          </button>
          <div className={styles.headerTitles}>
            <div className={styles.headerTitle}>カメラ画像</div>
            <div className={styles.headerSubtitle}>{data.colonyLabel}・{data.apiaryName}</div>
          </div>
          {/* 三点メニュー: 利用可能な操作が未接続のため表示のみ */}
          <button style={{ visibility: 'hidden' }} className={styles.moreBtn} aria-label="メニュー" disabled>
            <MoreIcon/>
          </button>
        </div>

        {/* 2. タブ */}
        <div className={styles.segmentRow} role="tablist">
          {([
            { id: 'all' as CameraTabId, label: 'すべて' },
            { id: 'inspection' as CameraTabId, label: '内検' },
            { id: 'auto-capture' as CameraTabId, label: '自動撮影' },
          ] as const).map(({ id, label }) => (
            <button
              key={id}
              role="tab"
              aria-selected={activeTab === id}
              className={`${styles.segBtn} ${activeTab === id ? styles.segBtnActive : ''}`}
              onClick={() => setActiveTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* upload-error バナー */}
      {viewState === 'upload-error' && (
        <div className={styles.errorBanner} role="alert">
          アップロードに失敗しました。ネットワークを確認して再度お試しください。
        </div>
      )}

      {/* コンテンツ領域 */}
      <div className={styles.content}>
        {hasNoPhotos ? (
          /* empty 状態 */
          <div className={styles.stateBox}>
            <span className={styles.stateIcon}><PlaceholderIcon/></span>
            <p className={styles.stateTitle}>画像がありません</p>
            <p className={styles.stateBody}>撮影またはアップロードして<br/>画像を追加してください。</p>
          </div>
        ) : (
          <>
            {/* 3. 内検写真グループ */}
            {showInspection && data.inspectionGroups.map((group) => (
              <InspectionGroupCard
                key={group.inspectionId}
                group={group}
                selectedIds={selectedIds}
                onToggle={togglePhoto}
              />
            ))}

            {/* 4. 自動撮影グループ */}
            {showAutoCapture && data.autoCaptureGroups.map((group, i) => (
              <AutoCaptureGroupCard
                key={i}
                group={group}
                selectedIds={selectedIds}
                onToggle={togglePhoto}
              />
            ))}
          </>
        )}

        {/* 5. ライブ映像カード (全タブ共通) */}
        <LiveFeedCard/>

        {/* 6. 撮影／アップロードボタン (ライブ映像カードの直下) */}
        <ActionRow cameraRef={cameraInputRef} uploadRef={uploadInputRef}/>
      </div>

      {/* 7. 固定フッター */}
      <Footer
        count={selectedCount}
        onClear={clearSelection}
        onAnalyze={() => onAnalyze?.(Array.from(selectedIds))}
        disabled={selectedCount === 0}
      />
    </div>
  )
}
