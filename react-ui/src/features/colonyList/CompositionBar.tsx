import type { Composition } from './mockData'
import { COMP_SEGMENTS } from './compositionConfig'
import styles from './CompositionBar.module.css'

interface CompositionBarProps {
  composition: Composition
}

export function CompositionBar({ composition }: CompositionBarProps) {
  // nothing recorded: do not show "0%" as if it had been measured
  if (composition.bee + composition.brood + composition.honey === 0) return null

  return (
    <>
    <span className={styles.bee} aria-hidden>蜂の量 {composition.bee}%</span>
    <div
      className={styles.bar}
      role="img"
      aria-label={`蜂の量${composition.bee}% 蜂児${composition.brood}% 貯蜜${composition.honey}% 花粉・空き${composition.empty}%`}
    >
      {COMP_SEGMENTS.map(({ key, color }) => (
        <div
          key={key}
          className={styles.segment}
          style={{ width: `${composition[key]}%`, background: color }}
        />
      ))}
    </div>
    </>
  )
}
