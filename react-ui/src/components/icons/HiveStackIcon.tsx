import { Warehouse as WarehouseGlyph } from 'lucide-react'
interface Props {
  size?: number
  color?: string
  className?: string
}

/* Front-facing stacked hive boxes (Langstroth): lid + 3 supers + bottom board */
export function HiveStackIcon({ size = 24, color = 'currentColor', className }: Props) {
  return (
    <WarehouseGlyph size={size} color={color} className={className} aria-hidden />
  )
}
