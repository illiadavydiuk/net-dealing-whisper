import { memo } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Button } from '../../../../shared/components/button'

interface EmojiCategoryButtonProps {
  category: string
  icon: LucideIcon
  isSelected: boolean
  onSelect: (category: string) => void
}

export const EmojiCategoryButton = memo(function EmojiCategoryButton({
  category,
  icon: Icon,
  isSelected,
  onSelect,
}: EmojiCategoryButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      aria-pressed={isSelected}
      aria-label={`Категорія емодзі: ${category}`}
      onClick={() => onSelect(category)}
      className={`shrink-0 ${
        isSelected
          ? 'bg-[#348F96] text-white hover:bg-[#2D6BA3] hover:text-white'
          : 'text-[#348F96] hover:text-[#2D6BA3]'
      }`}
    >
      <Icon aria-hidden="true" />
    </Button>
  )
})
