import { Bug as BugGlyph } from 'lucide-react'
interface Props {
  size?: number
  color?: string
  className?: string
}

export function HiveBeeMark({ size = 22, color = '#3D4551', className }: Props) {
  return (
    <BugGlyph size={size} color={color} className={className} aria-hidden />
  )
}
