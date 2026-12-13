import { memo, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import agent from '../../../../shared/api/agent'
import { queryKeys } from '../../../../shared/api/queryKeys'
import { Button } from '../../../../shared/components/button'
import type { EmojiDto } from '../../types/emoji'
import { ScrollArea } from 'radix-ui'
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

const EmojiCategoryButton = memo(function EmojiCategoryButton({
  category,
  icon: Icon,
  isSelected,
  onSelect,
}: {
  category: string
  icon: LucideIcon
  isSelected: boolean
  onSelect: (category: string) => void
}) {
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

export const EmojiModal = ({
  isOpen,
  onSelect,
}: {
  isOpen: boolean
  onSelect: (emoji: string) => void
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const emojiQuery = useQuery({
    queryKey: queryKeys.emojis.all,
    queryFn: ({ signal }) => agent.Emojis.getAll(signal),
    enabled: isOpen,
    staleTime: 60 * 60_000,
  })
  const emojis = useMemo(() => {
    const grouped: Record<string, EmojiDto[]> = {}
    for (const emoji of emojiQuery.data ?? []) {
      const groupName = emoji.group
      if (!grouped[groupName]) grouped[groupName] = []
      grouped[groupName].push(emoji)
    }
    return grouped
  }, [emojiQuery.data])
  const categories = Object.keys(emojis)
  const activeCategory =
    selectedCategory && emojis[selectedCategory]
      ? selectedCategory
      : categories[0]
  const categoryEmojis = activeCategory ? emojis[activeCategory] : []

  if (!isOpen) return null

  return (
    <section
      aria-label="Вибір емодзі"
      className="flex w-[524px] flex-wrap bg-white/85 border-2 border-[#338B97]/80 rounded-xl p-1"
    >
      <div className="w-full">
        <div className="mb-1 flex items-center">
          <div
            className="flex min-w-0 flex-1 gap-1 overflow-x-auto justify-between"
            role="group"
            aria-label="Категорії емодзі"
          >
            {categories.map((category) => {
              const Icon = categoryIcons[category] ?? Shapes
              const isSelected = activeCategory === category

              return (
                <EmojiCategoryButton
                  key={category}
                  category={category}
                  icon={Icon}
                  isSelected={isSelected}
                  onSelect={setSelectedCategory}
                />
              )
            })}
          </div>
          <Button
            type="button"
            variant="ghost"
            className="w-8 shrink-0 text-black"
            aria-label="Закрити вибір емодзі"
            onClick={() => onSelect('')}
          >
            ✕
          </Button>
        </div>
        {emojiQuery.isPending ? (
          <p className="w-full mx-2 my-3 text-left text-xs text-gray-400">
            Loading emoji...
          </p>
        ) : emojiQuery.isError ? (
          <div className="w-full mx-2 my-3">
            <h3 className="text-left text-xl font-bold text-black mb-1">
              Service unavailable
            </h3>
            <p className="text-left text-xs text-gray-400">
              Data from emoji-api is unavailable. Check your internet connection
              or try later.
            </p>
          </div>
        ) : categories.length === 0 ? (
          <p className="w-full mx-2 my-3 text-left text-xs text-gray-400">
            Emojis are not available.
          </p>
        ) : (
          <ScrollArea.Root>
            <ScrollArea.Viewport className="h-80 w-[100%]">
              <div className="flex flex-wrap w-full">
                <div className="mb-2 h-auto w-full">
                  <h3 className="text-left text-lg">
                    {activeCategory.charAt(0).toUpperCase() +
                      activeCategory.slice(1).replace('-', ' ')}
                  </h3>
                  <hr className="border-1 border-[#338B97]" />
                  <div className="flex flex-wrap">
                    {categoryEmojis.map((emoji) => (
                      <Button
                        key={emoji.character}
                        type="button"
                        onClick={() => onSelect(emoji.character)}
                        aria-label={`Вибрати емодзі ${emoji.character}`}
                        className="max-w-[32px] min-h-[20px] max-h-[32px] min-h-[20px] justify-center items-center bg-transparent"
                      >
                        <span className="text-lg">{emoji.character}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar
              className="ScrollAreaScrollbar"
              orientation="vertical"
            >
              <ScrollArea.Thumb />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        )}
      </div>
    </section>
  )
}
