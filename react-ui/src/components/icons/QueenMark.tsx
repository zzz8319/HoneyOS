import { Crown as CrownGlyph } from 'lucide-react'
interface Props {
  size?: number
  color?: string
  className?: string
}

export function QueenMark({ size = 22, color = '#3D4551', className }: Props) {
  return (
    <CrownGlyph size={size} color={color} className={className} aria-hidden />
  )
}
