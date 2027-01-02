import { apiaryCoords, fetchWeather } from '../../lib/weather'
import type { WeatherData } from './mockData'
import { Inbox as InboxGlyph, TriangleAlert as TriangleAlertGlyph } from 'lucide-react'
import { useState, useEffect } from 'react'
import { ClipboardCheck } from 'lucide-react'
import { AppHeader, BottomNav, EmptyState, ErrorBanner } from '../../components'
import type { TabId } from '../../components'
import { TodayList } from './TodayList'
import { buildTodayList, type TodayItem } from './todayData'
import { WeatherCard } from './WeatherCard'
import { ColonySummaryCard } from './ColonySummaryCard'
import { WeeklyStatsCard } from './WeeklyStatsCard'
import type { DashboardData } from './mockData'
import { buildDashboardData } from './dashboardData'
import styles from './DashboardScreen.module.css'

export type DashboardViewState = 'normal' | 'empty' | 'loading' | 'error' | 'offline'

interface DashboardScreenProps {
  viewState?: DashboardViewState
  activeTab?: TabId
  onTabChange?: (tab: TabId) => void
  onStartInspection?: () => void
  onNotifClick?: () => void
  onColonyDetail?: (colonyId: string) => void
  onOpenWork?: () => void
  onMethodClick?: () => void
  onAddColony?: () => void
}

export function DashboardScreen({
  viewState = 'normal',
  activeTab = 'home',
  onTabChange,
  onStartInspection,
  onNotifClick,
  onColonyDetail,
  onOpenWork,
  onMethodClick,
  onAddColony,
}: DashboardScreenProps) {
  const [dashData, setDashData] = useState<DashboardData | null>(null)
  const [dataError, setDataError] = useState(false)

  const [todayItems, setTodayItems] = useState<TodayItem[]>([])
  const [liveWeather, setLiveWeather] = useState<WeatherData | null>(null)

  useEffect(() => {
    if (viewState !== 'normal') return
    const db = window.HoneyDB
    if (!db?.loadColonies) {
      Promise.resolve().then(() => setDataError(true))
      return
    }
    const loaders: Promise<unknown>[] = [db.loadFarms(), db.loadColonies(), db.loadInspRecords()]
    if (db.loadWorkRecords) loaders.push(db.loadWorkRecords())
    let cancelled = false
    Promise.all(loaders)
      .then(([farms, colonies, inspRecords, workRecords]) => {
        if (cancelled) return
        setDataError(false)
        const coords = apiaryCoords(farms as unknown[])
        if (coords) {
          // weather is optional: on failure the card stays "未取得"
          fetchWeather(coords)
            .then(w => { if (!cancelled) setLiveWeather(w) })
            .catch(() => {})
        }
        // tasks are optional here: the colony list still works without them
        const now = new Date()
        const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-')
        Promise.resolve(db.loadTasks?.() ?? [])
          .catch(() => [])
          .then(tasks => {
            if (!cancelled) setTodayItems(buildTodayList(colonies as unknown[], inspRecords as unknown[], tasks as unknown[], today))
          })
        setDashData(buildDashboardData(
          farms as unknown[],
          colonies as unknown[],
          inspRecords as unknown[],
          (workRecords ?? []) as unknown[],
        ))
      })
      .catch(() => {
        if (!cancelled) setDataError(true)
      })
    return () => { cancelled = true }
  }, [viewState])

  const farmName = dashData?.farmName ?? ''
  const weather = liveWeather ?? dashData?.weather
  const colonies = dashData?.colonies
  const weekly = dashData?.weekly

  return (
    <div className="app-shell">
      <AppHeader
        farmName={farmName}
        notifCount={0}
        onNotifClick={onNotifClick}
      />

      {viewState === 'error' && (
        <ErrorBanner
          message="データの取得に失敗しました。再度お試しください。"
          severity="critical"
        />
      )}
      {viewState === 'offline' && (
        <ErrorBanner
          message="オフラインです。最終同期: —"
          severity="minor"
        />
      )}
      {viewState === 'normal' && dataError && (
        <ErrorBanner
          message="データの取得に失敗しました。再度お試しください。"
          severity="critical"
        />
      )}

      <main className={styles.content} aria-label="ダッシュボード">
        {viewState === 'loading' && (
          <div className={styles.loadingWrap} aria-busy aria-label="読み込み中">
            {/* WeatherCard スケルトン */}
            <div className={styles.skelCard}>
              <div className={styles.skelHeader} />
              <div className={styles.skelTempRow}>
                <div className={styles.skelTempVal} />
                <div className={styles.skelMeta} />
                <div className={styles.skelBadge} />
              </div>
              <div className={styles.skelSparkline} />
            </div>
            {/* ColonySummaryCard スケルトン */}
            <div className={styles.skelCard}>
              <div className={styles.skelHeader} />
              <div className={styles.skelSummaryRow}>
                <div className={styles.skelAvg} />
                <div className={styles.skelCount} />
              </div>
              <div className={styles.skelChart} />
            </div>
            {/* WeeklyStatsCard スケルトン */}
            <div className={styles.skelCard}>
              <div className={styles.skelHeader} />
              <div className={styles.skelStatsRow}>
                <div className={styles.skelStatBlock} />
                <div className={styles.skelStatBlock} />
              </div>
              <div className={styles.skelBar} />
            </div>
          </div>
        )}

        {viewState === 'empty' && (
          <EmptyState
            icon={InboxGlyph}
            title="蜂群がまだありません"
            description="最初の蜂群を追加して内検記録を始めましょう。"
            actionLabel="＋ 蜂群を追加"
            onAction={onAddColony}
          />
        )}

        {viewState === 'normal' && !dashData && !dataError && (
          <div className={styles.loadingWrap} aria-busy aria-label="読み込み中">
            <div className={styles.skelCard}>
              <div className={styles.skelHeader} />
              <div className={styles.skelTempRow}>
                <div className={styles.skelTempVal} />
                <div className={styles.skelMeta} />
                <div className={styles.skelBadge} />
              </div>
              <div className={styles.skelSparkline} />
            </div>
            <div className={styles.skelCard}>
              <div className={styles.skelHeader} />
              <div className={styles.skelSummaryRow}>
                <div className={styles.skelAvg} />
                <div className={styles.skelCount} />
              </div>
              <div className={styles.skelChart} />
            </div>
            <div className={styles.skelCard}>
              <div className={styles.skelHeader} />
              <div className={styles.skelStatsRow}>
                <div className={styles.skelStatBlock} />
                <div className={styles.skelStatBlock} />
              </div>
              <div className={styles.skelBar} />
            </div>
          </div>
        )}

        {(viewState === 'normal' || viewState === 'offline') && dashData && (
          <>
            {colonies!.total > 0 && (
              <section aria-label="今日見るべき蜂群">
                <TodayList items={todayItems} onColony={onColonyDetail} onTask={onOpenWork} />
              </section>
            )}
            <section aria-label="内検コンディション">
              <WeatherCard data={weather ?? null} />
            </section>
            <section aria-label="蜂群の強さ">
              <ColonySummaryCard data={colonies!} onMethodClick={onMethodClick} />
            </section>
            <section aria-label="今週の統計">
              <WeeklyStatsCard data={weekly!} />
            </section>
          </>
        )}

        {viewState === 'error' && (
          <EmptyState
            icon={TriangleAlertGlyph}
            title="データを読み込めません"
            description="ネットワーク接続を確認してから再試行してください。"
            actionLabel="再読み込み"
            onAction={() => window.location.reload()}
          />
        )}
      </main>

      {viewState !== 'empty' && viewState !== 'error' && (
        <div className={viewState === 'loading' ? styles.ctaBarHidden : styles.ctaBar}>
          <button
            className={styles.fab}
            aria-label="内検を始める"
            aria-hidden={viewState === 'loading'}
            tabIndex={viewState === 'loading' ? -1 : 0}
            onClick={onStartInspection}
            disabled={viewState === 'loading'}
          >
            <ClipboardCheck size={18} aria-hidden />
            内検を始める
          </button>
        </div>
      )}

      <BottomNav activeTab={activeTab} onTabChange={onTabChange ?? (() => {})} />
    </div>
  )
}
