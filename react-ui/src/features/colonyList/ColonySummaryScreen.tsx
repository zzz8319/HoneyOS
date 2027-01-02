import { AssignApiarySheet } from './AssignApiarySheet'
import { Inbox as InboxGlyph, TriangleAlert as TriangleAlertGlyph, Search as SearchGlyph } from 'lucide-react'
import { useState, useMemo, useEffect } from 'react'
import { Search, Map, Plus } from 'lucide-react'
import { AppHeader, BottomNav, EmptyState, ErrorBanner } from '../../components'
import type { TabId } from '../../components'
import { ColonyCard } from './ColonyCard'
import { COMP_SEGMENTS } from './compositionConfig'
import type { ColonyListItem, ColonyListData } from './mockData'
import { buildColonyListData } from './colonyListData'
import styles from './ColonySummaryScreen.module.css'

export type ColonyListViewState = 'normal' | 'empty' | 'loading' | 'error' | 'offline'

type ApiaryTab = 'all' | string  // 'all' または apiaryId

type SortKey = 'inspection' | 'recent' | 'name'

const STATUS_LABELS: Record<string, string> = { good: '良好', warn: '注意', danger: '危険', unknown: '評価前' }

const SORT_LABELS: Record<SortKey, string> = {
  inspection: '最終内検順',
  recent: '新しい内検順',
  name: '名前順',
}

interface ColonySummaryScreenProps {
  viewState?: ColonyListViewState
  activeTab?: TabId
  onTabChange?: (tab: TabId) => void
  onNotifClick?: () => void
  onColonyClick?: (colonyId: string) => void
  onAddColony?: () => void
  onOpenMap?: () => void
}

function sortByOldestInspection(a: ColonyListItem, b: ColonyListItem) {
  return a.lastInspectedAt.localeCompare(b.lastInspectedAt)
}

// 凡例コンポーネント
function CompositionLegend() {
  return (
    <div className={styles.legend} aria-label="枠構成比凡例">
      {COMP_SEGMENTS.map(({ label, color }) => (
        <span key={label} className={styles.legendItem}>
          <span className={styles.legendDot} style={{ background: color }} aria-hidden />
          {label}
        </span>
      ))}
      <span className={styles.legendNote}>（全巣枠の平均構成比）</span>
    </div>
  )
}

// スケルトンカード
function SkeletonCard() {
  return (
    <div className={styles.skelCard}>
      <div className={styles.skelTop} />
      <div className={styles.skelDate} />
      <div className={styles.skelBar} />
      <div className={styles.skelDelta} />
    </div>
  )
}

export function ColonySummaryScreen({
  viewState = 'normal',
  activeTab = 'farms',
  onTabChange,
  onNotifClick,
  onColonyClick,
  onAddColony,
  onOpenMap,
}: ColonySummaryScreenProps) {
  const [apiaryTab, setApiaryTab] = useState<ApiaryTab>('all')
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('inspection')
  const [statusFilter, setStatusFilter] = useState('')
  const [ageFilter, setAgeFilter] = useState('')
  const [openedAt] = useState(() => Date.now())
  const [listData, setListData] = useState<ColonyListData | null>(null)
  const [dataError, setDataError] = useState(false)
  const [assigning, setAssigning] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (viewState !== 'normal') return
    const db = window.HoneyDB
    if (!db?.loadColonies) {
      Promise.resolve().then(() => setDataError(true))
      return
    }
    let cancelled = false
    Promise.all([db.loadFarms(), db.loadColonies(), db.loadInspRecords()])
      .then(([farms, colonies, inspRecords]) => {
        if (cancelled) return
        setDataError(false)
        setListData(buildColonyListData(farms as unknown[], colonies as unknown[], inspRecords as unknown[]))
      })
      .catch(() => {
        if (!cancelled) setDataError(true)
      })
    return () => { cancelled = true }
  }, [viewState, reloadKey])

  const apiaries = useMemo(() => listData?.apiaries ?? [], [listData])
  const fetchedAt = listData?.fetchedAt ?? '—'

  const apiaryTabOptions = [
    { id: 'all', label: '全て' },
    ...apiaries.map(a => ({
      id: a.id,
      label: a.name.replace(/養蜂場$/, ''),  // 「宮田」「川東」など短縮
    })),
  ]

  const allColonies = useMemo(
    () => apiaries.flatMap(a => a.colonies).sort(sortByOldestInspection),
    [apiaries],
  )

  const filtered = useMemo(() => {
    let list = allColonies
    if (apiaryTab !== 'all') list = list.filter(c => c.apiaryId === apiaryTab)
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter(c => c.name.toLowerCase().includes(q))
    }
    if (statusFilter) list = list.filter(c => c.status === statusFilter)
    if (ageFilter) {
      // 未内検 (empty date) counts as overdue
      const limit = openedAt - Number(ageFilter) * 86400000
      list = list.filter(c => !(Date.parse(c.lastInspectedAt) > limit))
    }
    if (sortKey === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    if (sortKey === 'recent') list = [...list].sort((a, b) => sortByOldestInspection(b, a))
    return list
  }, [allColonies, apiaryTab, query, statusFilter, ageFilter, sortKey, openedAt])

  // フィルタ済みを養蜂場ごとにグループ化
  const filteredApiaries = useMemo(() =>
    apiaries
      .map(a => ({ ...a, colonies: filtered.filter(c => c.apiaryId === a.id) }))
      .filter(a => a.colonies.length > 0),
    [apiaries, filtered],
  )

  const showContent = (viewState === 'normal' || viewState === 'offline') && listData !== null && !dataError
  const hasResults = filtered.length > 0

  return (
    <div className="app-shell">
      <AppHeader notifCount={0} onNotifClick={onNotifClick} />

      {(viewState === 'error' || (viewState === 'normal' && dataError)) && (
        <ErrorBanner
          message="データの取得に失敗しました。再度お試しください。"
          severity="critical"
        />
      )}
      {viewState === 'offline' && (
        <ErrorBanner
          message={`オフラインです。最終同期: ${fetchedAt}`}
          severity="minor"
        />
      )}

      <main className={styles.content} aria-label="蜂群一覧">

        {/* ===== コンテンツヘッダー ===== */}
        <div className={styles.contentHeader}>
          <div className={styles.titleRow}>
            <h1 className={styles.screenTitle}>蜂群一覧</h1>
            <div className={styles.headerActions}>
              <button className={styles.iconBtn} aria-label="養蜂場配置・地図" onClick={onOpenMap}>
                <Map size={18} aria-hidden />
              </button>
              <button className={styles.addBtn} aria-label="蜂群を追加" onClick={() => onAddColony?.()}>
                <Plus size={16} aria-hidden />
              </button>
            </div>
          </div>

          {/* 養蜂場タブ */}
          <div className={styles.apiaryTabs} role="tablist" aria-label="養蜂場選択">
            {apiaryTabOptions.map(({ id, label }) => (
              <button
                key={id}
                role="tab"
                aria-selected={apiaryTab === id}
                className={apiaryTab === id ? styles.tabActive : styles.tab}
                onClick={() => setApiaryTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          {/* 常時表示の検索欄 */}
          <div className={styles.searchWrap}>
            <Search size={14} className={styles.searchIcon} aria-hidden />
            <input
              type="search"
              placeholder="蜂群名を検索"
              value={query}
              onChange={e => setQuery(e.target.value)}
              className={styles.searchInput}
              aria-label="蜂群名を検索"
            />
          </div>

          {/* フィルターチップ + 並べ替え */}
          <button type="button" className={styles.assignBtn} onClick={() => setAssigning(true)}>
            養蜂場に割り当て
          </button>

          <div className={styles.filterRow}>
            <div className={styles.filterChips}>
              <select className={styles.filterChip} aria-label="状態" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="">状態</option>
                {Array.from(new globalThis.Map(allColonies.map(c => [c.status, STATUS_LABELS[c.status] ?? c.status]))).map(([v, label]) => (
                  <option key={v} value={v}>{label}</option>
                ))}
              </select>
              <select className={styles.filterChip} aria-label="最終内検" value={ageFilter} onChange={e => setAgeFilter(e.target.value)}>
                <option value="">最終内検</option>
                <option value="7">7日以上前</option>
                <option value="14">14日以上前</option>
                <option value="30">30日以上前</option>
              </select>
            </div>
            <div className={styles.sortLabel}>
              <span className={styles.sortKey}>並べ替え</span>
              <select className={styles.sortVal} aria-label="並べ替え" value={sortKey} onChange={e => setSortKey(e.target.value as SortKey)}>
                {Object.entries(SORT_LABELS).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* ===== ローディング ===== */}
        {(viewState === 'loading' || (viewState === 'normal' && listData === null && !dataError)) && (
          <div className={styles.skeletonWrap} aria-busy aria-label="読み込み中">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* ===== 空状態 ===== */}
        {viewState === 'empty' && (
          <EmptyState
            icon={InboxGlyph}
            title="蜂群がまだありません"
            description="最初の蜂群を追加して管理を始めましょう。"
            actionLabel="＋ 蜂群を追加"
            onAction={onAddColony}
          />
        )}

        {/* ===== エラー状態 ===== */}
        {(viewState === 'error' || (viewState === 'normal' && dataError)) && (
          <EmptyState
            icon={TriangleAlertGlyph}
            title="データを読み込めません"
            description="ネットワーク接続を確認してから再試行してください。"
            actionLabel="再読み込み"
            onAction={() => window.location.reload()}
          />
        )}

        {/* ===== 通常 / オフライン ===== */}
        {showContent && (
          <>
            {!hasResults ? (
              <EmptyState
                icon={SearchGlyph}
                title="条件に合う蜂群がありません"
                description="検索条件やフィルターを変更してください。"
              />
            ) : (
              <>
                {filteredApiaries.map(apiary => (
                  <section key={apiary.id} aria-label={apiary.name}>
                    <div className={styles.apiaryHeader}>
                      <span className={styles.apiaryName}>{apiary.name}</span>
                      <span className={styles.apiaryCount}>{apiary.colonies.length}群</span>
                    </div>
                    <div className={styles.grid}>
                      {apiary.colonies.map(colony => (
                        <ColonyCard
                          key={colony.id}
                          colony={colony}
                          onClick={onColonyClick}
                        />
                      ))}
                    </div>
                  </section>
                ))}
                <CompositionLegend />
              </>
            )}
          </>
        )}
      </main>
      {assigning && (
        <AssignApiarySheet
          onClose={() => { setAssigning(false); setReloadKey(k => k + 1) }}
          onAssigned={() => { setAssigning(false); setApiaryTab('all'); setReloadKey(k => k + 1) }}
        />
      )}

      <BottomNav activeTab={activeTab} onTabChange={onTabChange ?? (() => {})} />
    </div>
  )
}
