import { ComingSoon } from './components/ComingSoon'
import { useState, useEffect, useRef } from 'react'
import { DashboardScreen } from './features/dashboard'
import type { DashboardViewState } from './features/dashboard'
import { ColonySummaryScreen } from './features/colonyList'
import type { ColonyListViewState } from './features/colonyList'
import { ColonyDetailScreen } from './features/colonyDetail'
import type { ColonyDetailViewState } from './features/colonyDetail'
import { InspectionStartScreen } from './features/inspectionStart'
import type { InspectionStartViewState } from './features/inspectionStart'
import { InspectionRecordScreen } from './features/inspectionRecord'
import { INSPECTION_INTERVAL_DAYS } from './lib/colonyHealth'
import { addDays } from './lib/reminder'
import { estimateBees } from './lib/beeCount'
import { DraftStore } from './features/inspectionRecord/InspectionDraftStore'
import { draftKey } from './features/inspectionRecord/initialRecord'
import type { RecordViewState } from './features/inspectionRecord'
import { FrameViewerScreen } from './features/frameViewer'
import type { ViewerViewState } from './features/frameViewer'
import type { InspectionRecord } from './features/frameViewer/types'
import { AddStageScreen } from './features/addStage'
import { ApiaryMapScreen } from './features/apiaryMap'
import type { ApiaryMapViewState } from './features/apiaryMap'
import { InspectionCompleteScreen } from './features/inspectionComplete'
import type { CompleteViewState, InspectionCompleteData } from './features/inspectionComplete'
import { CameraImagesScreen } from './features/cameraImages'
import type { CameraViewState } from './features/cameraImages'
import { AiAnalysisScreen } from './features/aiAnalysis'
import type { AiAnalysisViewState } from './features/aiAnalysis'
import { AiDiagnosisScreen } from './features/aiDiagnosis'
import type { DiagnosisViewState } from './features/aiDiagnosis'
import { RecommendedWorkScreen } from './features/recommendedWork'
import type { RecommendedWorkState } from './features/recommendedWork'
import { WorkListScreen } from './features/workList'
import type { WorkListViewState } from './features/workList'
import { TaskCreateScreen } from './features/taskCreate'
import type { TaskCreateViewState } from './features/taskCreate'
import { WorkRecordScreen } from './features/workRecord'
import type { WorkRecordViewState } from './features/workRecord'
import { WorkHistoryScreen } from './features/workHistory'
import type { WorkHistoryViewState } from './features/workHistory'
import { ReportScreen } from './features/report'
import type { ReportViewState } from './features/report'
import { ColonyTrendScreen } from './features/colonyTrend'
import type { ColonyTrendViewState } from './features/colonyTrend'
import { ColonyComparisonScreen } from './features/colonyComparison'
import type { ColonyComparisonViewState } from './features/colonyComparison'
import { ColonyCreateScreen } from './features/colonyCreate'
import type { ColonyCreateViewState } from './features/colonyCreate'
import { ApiaryCreateScreen } from './features/apiaryCreate'
import type { ApiaryCreateViewState } from './features/apiaryCreate'
import { PasswordResetScreen } from './features/passwordReset'
import type { PasswordResetViewState } from './features/passwordReset'
import { LoginScreen } from './features/login'
import type { LoginViewState } from './features/login'
import { SignupScreen } from './features/signup'
import type { SignupViewState } from './features/signup'
import { OnboardingStep1Screen, OnboardingStep2Screen, OnboardingStep3Screen } from './features/onboarding'
import type { OnboardingStep1ViewState, OnboardingStep2ViewState, OnboardingStep3ViewState } from './features/onboarding'
import { NotificationCenterScreen } from './features/notifications'
import type { NotificationCenterViewState, NotificationItem } from './features/notifications'
import { SensorDetailScreen, SensorGraphScreen } from './features/sensors'
import type { SensorDetailViewState, SensorGraphViewState, GraphColony } from './features/sensors'
import { SettingsScreen } from './features/settings'
import type { SettingsViewState } from './features/settings'
import type { TabId } from './components'
import type { InspectionSession } from './features/inspectionRecord'
import { getDB } from './lib/db'
import type { AuthChangeEvent, AuthSession } from './lib/db'
import { getCachedDefaultInspectionMode } from './lib/inspectionMode'
import { resolveInitialAuthState, resolveAuthFromSession, shouldApplyGetSession, isPublicScreen } from './lib/auth'
import type { AuthState } from './lib/auth'
import styles from './App.module.css'

type ViewState = DashboardViewState | ColonyListViewState | ColonyDetailViewState | InspectionStartViewState | RecordViewState | ViewerViewState | ApiaryMapViewState | CompleteViewState | CameraViewState | AiAnalysisViewState | DiagnosisViewState | RecommendedWorkState | WorkListViewState | TaskCreateViewState | WorkRecordViewState | WorkHistoryViewState | ReportViewState | ColonyTrendViewState | ColonyComparisonViewState | ColonyCreateViewState | ApiaryCreateViewState | PasswordResetViewState | LoginViewState | SignupViewState | OnboardingStep1ViewState | OnboardingStep2ViewState | OnboardingStep3ViewState | NotificationCenterViewState | SensorDetailViewState | SensorGraphViewState | SettingsViewState

const STATES: { id: ViewState; label: string }[] = [
  { id: 'normal',  label: '通常' },
  { id: 'empty',   label: '空' },
  { id: 'loading', label: '読込' },
  { id: 'error',   label: 'エラー' },
  { id: 'offline', label: 'オフライン' },
]

const VALID_STATES: ViewState[] = ['normal', 'selected', 'empty', 'loading', 'error', 'offline', 'multi-stage', 'unsaved', 'saved', 'draft-restore', 'save-error', 'frame-selected', 'deselected', 'other-stage', 'history', 'other-apiary', 'nectar', 'alert', 'no-results', 'no-location', 'healthy', 'first-inspection', 'ai-analyzed', 'reminder-off', 'missing-record', 'none-selected', 'inspection-tab', 'auto-capture-tab', 'upload-error', 'camera-permission-denied', 'context-missing', 'no-images', 'max-images', 'targets-empty', 'loading-inspection', 'data-missing', 'request-pending', 'request-error', 'saving', 'offline-no-cache', 'multi-selected', 'creating-tasks', 'calendar-view', 'completed-expanded', 'overdue-filtered', 'updating-completion', 'normal-ai', 'normal-manual', 'validation-error', 'submitting', 'submit-error', 'colony-picker', 'date-picker', 'discard-dialog', 'normal-linked-top', 'normal-linked-bottom', 'normal-new', 'saving-draft', 'save-error', 'photo-upload-error', 'photo-added', 'discard-confirm', 'colony-selector', 'time-picker', 'filtered-feeding', 'filtered-apiary', 'filtered-colony', 'filtered-period', 'search-results', 'filter-menu', 'search-open', 'no-apiary', 'apiary-load-error', 'geolocation-denied', 'map-error', 'filled', 'sent', 'resend-cooldown', 'send-error', 'new-password', 'password-validation-error', 'password-updating', 'password-updated', 'password-visible', 'auth-error', 'remember-me-off', 'signup-error', 'confirmation-sent', 'location-selected', 'quantity-adjusted', 'colony-names-expanded', 'no-colony', 'unread-filter', 'inspection-filter', 'ai-filter', 'sensor-filter', 'all-read', 'long-content', 'offline-cached', 'high-temperature', 'all-normal', 'filter-open', 'refreshing', 'partial-error', 'stale-data',
  'normal-day', 'tooltip-active', 'metric-selector-open', 'week', 'month', 'custom-range', 'partial-data',
  'profile-edit', 'profile-saving', 'profile-error', 'notifications-disabled', 'unsynced-data', 'sync-error', 'logout-confirm', 'delete-confirm']
const VALID_TABS: TabId[] = ['home', 'farms', 'work', 'analytics', 'settings']

const IS_DEV = import.meta.env.DEV &&
  new URLSearchParams(window.location.search).get('devbar') !== '0'


function readParam<T extends string>(key: string, valid: T[], fallback: T): T {
  const p = new URLSearchParams(window.location.search).get(key)
  return (valid.includes(p as T) ? p : fallback) as T
}

const VALID_SCREENS = ['home', 'farms', 'colony-detail', 'inspection-start', 'inspection-record', 'frame-viewer', 'add-stage', 'apiary-map', 'inspection-complete', 'camera-images', 'ai-analysis', 'ai-diagnosis', 'recommended-work', 'work', 'task-create', 'work-record', 'work-history', 'report', 'colony-trend', 'colony-comparison', 'colony-create', 'apiary-create', 'password-reset', 'login', 'signup', 'onboarding-1', 'onboarding-2', 'onboarding-3', 'notification-center', 'sensor-detail', 'sensor-graph', 'settings'] as const
type Screen = typeof VALID_SCREENS[number]

const SAMPLE_ONLY_TITLES: Partial<Record<Screen, string>> = {
  'camera-images': 'カメラ画像', 'ai-analysis': 'AI解析', 'ai-diagnosis': 'AI診断',
  'recommended-work': 'おすすめの作業', 'sensor-detail': 'センサー', 'sensor-graph': 'センサーグラフ',
}

export default function App() {
  const [viewState, setViewState] = useState<ViewState>(() =>
    import.meta.env.DEV
      ? readParam('state', VALID_STATES, 'normal')
      : 'normal',
  )
  const [activeTab, setActiveTab] = useState<TabId>(() =>
    readParam('tab', VALID_TABS, 'home'),
  )
  const [screen, setScreen] = useState<Screen>(() =>
    readParam('screen', [...VALID_SCREENS], 'home'),
  )
  const [selectedColonyId, setSelectedColonyId] = useState<string | null>(() =>
    new URLSearchParams(window.location.search).get('colonyId'),
  )
  const [previousInspectionMode, setPreviousInspectionMode] = useState<'frame' | 'ratio' | undefined>(undefined)
  const [inspectionSession, setInspectionSession] = useState<InspectionSession | null>(null)
  const [inspectionTemperature, setInspectionTemperature] = useState<number | null>(null)
  const [completedInspData, setCompletedInspData] = useState<InspectionCompleteData | null>(null)
  const [addStageRecord, setAddStageRecord] = useState<InspectionRecord | null>(null)
  const [history, setHistory] = useState<Screen[]>([])
  const [newApiaryId, setNewApiaryId] = useState<string | null>(null)
  const [authState, setAuthState] = useState<AuthState>(() =>
    resolveInitialAuthState(import.meta.env.DEV),
  )
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [recoveryMode, setRecoveryMode] = useState(false)
  const authGenRef = useRef(0)

  // ── Onboarding state ─────────────────────────────────────────────────────
  // 'pending'   : haven't checked DB yet (also initial / after sign-out)
  // 'required'  : DB says onboarding_completed=false → show SCR-003
  // 'completed' : DB says onboarding_completed=true → normal routing
  // 'error'     : DB fetch failed → show error + retry
  type OnboardingState = 'pending' | 'required' | 'completed' | 'error'
  // In DEV mode, auth is bypassed and onboarding check is skipped.
  // Initialize to 'completed' so 602 dev visual tests can access ?screen= directly.
  const [onboardingState, setOnboardingState] = useState<OnboardingState>(() =>
    import.meta.env.DEV ? 'completed' : 'pending',
  )
  // Incremented by the retry button to re-trigger the onboarding check effect.
  const [onboardingRetryCount, setOnboardingRetryCount] = useState(0)

  function navigateTo(next: Screen) {
    setHistory(h => [...h, screen])
    setScreen(next)
  }

  function goBack() {
    setScreen(history[history.length - 1] ?? 'home')
    setHistory(history.slice(0, -1))
  }

  // These two values are set by app actions and must not leak into other screens
  function clearTransientState() {
    setViewState(v => (v === 'normal-manual' || v === 'save-error' ? 'normal' : v))
  }

  // Tabs live on the root screen, so switching tabs must also leave any sub screen
  function goTab(tab: TabId) {
    setActiveTab(tab)
    setHistory([])
    setScreen('home')
    clearTransientState()
  }

  async function handleOnboardingComplete() {
    const db = getDB()
    if (!db) throw new Error('DB not available')
    await db.updateUserPreferences({
      onboarding_completed: true,
      onboarding_completed_at: new Date().toISOString(),
    })
    setOnboardingState('completed')
    setScreen('home')
  }

  const taskCreateState = viewState as TaskCreateViewState
  const workRecordState = viewState as WorkRecordViewState
  const workListState = viewState as WorkListViewState
  const aiState       = viewState as AiAnalysisViewState
  const diagState     = viewState as DiagnosisViewState
  const recWorkState  = viewState as RecommendedWorkState
  const cameraState   = viewState as CameraViewState
  const dashState     = viewState as DashboardViewState
  const colonyState   = viewState as ColonyListViewState
  const detailState   = viewState as ColonyDetailViewState
  const inspState     = viewState as InspectionStartViewState
  const recordState   = viewState as RecordViewState
  const viewerState   = viewState as ViewerViewState
  const mapState      = viewState as ApiaryMapViewState
  const completeState    = viewState as CompleteViewState
  const workHistoryState = viewState as WorkHistoryViewState
  const reportState      = viewState as ReportViewState
  const trendState       = viewState as ColonyTrendViewState
  const compState        = viewState as ColonyComparisonViewState
  const createState      = viewState as ColonyCreateViewState
  const apiaryCreateState   = viewState as ApiaryCreateViewState
  const passwordResetState  = viewState as PasswordResetViewState
  const loginState          = viewState as LoginViewState
  const signupState         = viewState as SignupViewState
  const onboarding1State    = viewState as OnboardingStep1ViewState
  const onboarding2State    = viewState as OnboardingStep2ViewState
  const onboarding3State    = viewState as OnboardingStep3ViewState
  const notifState          = viewState as NotificationCenterViewState
  const sensorState         = viewState as SensorDetailViewState
  const sensorGraphState    = viewState as SensorGraphViewState
  const settingsState       = viewState as SettingsViewState
  const [sensorGraphColony, setSensorGraphColony] = useState<GraphColony | null>(null)
  // default_inspection_mode from user preferences — passed to InspectionRecordScreen as initialMode.
  // Priority: URL param (dev/test) → session-validated cache → DB fetch → 'frame'.
  // null = not yet resolved; SCR-012 only mounts after resolution (Approach A).
  //
  // Two-path resolution:
  //   Online path  : getSession() → validate same-user cache → getUserPreferences() → set mode
  //   Offline path : getDB() returns null → use any available cache (best-effort) → 'frame'
  const [defaultInspectionMode, setDefaultInspectionMode] = useState<'frame' | 'ratio' | null>(() => {
    const urlOverride = new URLSearchParams(window.location.search).get('initialMode')
    if (urlOverride === 'frame' || urlOverride === 'ratio') return urlOverride
    return null  // always resolve via async effect for correctness
  })

  useEffect(() => {
    if (defaultInspectionMode !== null) return
    if (authState !== 'authenticated') return
    let cancelled = false
    const toMode = (m: string | null | undefined): 'frame' | 'ratio' =>
      m === 'frame' || m === 'ratio' ? m : 'frame'

    async function resolve() {
      const db = getDB()

      if (!db) {
        // Offline / HoneyDB not loaded: use any same-user cache as best-effort, else 'frame'
        const raw = localStorage.getItem('honeyos_user_prefs')
        let cached: string | null = null
        try {
          if (raw) {
            const p = JSON.parse(raw) as { default_inspection_mode?: string }
            cached = p.default_inspection_mode ?? null
          }
        } catch { /* ignore */ }
        if (!cancelled) setDefaultInspectionMode(toMode(cached))
        return
      }

      try {
        // Use currentUserId from auth state (no extra getSession call needed)
        const fromCache = getCachedDefaultInspectionMode(currentUserId)
        if (fromCache !== null) {
          if (!cancelled) setDefaultInspectionMode(fromCache)
          return
        }
        // No valid same-user cache: fetch from DB
        const prefs = await db.getUserPreferences()
        if (!cancelled) setDefaultInspectionMode(toMode(prefs?.default_inspection_mode))
      } catch {
        if (!cancelled) setDefaultInspectionMode('frame')
      }
    }

    resolve()
    return () => { cancelled = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authState, currentUserId])

  // ── Onboarding check: runs after authenticated + userId known ────────────
  // Skipped in DEV (onboardingState initializes to 'completed').
  // Skipped during PASSWORD_RECOVERY (SCR-034 takes priority).
  // TOKEN_REFRESHED / USER_UPDATED do NOT re-run (not in dependency array).
  useEffect(() => {
    if (import.meta.env.DEV) return
    if (authState !== 'authenticated' || !currentUserId || recoveryMode) return

    const db = getDB()
    let cancelled = false

    async function checkOnboarding() {
      if (!db) {
        if (!cancelled) setOnboardingState('error')
        return
      }
      try {
        const prefs = await db.getUserPreferences()
        if (cancelled) return
        const completed = prefs?.onboarding_completed ?? false
        setOnboardingState(completed ? 'completed' : 'required')
      } catch {
        if (!cancelled) setOnboardingState('error')
      }
    }

    void checkOnboarding()
    return () => { cancelled = true }
  }, [authState, currentUserId, recoveryMode, onboardingRetryCount])

  // 起動時認証確認: checking状態を解決する
  // DEV → 初期状態で authenticated に設定済みのためスキップ
  // PROD → onAuthStateChange を購読してから getSession() を1回だけ呼ぶ
  useEffect(() => {
    if (import.meta.env.DEV) return

    let cancelled = false
    const gen = ++authGenRef.current

    function handleAuthEvent(event: AuthChangeEvent, session: AuthSession | null) {
      if (cancelled) return
      // auth event always supersedes a pending getSession
      ++authGenRef.current
      switch (event) {
        case 'SIGNED_IN':
        case 'INITIAL_SESSION':
          if (session?.user) {
            setAuthState('authenticated')
            setCurrentUserId(prev => {
              if (prev !== session.user!.id) {
                // New user: reset onboarding so check re-runs
                setOnboardingState('pending')
              }
              return session.user!.id
            })
            // Only navigate away from login if NOT in recovery mode
            setRecoveryMode(prev => {
              if (!prev) {
                setScreen(s => s === 'login' ? 'home' : s)
              }
              return prev
            })
          } else {
            setAuthState('unauthenticated')
            setScreen('login')
          }
          break
        case 'SIGNED_OUT':
          setAuthState('unauthenticated')
          setCurrentUserId(null)
          setRecoveryMode(false)
          setOnboardingState('pending')
          setScreen('login')
          break
        case 'TOKEN_REFRESHED':
        case 'USER_UPDATED':
          if (session?.user) {
            setCurrentUserId(session.user.id)
          }
          break
        case 'PASSWORD_RECOVERY':
          setRecoveryMode(true)
          setAuthState('authenticated')
          if (session?.user) {
            setCurrentUserId(session.user.id)
          }
          setScreen('password-reset')
          if (window.location.search.includes('auth=recovery') || window.location.hash.includes('access_token')) {
            window.history.replaceState({}, '', window.location.pathname)
          }
          break
      }
    }

    const db = getDB()
    if (!db) {
      void Promise.resolve().then(() => {
        if (!cancelled) {
          setAuthState('unauthenticated')
          setScreen('login')
        }
      })
      return () => { cancelled = true }
    }

    // Subscribe to auth state changes FIRST (before getSession)
    const unsubscribe = db.onAuthStateChange((event, session) => {
      handleAuthEvent(event, session)
    })

    // Then call getSession exactly once
    db.getSession().then((session) => {
      if (cancelled) return
      if (shouldApplyGetSession(gen, authGenRef.current)) {
        const next = resolveAuthFromSession(session)
        setAuthState(next)
        if (next === 'unauthenticated') setScreen('login')
        else {
          const userId = session?.user?.id ?? null
          setCurrentUserId(userId)
        }
      }
    }).catch(() => {
      if (cancelled || !shouldApplyGetSession(gen, authGenRef.current)) return
      setAuthState(resolveAuthFromSession(null, true))
      setScreen('login')
    })

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  function handleNotifNavigate(target: NotificationItem['navigateTo'], colonyId?: string) {
    if (target === 'inspection-start') {
      if (colonyId) setSelectedColonyId(colonyId)
      setScreen('inspection-start')
    } else if (target === 'ai-diagnosis') {
      setScreen('ai-diagnosis')
    } else if (target === 'colony-detail') {
      if (colonyId) setSelectedColonyId(colonyId)
      setScreen('colony-detail')
    }
    // system notifications stay on notification-center; null target stays too
  }

  // Auth gate: block protected screens until auth is confirmed
  if (authState === 'checking' && !isPublicScreen(screen)) {
    return <div data-testid="auth-checking" aria-busy="true" aria-label="認証確認中" />
  }

  // Onboarding gate (production only): block home and show spinner/error/onboarding
  // In DEV mode, onboardingState is always 'completed' (set by effect), so this is a no-op.
  if (authState === 'authenticated' && !recoveryMode && onboardingState === 'pending') {
    return <div data-testid="onboarding-checking" aria-busy="true" aria-label="オンボーディング確認中" style={{ minHeight: '100dvh' }} />
  }
  if (authState === 'authenticated' && !recoveryMode && onboardingState === 'error') {
    return (
      <div data-testid="onboarding-error" role="alert" style={{ padding: '2rem', textAlign: 'center' }}>
        <p>接続エラーが発生しました。再度お試しください。</p>
        <button onClick={() => { setOnboardingState('pending'); setOnboardingRetryCount(c => c + 1) }} style={{ marginTop: '1rem' }}>
          再試行
        </button>
      </div>
    )
  }

  return (
    <>
      {IS_DEV && (
        <div className={styles.devBar} role="toolbar" aria-label="表示状態切り替え（開発用）">
          {STATES.map(({ id, label }) => (
            <button
              key={id}
              className={viewState === id ? styles.devBtnActive : styles.devBtn}
              onClick={() => setViewState(id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Onboarding gate: show onboarding-1 when required (production only) */}
      {authState === 'authenticated' && !recoveryMode && onboardingState === 'required' ? (
        <OnboardingStep1Screen
          viewState={onboarding1State}
          onBack={() => setScreen('login')}
          onNext={() => setScreen('onboarding-2')}
          onSkip={() => setScreen('onboarding-2')}
        />
      ) : SAMPLE_ONLY_TITLES[screen] && !import.meta.env.DEV ? (
        <ComingSoon title={SAMPLE_ONLY_TITLES[screen]!} onBack={goBack} />
      ) : screen === 'sensor-graph' ? (
        <SensorGraphScreen
          viewState={sensorGraphState}
          colony={sensorGraphColony ?? undefined}
          onBack={goBack}
        />
      ) : screen === 'sensor-detail' ? (
        <SensorDetailScreen
          viewState={sensorState}
          onBack={goBack}
          onNavigateToGraph={(payload) => {
            setSensorGraphColony({ id: payload.colonyId, name: '', apiaryName: '' })
            navigateTo('sensor-graph')
          }}
        />
      ) : screen === 'notification-center' ? (
        <NotificationCenterScreen
          viewState={notifState}
          onBack={goBack}
          onNavigate={handleNotifNavigate}
        />
      ) : screen === 'onboarding-3' ? (
        <OnboardingStep3Screen
          viewState={onboarding3State}
          onBack={() => setScreen('onboarding-2')}
          onStartInspection={() => { setSelectedColonyId(null); setScreen('inspection-start') }}
          onDashboard={() => { setScreen('home'); setActiveTab('home') }}
          onAddApiary={() => navigateTo('apiary-create')}
          onAddColony={() => navigateTo('colony-create')}
          onComplete={import.meta.env.DEV ? undefined : handleOnboardingComplete}
        />
      ) : screen === 'onboarding-2' ? (
        <OnboardingStep2Screen
          viewState={onboarding2State}
          onBack={() => setScreen('onboarding-1')}
          onNext={() => setScreen('onboarding-3')}
          onSkip={() => setScreen('onboarding-3')}
        />
      ) : screen === 'onboarding-1' ? (
        <OnboardingStep1Screen
          viewState={onboarding1State}
          onBack={() => setScreen('signup')}
          onNext={() => setScreen('onboarding-2')}
          onSkip={() => setScreen('home')}
        />
      ) : screen === 'signup' ? (
        <SignupScreen
          viewState={signupState}
          onBack={() => setScreen('login')}
          onLogin={() => setScreen('login')}
        />
      ) : screen === 'login' ? (
        <LoginScreen
          viewState={loginState}
          onSuccess={() => { setAuthState('authenticated'); setScreen('home') }}
          onForgotPassword={() => setScreen('password-reset')}
          onRegister={() => setScreen('signup')}
        />
      ) : screen === 'password-reset' ? (
        <PasswordResetScreen
          viewState={passwordResetState}
          onBack={goBack}
          onSuccess={() => setScreen('home')}
          recoveryMode={recoveryMode}
          onRecoveryComplete={() => {
            setRecoveryMode(false)
            setAuthState('unauthenticated')
            setCurrentUserId(null)
            setOnboardingState('pending')
            setScreen('login')
          }}
          onCancel={() => {
            setRecoveryMode(false)
            setAuthState('unauthenticated')
            setCurrentUserId(null)
            setOnboardingState('pending')
            setScreen('login')
          }}
        />
      ) : screen === 'apiary-create' ? (
        <ApiaryCreateScreen
          viewState={apiaryCreateState}
          onBack={goBack}
          onSuccess={(apiary) => {
            if (history[history.length - 1] === 'colony-create' && apiary.id) {
              setNewApiaryId(String(apiary.id))
            }
            goBack()
          }}
        />
      ) : screen === 'colony-create' ? (
        <ColonyCreateScreen
          viewState={createState}
          onBack={goBack}
          onSuccess={(id) => { setSelectedColonyId(id); setScreen('colony-detail') }}
          onAddApiary={() => navigateTo('apiary-create')}
          newApiaryId={newApiaryId}
          onNewApiaryConsumed={() => setNewApiaryId(null)}
        />
      ) : screen === 'colony-comparison' ? (
        <ColonyComparisonScreen
          viewState={compState}
          activeTab={activeTab}
          onTabChange={goTab}
          onColonyDetail={(id) => { setSelectedColonyId(id); setScreen('colony-detail') }}
        />
      ) : screen === 'colony-trend' ? (
        <ColonyTrendScreen
          viewState={trendState}
          activeTab={activeTab}
          onTabChange={goTab}
          onColonyDetail={(id) => { setSelectedColonyId(id); setScreen('colony-detail') }}
          onInspectionHistory={(id) => { setSelectedColonyId(id); setScreen('colony-detail') }}
          onColonyComparison={() => setScreen('colony-comparison')}
          onCreateColony={() => navigateTo('colony-create')}
          onStartInspection={() => { setSelectedColonyId(null); setScreen('inspection-start') }}
        />
      ) : screen === 'report' ? (
        <ReportScreen
          viewState={reportState}
          onBack={goBack}
          onViewHistory={() => navigateTo('work-history')}
          onAddRecord={() => navigateTo('work-record')}
          onTabChange={goTab}
        />
      ) : screen === 'work-history' ? (
        <WorkHistoryScreen
          viewState={workHistoryState}
          onBack={goBack}
          onAddRecord={() => navigateTo('work-record')}
          onAnalyze={() => navigateTo('report')}
          onTabChange={goTab}
        />
      ) : screen === 'work-record' ? (
        <WorkRecordScreen
          viewState={workRecordState}
          onBack={goBack}
          onSuccess={() => goTab('work')}
        />
      ) : screen === 'task-create' ? (
        <TaskCreateScreen
          viewState={taskCreateState}
          onBack={() => { clearTransientState(); goBack() }}
          onSuccess={() => goTab('work')}
        />
      ) : screen === 'work' ? (
        <WorkListScreen
          viewState={workListState}
          onTabChange={goTab}
          onAddTask={() => { navigateTo('task-create'); setViewState('normal-manual') }}
        />
      ) : screen === 'recommended-work' ? (
        <RecommendedWorkScreen
          viewState={recWorkState}
          onBack={() => setScreen('ai-diagnosis')}
          onAddToTask={() => navigateTo('task-create')}
          onRecord={() => navigateTo('work-record')}
          onCreateTasks={() => navigateTo('task-create')}
        />
      ) : screen === 'ai-diagnosis' ? (
        <AiDiagnosisScreen
          viewState={diagState}
          onBack={() => setScreen('ai-analysis')}
          onViewRecommendations={() => setScreen('recommended-work')}
          onReanalyze={() => setScreen('ai-analysis')}
          onReturnToRecord={() => setScreen('inspection-record')}
        />
      ) : screen === 'ai-analysis' ? (
        <AiAnalysisScreen
          viewState={aiState}
          onBack={() => setScreen('camera-images')}
          onAnalysisComplete={() => setScreen('ai-diagnosis')}
        />
      ) : screen === 'camera-images' ? (
        <CameraImagesScreen
          viewState={cameraState}
          onBack={() => setScreen('inspection-record')}
          onAnalyze={() => setScreen('ai-analysis')}
        />
      ) : screen === 'inspection-complete' ? (
        <InspectionCompleteScreen
          viewState={completeState}
          data={completedInspData ?? undefined}
          onNextColony={() => { setSelectedColonyId(null); setScreen('inspection-start') }}
          onAddNote={() => navigateTo('work-record')}
          onDashboard={() => { setScreen('home'); setActiveTab('home') }}
          onEdit={() => setScreen('inspection-record')}
          onAiAnalyze={() => navigateTo('ai-analysis')}
        />
      ) : screen === 'apiary-map' ? (
        <ApiaryMapScreen
          viewState={mapState}
          onBack={() => { setScreen('home'); setActiveTab('farms') }}
          onViewColonyList={() => { setScreen('home'); setActiveTab('farms') }}
          onTabChange={goTab}
        />
      ) : screen === 'add-stage' && addStageRecord ? (
        <AddStageScreen
          record={addStageRecord}
          onBack={() => setScreen('frame-viewer')}
          onSave={() => setScreen('frame-viewer')}
        />
      ) : screen === 'frame-viewer' ? (
        <FrameViewerScreen
          viewState={viewerState}
          onBack={() => setScreen('inspection-record')}
          onEdit={() => setScreen('inspection-record')}
          onAddStage={(record) => { setAddStageRecord(record); setScreen('add-stage') }}
        />
      ) : screen === 'inspection-record' && defaultInspectionMode !== null ? (
        <InspectionRecordScreen
          viewState={recordState}
          session={inspectionSession ?? undefined}
          previousMode={previousInspectionMode}
          initialMode={defaultInspectionMode}
          onBack={() => { clearTransientState(); setScreen('inspection-start') }}
          onReselect={() => setScreen('inspection-start')}
          onSave={async ({ stages, queenStatus, effectiveMode }) => {
            const db = window.HoneyDB
            type Frame = { bee: number; brood: number; honey: number }
            const frames = stages.flatMap(s =>
              (s.frames as Array<Frame | null>).filter((f): f is Frame => f !== null)
            )
            const now = new Date()
            const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

            if (db?.saveInspRecord && inspectionSession) {
              try {
                await db.saveInspRecord({
                  colony: inspectionSession.colonyId,
                  date: inspectionSession.inspDate,
                  time,
                  weather: inspectionSession.weather,
                  frames,
                  countMode: effectiveMode,
                  queenStatus,
                  queenPresent: queenStatus !== null,
                  beesTotal: frames.reduce((s, f) => s + f.bee, 0),
                  temperature: inspectionTemperature,
                })
                DraftStore.clear(draftKey(inspectionSession.colonyId))
              } catch (e) {
                console.error('saveInspRecord failed', e)
                throw e // the record screen shows the message
              }
            }

            // Build completion summary for SCR-015
            if (inspectionSession) {
              const filled = frames.filter(f => f.bee + f.brood + f.honey > 0)
              const n = filled.length || 1
              const avgBee   = Math.round(filled.reduce((s, f) => s + f.bee, 0) / n)
              const avgBrood = Math.round(filled.reduce((s, f) => s + f.brood, 0) / n)
              const avgHoney = Math.round(filled.reduce((s, f) => s + f.honey, 0) / n)
              const score    = Math.round(avgBee * 0.6 + avgBrood * 0.4)
              const totalFrames = stages.reduce((s, st) => s + (st.frames as unknown[]).length, 0)
              // Suggest next inspection 14 days out
              const d = new Date(inspectionSession.inspDate)
              const next = new Date(d.getTime() + INSPECTION_INTERVAL_DAYS * 86400000)
              const DOW = ['日', '月', '火', '水', '木', '金', '土']
              const suggestedDate = `${next.getFullYear()}年${next.getMonth()+1}月${next.getDate()}日（${DOW[next.getDay()]}）`
              const inspDateFormatted = (() => {
                const dd = new Date(inspectionSession.inspDate)
                return isNaN(dd.getTime()) ? inspectionSession.inspDate
                  : `${dd.getFullYear()}年${dd.getMonth()+1}月${dd.getDate()}日（${DOW[dd.getDay()]}）`
              })()
              setCompletedInspData({
                inspectionId: `insp-${inspectionSession.inspDate}-${inspectionSession.colonyId}`,
                colonyId: inspectionSession.colonyId,
                colonyLabel: inspectionSession.colonyLabel,
                apiaryName: inspectionSession.apiaryName,
                inspDate: inspDateFormatted,
                weather: inspectionSession.weather,
                tempCelsius: inspectionTemperature,
                queenStatus: (queenStatus as 'laying' | 'unconfirmed' | 'concern') ?? 'unconfirmed',
                estimatedBeeCount: estimateBees(frames),
                strengthScore: score,
                stageSummary: { stageCount: stages.length, totalFrames, recordedFrames: filled.length },
                previousInspDate: null,
                comparison: [
                  { key: 'bee',      label: '蜂量',   current: avgBee,   previous: null, unit: '%' },
                  { key: 'brood',    label: '育児量', current: avgBrood, previous: null, unit: '%' },
                  { key: 'honey',    label: '貯蜜量', current: avgHoney, previous: null, unit: '%' },
                  { key: 'strength', label: '簡易強さ', current: score,  previous: null, unit: '' },
                ],
                aiDiagnosis: null,
                nextInspection: { daysBefore: 1, suggestedDate, userDate: null, dateIso: addDays(inspectionSession.inspDate, INSPECTION_INTERVAL_DAYS) },
              })
            }
            setScreen('inspection-complete')
          }}
        />
      ) : screen === 'inspection-record' ? (
        <div aria-busy="true" aria-label="設定を読み込み中" data-testid="pref-loading" />
      ) : screen === 'inspection-start' ? (
        <InspectionStartScreen
          viewState={inspState}
          initialColonyId={selectedColonyId ?? undefined}
          onClose={() => {
            if (selectedColonyId) { setScreen('colony-detail') }
            else { setScreen('home'); setActiveTab('home') }
          }}
          onStart={({ colonyId, colonyLabel, apiaryName, statusLabel, inspDate, weather, temperature, previousMode }) => {
            setPreviousInspectionMode(previousMode)
            setInspectionSession({ colonyId, colonyLabel, apiaryName, statusLabel, inspDate, weather })
            setInspectionTemperature(temperature)
            setSelectedColonyId(colonyId)
            setScreen('inspection-record')
          }}
        />
      ) : screen === 'settings' ? (
        <SettingsScreen
          viewState={settingsState}
          activeTab="settings"
          onTabChange={goTab}
          onColonyCreate={() => navigateTo('colony-create')}
          onApiaryCreate={() => navigateTo('apiary-create')}
          onPasswordReset={() => navigateTo('password-reset')}
          onLogout={() => { setAuthState('unauthenticated'); setScreen('login') }}
          onDeleteAccount={() => {
            setAuthState('unauthenticated')
            setCurrentUserId(null)
            setScreen('login')
            setOnboardingState('pending')
          }}
        />
      ) : screen === 'colony-detail' ? (
        <ColonyDetailScreen
          colonyId={selectedColonyId ?? undefined}
          viewState={detailState}
          onBack={() => { setScreen('home'); setActiveTab('farms') }}
          onStartInspection={(id) => { setSelectedColonyId(id); setScreen('inspection-start') }}
          onSensorDetail={(id) => { setSelectedColonyId(id); navigateTo('sensor-detail') }}
          onFrameViewer={(id) => { setSelectedColonyId(id); navigateTo('frame-viewer') }}
          onInspectionHistory={(id) => { setSelectedColonyId(id); navigateTo('frame-viewer') }}
          onWorkHistory={(id) => { setSelectedColonyId(id); navigateTo('work-history') }}
          onCameraImages={(id) => { setSelectedColonyId(id); navigateTo('camera-images') }}
          onAiDiagnosis={(id) => { setSelectedColonyId(id); navigateTo('ai-diagnosis') }}
        />
      ) : (
        <>
          {activeTab === 'home' && (
            <DashboardScreen
              viewState={dashState}
              activeTab={activeTab}
              onTabChange={goTab}
              onStartInspection={() => { setSelectedColonyId(null); setScreen('inspection-start') }}
              onNotifClick={() => navigateTo('notification-center')}
              onAddColony={() => navigateTo('colony-create')}
              onMethodClick={() => alert('蜂群の強さは、直近の内検の枠平均から「蜂量×0.6＋育児量×0.4」で計算した簡易指標です。')}
              onColonyDetail={(id) => { setSelectedColonyId(id); navigateTo('colony-detail') }}
              onOpenWork={() => goTab('work')}
            />
          )}

          {activeTab === 'farms' && (
            <ColonySummaryScreen
              viewState={colonyState}
              activeTab={activeTab}
              onTabChange={goTab}
              onNotifClick={() => navigateTo('notification-center')}
              onColonyClick={(id) => { setSelectedColonyId(id); setScreen('colony-detail') }}
              onAddColony={() => { navigateTo('colony-create') }}
              onOpenMap={() => navigateTo('apiary-map')}
            />
          )}

          {activeTab === 'analytics' && (
            <ReportScreen
              viewState={reportState}
              onBack={() => goTab('home')}
              onViewHistory={() => navigateTo('work-history')}
              onAddRecord={() => navigateTo('work-record')}
              onTabChange={goTab}
            />
          )}

          {activeTab === 'work' && (
            <WorkListScreen
              viewState={workListState}
              onTabChange={goTab}
              onAddTask={() => { navigateTo('task-create'); setViewState('normal-manual') }}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsScreen
              viewState={settingsState}
              activeTab={activeTab}
              onTabChange={goTab}
              onColonyCreate={() => navigateTo('colony-create')}
              onApiaryCreate={() => navigateTo('apiary-create')}
              onPasswordReset={() => navigateTo('password-reset')}
              onLogout={() => { setAuthState('unauthenticated'); setScreen('login') }}
              onDeleteAccount={() => {
                setAuthState('unauthenticated')
                setCurrentUserId(null)
                setScreen('login')
                setOnboardingState('pending')
              }}
            />
          )}
        </>
      )}
    </>
  )
}
