import { CheckCircle2, Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Droplets, Moon, Sun, Wind, XCircle } from 'lucide-react'
import type { WeatherData } from './mockData'
import styles from './WeatherCard.module.css'

const X_LABELS = ['0時', '6時', '12時', '18時', '24時']
const X_IDXS   = [0, 6, 12, 18, 24]

interface SparklineProps {
  values: number[]
}

function Sparkline({ values }: SparklineProps) {
  if (values.length < 2) return null
  const W = 260
  const H = 52
  const PAD_T = 6
  const PAD_B = 4
  // axis snaps to 5°C steps so the three labels are always distinct
  const min = Math.floor(Math.min(...values) / 5) * 5
  const max = Math.max(Math.ceil(Math.max(...values) / 5) * 5, min + 5)
  const range = max - min

  const toY = (v: number) =>
    PAD_T + ((max - v) / range) * (H - PAD_T - PAD_B)
  const toX = (i: number) => (i / (values.length - 1)) * W

  const pts = values.map((v, i) => [toX(i), toY(v)] as [number, number])
  const linePath = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const fillPath = linePath + ` L${W},${H} L0,${H} Z`

  const yLabels = [max, (max + min) / 2, min]

  return (
    <div className={styles.sparkRoot}>
      {/* Y軸 */}
      <div className={styles.yAxis} aria-hidden>
        {yLabels.map(v => (
          <span key={v} className={styles.yLabel}>{v}</span>
        ))}
      </div>

      <div className={styles.sparkBody}>
        <p className={styles.sparkTitle}>今日の気温（℃）</p>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className={styles.sparkSvg}
          aria-hidden
        >
          <defs>
            <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={fillPath} fill="url(#sparkFill)" />
          <path
            d={linePath}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* 折れ線上のドット */}
          {X_IDXS.map(idx => (
            <circle
              key={idx}
              cx={toX(idx).toFixed(1)}
              cy={toY(values[idx]).toFixed(1)}
              r="3"
              fill="var(--color-primary)"
            />
          ))}
        </svg>

        {/* X軸ラベル */}
        <div className={styles.xAxis} aria-hidden>
          {X_IDXS.map((idx, i) => (
            <span
              key={idx}
              className={styles.xLabel}
              style={{ left: `${(idx / (values.length - 1)) * 100}%` }}
            >
              {X_LABELS[i]}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

/** WMO weather codes as returned by Open-Meteo */
function weatherIcon(code = 0, isDay = true) {
  if (code >= 95) return { Icon: CloudLightning, label: '雷雨' }
  if (code >= 85) return { Icon: CloudSnow, label: '雪' }
  if (code >= 80) return { Icon: CloudRain, label: 'にわか雨' }
  if (code >= 71) return { Icon: CloudSnow, label: '雪' }
  if (code >= 61) return { Icon: CloudRain, label: '雨' }
  if (code >= 51) return { Icon: CloudDrizzle, label: '霧雨' }
  if (code >= 45) return { Icon: CloudFog, label: '霧' }
  if (code === 3) return { Icon: Cloud, label: 'くもり' }
  if (code === 2) return { Icon: isDay ? CloudSun : Cloud, label: 'くもり時々晴れ' }
  return { Icon: isDay ? Sun : Moon, label: '晴れ' }
}

interface WeatherCardProps {
  data: WeatherData | null
}

export function WeatherCard({ data }: WeatherCardProps) {
  if (!data) {
    return (
      <div className={styles.card}>
        <div className={styles.header}>
          <span className={styles.cardTitle}>内検コンディション</span>
          <span className={styles.fetchTime}>未取得</span>
        </div>
        <div className={styles.tempRow}>
          <div className={styles.tempBlock}>
            <Sun className={styles.weatherEmoji} size={32} aria-hidden />
            <span className={styles.tempVal}>—</span>
          </div>
          <div className={styles.metaBlock}>
            <div className={styles.metaItem}>
              <Droplets className={styles.metaEmoji} size={16} aria-hidden />
              <span className={styles.metaKey}>湿度</span>
              <span className={styles.metaVal}>—</span>
            </div>
            <div className={styles.metaItem}>
              <Wind className={styles.metaEmoji} size={16} aria-hidden />
              <span className={styles.metaKey}>風速</span>
              <span className={styles.metaVal}>—</span>
            </div>
          </div>
        </div>
      </div>
    )
  }
  const { tempC, humidity, windMs, tempHistory, inspectable, inspectReason, fetchedAt } = data
  const sky = weatherIcon(data.weatherCode, data.isDay)
  return (
    <div className={styles.card}>
      {/* ヘッダー行 */}
      <div className={styles.header}>
        <span className={styles.cardTitle}>内検コンディション</span>
        <span className={styles.fetchTime}>今日 {fetchedAt} 時点</span>
      </div>

      {/* 気温 + メタ情報 */}
      <div className={styles.tempRow}>
        <div className={styles.tempBlock}>
          <sky.Icon className={styles.weatherEmoji} size={32} role="img" aria-label={sky.label} />
          <span className={styles.tempVal}>{tempC.toFixed(1)}</span>
          <span className={styles.tempUnit}>°C</span>
        </div>
        <div className={styles.metaBlock}>
          <div className={styles.metaItem}>
            <Droplets className={styles.metaEmoji} size={16} aria-hidden />
            <span className={styles.metaKey}>湿度</span>
            <span className={styles.metaVal}>{humidity}%</span>
          </div>
          <div className={styles.metaItem}>
            <Wind className={styles.metaEmoji} size={16} aria-hidden />
            <span className={styles.metaKey}>風速</span>
            <span className={styles.metaVal}>{windMs.toFixed(1)} m/s</span>
          </div>
        </div>

        {/* 内検可否バッジ（カタログ：グラフ右上に重なる位置） */}
        <div
          className={inspectable ? styles.inspOk : styles.inspNg}
          role="status"
        >
          {inspectable
            ? <><CheckCircle2 size={13} aria-hidden /> 内検に適しています</>
            : <><XCircle size={13} aria-hidden /> {inspectReason ?? '内検不可'}</>
          }
        </div>
      </div>

      {/* スパークライン */}
      <Sparkline values={tempHistory} />
      <a className={styles.credit} href="https://open-meteo.com/" target="_blank" rel="noreferrer">
        天気データ: Open-Meteo.com
      </a>
    </div>
  )
}
