import {
  Flag,
  Heart,
  Lightbulb,
  PawPrint,
  Plane,
  Puzzle,
  Shapes,
  Smile,
  Trophy,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import { EmojiCategoryButton } from './EmojiCategoryButton'
import { Button } from '../../../../shared/components/button'

const categoryIcons: Record<string, LucideIcon> = {
  'smileys-emotion': Smile,
  'people-body': UsersRound,
  component: Puzzle,
  'animals-nature': PawPrint,
  'food-drink': Heart,
  'travel-places': Plane,
  activities: Trophy,
  objects: Lightbulb,
  symbols: Shapes,
  flags: Flag,
}

interface EmojiCategoryPickerProps {
  categories: string[]
  activeCategory: string | undefined
  onSelectCategory: (category: string) => void
  onClose: () => void
}

export function EmojiCategoryPicker({
  categories,
  activeCategory,
  onSelectCategory,
  onClose,
}: EmojiCategoryPickerProps) {
  return (
    <div className="mb-1 flex items-center">
      <div
        className="flex min-w-0 flex-1 gap-1 overflow-x-auto justify-between"
        role="group"
        aria-label="Категорії емодзі"
      >
        {categories.map((category) => {
          const Icon = categoryIcons[category] ?? Shapes

          return (
            <EmojiCategoryButton
              key={category}
              category={category}
              icon={Icon}
              isSelected={activeCategory === category}
              onSelect={onSelectCategory}
            />
          )
        })}
      </div>
      <Button
        type="button"
        variant="ghost"
        className="w-8 shrink-0 text-black"
        aria-label="Закрити вибір емодзі"
        onClick={onClose}
      >
        ✕
      </Button>
    </div>
  )
}
