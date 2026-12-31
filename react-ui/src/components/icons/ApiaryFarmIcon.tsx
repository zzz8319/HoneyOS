import { Warehouse as WarehouseGlyph } from 'lucide-react'
interface Props {
  size?: number
  color?: string
  className?: string
}

/* Apiary / beehive-barn icon: peaked roof + 3-stack hive boxes */
export function ApiaryFarmIcon({ size = 22, color = 'currentColor', className }: Props) {
  return (
    <WarehouseGlyph size={size} color={color} className={className} aria-hidden />
  )
}
