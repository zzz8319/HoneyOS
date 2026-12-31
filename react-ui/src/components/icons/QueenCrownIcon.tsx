import { Crown as CrownGlyph } from 'lucide-react'
interface Props {
  size?: number
  color?: string
  className?: string
}

export function QueenCrownIcon({ size = 24, color = 'currentColor', className }: Props) {
  return (
    <CrownGlyph size={size} color={color} className={className} aria-hidden />
  )
}
