import { useEffect, useState } from 'react'
import { safeApiaryName } from '../../lib/farmName'
import styles from './AssignApiarySheet.module.css'

interface Farm { id: string | number; name: unknown }
interface Colony { id: string; name: string; farmId: string | number | null; sortOrder?: number; colonyType?: string | null }

interface Props {
  onClose: () => void
  onAssigned: () => void
}

export function AssignApiarySheet({ onClose, onAssigned }: Props) {
  const [farms, setFarms] = useState<Farm[]>([])
  const [colonies, setColonies] = useState<Colony[]>([])
  const [farmId, setFarmId] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const db = window.HoneyDB
    Promise.all([db?.loadFarms(), db?.loadColonies()])
      .then(([f, c]) => {
        if (cancelled) return
        const farmList = (f ?? []) as Farm[]
        const list = (c ?? []) as Colony[]
        setFarms(farmList)
        setColonies(list)
        if (farmList.length === 1) setFarmId(String(farmList[0].id))
        const known = new Set(farmList.map(x => String(x.id)))
        setSelected(new Set(list.filter(x => !known.has(String(x.farmId))).map(x => x.id)))
        setLoading(false)
      })
      .catch(() => { if (!cancelled) { setError('読み込めませんでした。'); setLoading(false) } })
    return () => { cancelled = true }
  }, [])

  const farmName = (id: Colony['farmId']) => {
    const farm = farms.find(f => String(f.id) === String(id))
    return farm ? safeApiaryName(farm.name) : '未設定'
  }

  const toggle = (id: string) => setSelected(prev => {
    const next = new Set(prev)
    if (!next.delete(id)) next.add(id)
    return next
  })

  const save = async () => {
    const farm = farms.find(f => String(f.id) === farmId)
    const db = window.HoneyDB
    if (!farm || !db?.saveColony) return
    setSaving(true)
    setError('')
    try {
      for (const c of colonies.filter(x => selected.has(x.id))) {
        await db.saveColony(c.id, c.name, c.sortOrder ?? 0, { farmId: String(farm.id), colonyType: c.colonyType ?? undefined })
      }
      onAssigned()
    } catch (e) {
      setError(`保存できませんでした。（${(e as { message?: string }).message ?? '不明なエラー'}）`)
      setSaving(false)
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-label="養蜂場に割り当て">
        <div className={styles.head}>
          <h2 className={styles.title}>養蜂場に割り当て</h2>
          <button type="button" className={styles.close} onClick={onClose} disabled={saving}>閉じる</button>
        </div>
        <label className={styles.field}>
          割り当て先
          <select value={farmId} onChange={e => setFarmId(e.target.value)}>
            <option value="">選んでください</option>
            {farms.map(f => <option key={f.id} value={String(f.id)}>{safeApiaryName(f.name)}</option>)}
          </select>
        </label>
        {!loading && farms.length === 0 && <p>養蜂場がありません。先に養蜂場を登録してください。</p>}
        <div className={styles.bulk}>
          <button type="button" onClick={() => setSelected(new Set(colonies.map(c => c.id)))}>すべて選択</button>
          <button type="button" onClick={() => setSelected(new Set())}>選択を解除</button>
        </div>
        <ul className={styles.list}>
          {colonies.map(c => (
            <li key={c.id}>
              <label className={styles.item}>
                <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggle(c.id)} />
                <span className={styles.name}>{c.name}</span>
                <span className={styles.current}>{farmName(c.farmId)}</span>
              </label>
            </li>
          ))}
        </ul>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button type="button" className={styles.save} onClick={save} disabled={!farmId || selected.size === 0 || saving}>
          {saving ? '保存中...' : `${selected.size}群を割り当てる`}
        </button>
      </div>
    </div>
  )
}
