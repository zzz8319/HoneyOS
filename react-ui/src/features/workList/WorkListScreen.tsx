import { useState, useEffect } from 'react'
import {
  Search,
  Calendar,
  List,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  Plus,
  Check,
  WifiOff,
  ClipboardList,
  AlertCircle,
} from 'lucide-react'
import { BottomNav } from '../../components'
import type { TabId } from '../../components'
import type { WorkListViewState, WorkTask, TaskIconType } from './types'
import { mapTask, toTaskStatus } from './taskMapper'
import styles from './WorkListScreen.module.css'

interface Props {
  viewState: WorkListViewState
  onTabChange?: (tab: TabId) => void
  onAddTask?: () => void
  onTaskClick?: (id: string) => void
}

const WEEK_DAYS = ['月', '火', '水', '木', '金', '土', '日']

function toIso(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
}

const DOT_COLORS: Partial<Record<WorkTask['status'], string>> = {
  overdue: '#DC2626', today: '#D97706', tomorrow: '#16A34A', upcoming: '#16A34A',
}

// ── Category icons (inline SVG, no emoji) ──────────────────────

function IconInspection({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#B47D0E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <line x1="8" y1="8" x2="16" y2="8" />
      <line x1="8" y1="12" x2="16" y2="12" />
      <line x1="8" y1="16" x2="12" y2="16" />
    </svg>
  )
}

function IconThermometer({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
    </svg>
  )
}

function IconFeeding({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#B47D0E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3h8l1 7H7L8 3z" />
      <rect x="7" y="10" width="10" height="9" rx="1" />
      <line x1="12" y1="10" x2="12" y2="19" />
    </svg>
  )
}

function IconSprout({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22v-8" />
      <path d="M12 14C12 8 7 5 3 6c0 4 3 8 9 8z" />
      <path d="M12 14c0-6 5-9 9-8 0 4-3 8-9 8z" />
    </svg>
  )
}

function IconTool({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  )
}

function CategoryIcon({ iconType }: { iconType: TaskIconType }) {
  switch (iconType) {
    case 'inspection':   return <div className={`${styles.iconCircle} ${styles.iconCircleAmber}`}><IconInspection /></div>
    case 'thermometer':  return <div className={`${styles.iconCircle} ${styles.iconCircleRed}`}><IconThermometer /></div>
    case 'feeding':      return <div className={`${styles.iconCircle} ${styles.iconCircleAmber}`}><IconFeeding /></div>
    case 'sprout':       return <div className={`${styles.iconCircle} ${styles.iconCircleGreen}`}><IconSprout /></div>
    case 'tool':         return <div className={`${styles.iconCircle} ${styles.iconCirclePurple}`}><IconTool /></div>
  }
}

function DeadlineTag({ status, dueDate }: { status: WorkTask['status']; dueDate: string }) {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const days = Math.round((new Date(dueDate).setHours(0, 0, 0, 0) - today.getTime()) / 86400000)
  switch (status) {
    case 'overdue':   return <span className={`${styles.deadlineTag} ${styles.deadlineOverdue}`}>期限切れ{-days}日</span>
    case 'today':     return <span className={`${styles.deadlineTag} ${styles.deadlineToday}`}>今日</span>
    case 'tomorrow':  return <span className={`${styles.deadlineTag} ${styles.deadlineTomorrow}`}>明日</span>
    case 'upcoming':  return Number.isNaN(days) ? null : <span className={`${styles.deadlineTag} ${styles.deadlineUpcoming}`}>{days}日後</span>
    default:          return null
  }
}

function CheckButton({
  checked,
  loading,
  onClick,
}: {
  checked: boolean
  loading: boolean
  onClick: () => void
}) {
  return (
    <button
      className={styles.checkWrap}
      onClick={(e) => { e.stopPropagation(); onClick() }}
      aria-label={checked ? '未完了に戻す' : '完了にする'}
    >
      <span className={`${styles.checkCircle} ${checked ? styles.checkCircleChecked : ''}`}>
        {loading
          ? <span className={styles.spinnerSmall} />
          : checked
            ? <Check size={11} color="#fff" strokeWidth={3} />
            : null}
      </span>
    </button>
  )
}

function TaskRow({
  task,
  onToggle,
  loading,
}: {
  task: WorkTask
  onToggle: (id: string) => void
  loading: boolean
}) {
  const completed = task.status === 'completed'
  return (
    <div className={`${styles.taskRow} ${completed ? styles.taskRowCompleted : ''}`}>
      <CheckButton checked={completed} loading={loading} onClick={() => onToggle(task.id)} />
      <CategoryIcon iconType={task.iconType} />
      <div className={styles.rowBody}>
        <span className={`${styles.rowTitle} ${completed ? styles.rowTitleCompleted : ''}`}>{task.title}</span>
        <div className={styles.rowTagRow}>
          <span className={styles.rowTag}>{task.tag}</span>
          {task.note && <span className={styles.rowNote}>{task.note}</span>}
        </div>
      </div>
      <DeadlineTag status={task.status} dueDate={task.dueDate} />
    </div>
  )
}

function CalendarGrid({ month, selectedDate, taskDates, onSelect }: {
  month: Date
  selectedDate: string | null
  taskDates: Set<string>
  onSelect: (iso: string) => void
}) {
  const startOffset = (month.getDay() + 6) % 7 // Monday-first
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells: (string | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => toIso(addDays(month, i))),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  return (
    <div className={styles.calendarGrid}>
      <div className={styles.calendarWeekHeader}>
        {WEEK_DAYS.map(d => <div key={d} className={styles.calendarWeekDay}>{d}</div>)}
      </div>
      <div className={styles.calendarDays}>
        {cells.map((iso, i) => (
          <button
            key={i}
            className={`${styles.calendarDay} ${iso !== null && iso === selectedDate ? styles.calendarDayActive : ''} ${iso === null ? styles.calendarDayOtherMonth : ''}`}
            onClick={() => iso && onSelect(iso)}
            disabled={iso === null}
          >
            {iso ? Number(iso.slice(8)) : ''}
            {iso !== null && taskDates.has(iso) && <span className={styles.calendarDayDot} />}
          </button>
        ))}
      </div>
    </div>
  )
}

function Header({ onSearch }: { onSearch?: () => void }) {
  return (
    <div className={styles.header}>
      <div className={styles.headerRow}>
        <span className={styles.headerTitle}>作業</span>
        {onSearch && (
          <button className={styles.iconBtn} aria-label="検索" onClick={onSearch}>
            <Search size={20} />
          </button>
        )}
      </div>
    </div>
  )
}

export function WorkListScreen({ viewState, onTabChange, onAddTask }: Props) {
  const isCalendarInit = viewState === 'calendar-view'
  const [view, setView] = useState<'list' | 'calendar'>(isCalendarInit ? 'calendar' : 'list')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [weekStart, setWeekStart] = useState(() => {
    const now = new Date()
    return addDays(now, -((now.getDay() + 6) % 7))
  })
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState(viewState === 'overdue-filtered' ? 'overdue' : 'open')
  const [tagFilter, setTagFilter] = useState('')
  const [sortBy, setSortBy] = useState<'due' | 'title'>('due')
  const [completedOpen, setCompletedOpen] = useState(viewState === 'completed-expanded')
  const [updatingId, setUpdatingId] = useState<string | null>(
    viewState === 'updating-completion' ? 'task-2' : null,
  )
  const [overrides, setOverrides] = useState<Map<string, boolean>>(new Map())
  const [dbTasks, setDbTasks] = useState<WorkTask[] | null>(null)

  useEffect(() => {
    if (viewState === 'loading' || viewState === 'error' || viewState === 'offline-no-cache') return
    const db = window.HoneyDB
    if (!db?.loadTasks) return
    let cancelled = false
    db.loadTasks().then(raw => {
      if (cancelled) return
      setDbTasks((raw as Record<string, unknown>[]).map(mapTask))
    }).catch(() => { if (!cancelled) setDbTasks([]) })
    return () => { cancelled = true }
  }, [viewState])

  const handleToggle = async (id: string) => {
    if (updatingId) return
    setUpdatingId(id)
    try {
      const db = window.HoneyDB
      const raw = dbTasks?.find(t => t.id === id)
      const done = overrides.get(id) ?? raw?.status === 'completed'
      if (done) await db?.updateTask?.(id, { isCompleted: false, completedAt: null })
      else await db?.completeTask?.(id)
      setOverrides(prev => new Map(prev).set(id, !done))
    } catch {
      // keep current state on failure
    } finally {
      setUpdatingId(null)
    }
  }

  const noop = () => {}

  // ── Full-screen states ──────────────────────────────────────
  if (viewState === 'loading') {
    return (
      <div className={styles.stateScreen}>
        <Header />
        <div className={styles.stateBody}>
          <div className={styles.spinner} />
          <p className={styles.stateDesc}>作業データを読み込み中…</p>
        </div>
        <BottomNav activeTab="work" onTabChange={onTabChange ?? noop} />
      </div>
    )
  }

  if (viewState === 'error') {
    return (
      <div className={styles.stateScreen}>
        <Header />
        <div className={styles.stateBody}>
          <AlertCircle size={40} className={styles.stateIcon} />
          <p className={styles.stateTitle}>読み込みに失敗しました</p>
          <p className={styles.stateDesc}>ネットワーク接続を確認してから再試行してください。</p>
          <button className={styles.retryBtn} onClick={() => window.location.reload()}>再試行</button>
        </div>
        <BottomNav activeTab="work" onTabChange={onTabChange ?? noop} />
      </div>
    )
  }

  if (viewState === 'offline-no-cache') {
    return (
      <div className={styles.stateScreen}>
        <Header />
        <div className={styles.stateBody}>
          <WifiOff size={40} className={styles.stateIcon} />
          <p className={styles.stateTitle}>オフラインです</p>
          <p className={styles.stateDesc}>表示できるキャッシュデータがありません。接続後に再読み込みしてください。</p>
        </div>
        <BottomNav activeTab="work" onTabChange={onTabChange ?? noop} />
      </div>
    )
  }

  if (viewState === 'empty') {
    return (
      <div className={styles.stateScreen}>
        <Header />
        <div className={styles.stateBody}>
          <ClipboardList size={40} className={styles.stateIcon} />
          <p className={styles.stateTitle}>作業がありません</p>
          <p className={styles.stateDesc}>「作業を追加」から新しい作業を登録してください。</p>
        </div>
        <button className={styles.fab} onClick={onAddTask}>
          <Plus size={16} />
          作業を追加
        </button>
        <BottomNav activeTab="work" onTabChange={onTabChange ?? noop} />
      </div>
    )
  }

  // ── Normal / filtered states ────────────────────────────────
  const tasks = (dbTasks ?? []).map(t => {
    const done = overrides.get(t.id)
    if (done === undefined) return t
    return { ...t, status: toTaskStatus(t.dueDate || undefined, done) }
  })

  const overdueCount = tasks.filter(t => t.status === 'overdue').length
  const isOverdueFilter = statusFilter === 'overdue'
  const isOffline = viewState === 'offline'

  const q = query.trim().toLowerCase()
  const visible = tasks
    .filter(t => !tagFilter || t.tag === tagFilter)
    .filter(t => !q || `${t.title} ${t.tag} ${t.note ?? ''}`.toLowerCase().includes(q))
    .filter(t => !selectedDate || t.dueDate.slice(0, 10) === selectedDate)
    .sort((a, b) => sortBy === 'title' ? a.title.localeCompare(b.title) : a.dueDate.localeCompare(b.dueDate))

  // A picked date shows everything due that day in one list
  const todayTasks = visible.filter(t => t.status !== 'completed' && (
    selectedDate ? true
      : isOverdueFilter ? t.status === 'overdue'
      : t.status === 'overdue' || t.status === 'today'
  ))

  const weekTasks = selectedDate || statusFilter !== 'open'
    ? []
    : visible.filter(t => t.status === 'tomorrow' || t.status === 'upcoming')

  const completedTasks = visible.filter(t => t.status === 'completed')

  const taskDates = new Set(tasks.filter(t => t.status !== 'completed').map(t => t.dueDate.slice(0, 10)))
  const tags = Array.from(new Set(tasks.map(t => t.tag).filter(Boolean)))
  const weekDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const toggleDate = (iso: string) => setSelectedDate(prev => (prev === iso ? null : iso))

  const sectionName = selectedDate
    ? `${Number(selectedDate.slice(5, 7))}月${Number(selectedDate.slice(8))}日`
    : isOverdueFilter ? '期限切れ' : '今日'
  const todaySectionLabel = `${sectionName}（${todayTasks.length}件）`

  return (
    <div className={styles.screen}>
      <Header onSearch={() => { setSearchOpen(o => !o); setQuery('') }} />
      {searchOpen && (
        <input
          type="search" autoFocus aria-label="作業を検索" placeholder="作業名・蜂群・メモを検索"
          value={query} onChange={e => setQuery(e.target.value)}
          style={{ margin: '8px 16px', padding: '8px 12px', font: 'inherit' }}
        />
      )}

      {/* Segment control */}
      <div className={styles.segmentRow}>
        <div className={styles.segmentControl}>
          <button
            className={`${styles.segmentBtn} ${view === 'calendar' ? styles.segmentBtnActive : ''}`}
            onClick={() => setView('calendar')}
          >
            <Calendar size={13} />
            カレンダー
          </button>
          <button
            className={`${styles.segmentBtn} ${view === 'list' ? styles.segmentBtnActive : ''}`}
            onClick={() => setView('list')}
          >
            <List size={13} />
            リスト
          </button>
        </div>
        <span className={styles.segmentLabel}>前回の表示を保持</span>
      </div>

      {/* Offline banner */}
      {isOffline && (
        <div className={styles.offlineBanner}>
          <WifiOff size={14} />
          オフラインです。キャッシュされたデータを表示しています。
        </div>
      )}

      {/* Calendar tab */}
      {view === 'calendar' ? (
        <>
          <div className={styles.calendarSection}>
          <div className={styles.monthRow}>
            <button className={styles.monthNavBtn} aria-label="前の月" onClick={() => setCalendarMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1))}><ChevronLeft size={16} /></button>
            <span className={styles.monthLabel}>{calendarMonth.getFullYear()}年{calendarMonth.getMonth() + 1}月</span>
            <button className={styles.monthNavBtn} aria-label="次の月" onClick={() => setCalendarMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1))}><ChevronRight size={16} /></button>
          </div>
          </div>
          <CalendarGrid month={calendarMonth} selectedDate={selectedDate} taskDates={taskDates} onSelect={toggleDate} />
        </>
      ) : (
        <>
          {/* Month header + date strip */}
          <div className={styles.calendarSection}>
            <div className={styles.monthRow}>
              <button className={styles.monthNavBtn} aria-label="前の週" onClick={() => setWeekStart(d => addDays(d, -7))}><ChevronLeft size={16} /></button>
              <span className={styles.monthLabel}>{weekStart.getFullYear()}年{weekStart.getMonth() + 1}月</span>
              <Calendar size={15} color="var(--color-text-secondary, #66707A)" />
              <button className={styles.monthNavBtn} aria-label="次の週" onClick={() => setWeekStart(d => addDays(d, 7))}><ChevronRight size={16} /></button>
            </div>
            <div className={styles.dateStrip}>
              {weekDates.map((d, i) => {
                const iso = toIso(d)
                const active = selectedDate ? iso === selectedDate : iso === toIso(new Date())
                return (
                  <button
                    key={iso}
                    className={`${styles.dateCell} ${active ? styles.dateCellActive : ''}`}
                    aria-pressed={iso === selectedDate}
                    onClick={() => toggleDate(iso)}
                  >
                    <span className={styles.dateDayName}>{WEEK_DAYS[i]}</span>
                    <span className={styles.dateNum}>{d.getDate()}</span>
                    <div className={styles.dateDots}>
                      {tasks.filter(t => t.status !== 'completed' && t.dueDate.slice(0, 10) === iso).slice(0, 3).map(t => (
                        <span key={t.id} className={styles.dateDot} style={{ background: DOT_COLORS[t.status] }} />
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Filter chips */}
          <div className={styles.filterRow}>
            <select className={`${styles.filterChip} ${isOverdueFilter ? styles.filterChipActive : ''}`} aria-label="状態" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="open">未完了</option>
              <option value="overdue">期限切れ</option>
            </select>
            <select className={styles.filterChip} aria-label="対象" value={tagFilter} onChange={e => setTagFilter(e.target.value)}>
              <option value="">すべての対象</option>
              {tags.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select className={styles.filterChip} aria-label="並び順" value={sortBy} onChange={e => setSortBy(e.target.value as 'due' | 'title')}>
              <option value="due">期限順</option>
              <option value="title">名前順</option>
            </select>
          </div>
        </>
      )}

      {/* Scrollable content */}
      <div className={styles.content}>
        {/* Overdue banner */}
        {!isOverdueFilter && overdueCount > 0 && (
          <button
            type="button" className={styles.overdueBanner} style={{ width: 'calc(100% - 24px)', font: 'inherit' }}
            onClick={() => { setSelectedDate(null); setStatusFilter('overdue') }}
          >
            <AlertTriangle size={16} className={styles.overdueIcon} />
            <span className={styles.overdueText}>期限切れ {overdueCount}件</span>
            <ChevronRight size={16} className={styles.overdueChevron} />
          </button>
        )}

        {/* Today / overdue section */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>{todaySectionLabel}</span>
          </div>
          <div className={styles.taskGroup}>
            {todayTasks.map(task => (
              <TaskRow
                key={task.id}
                task={task}
                onToggle={handleToggle}
                loading={updatingId === task.id}
              />
            ))}
          </div>
        </div>

        {/* This week section */}
        {weekTasks.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>今週（{weekTasks.length}件）</span>
            </div>
            <div className={styles.taskGroup}>
              {weekTasks.map(task => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={handleToggle}
                  loading={updatingId === task.id}
                />
              ))}
            </div>
          </div>
        )}

        {/* Completed section toggle */}
        <button className={styles.completedToggle} onClick={() => setCompletedOpen(o => !o)}>
          {completedOpen
            ? <ChevronDown size={14} color="var(--color-text-secondary, #66707A)" />
            : <ChevronRight size={14} color="var(--color-text-secondary, #66707A)" />}
          <span className={styles.completedToggleLabel}>完了済み {completedTasks.length}件</span>
        </button>

        {completedOpen && (
          <div className={styles.section} style={{ paddingTop: 0 }}>
            <div className={styles.taskGroup}>
              {completedTasks.map(task => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={handleToggle}
                  loading={updatingId === task.id}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* FAB */}
      <button className={styles.fab} onClick={onAddTask}>
        <Plus size={16} />
        作業を追加
      </button>

      <BottomNav activeTab="work" onTabChange={onTabChange ?? noop} />
    </div>
  )
}
