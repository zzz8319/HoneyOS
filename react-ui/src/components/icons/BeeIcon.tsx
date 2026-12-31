import { Bug as BugGlyph } from 'lucide-react'
interface Props {
  size?: number
  color?: string
  className?: string
}

export function BeeIcon({ size = 24, color = 'currentColor', className }: Props) {
  return (
    <BugGlyph size={size} color={color} className={className} aria-hidden />
  )
}
