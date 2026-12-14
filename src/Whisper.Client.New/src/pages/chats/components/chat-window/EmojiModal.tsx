import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import agent from '../../../../shared/api/agent'
import { queryKeys } from '../../../../shared/api/queryKeys'
import type { EmojiDto } from '../../types/emoji'
import { EmojiCategoryPicker } from './EmojiCategoryPicker'
import { EmojiResults } from './EmojiResults'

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
        <EmojiCategoryPicker
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={setSelectedCategory}
          onClose={() => onSelect('')}
        />
        <EmojiResults
          isLoading={emojiQuery.isPending}
          hasError={emojiQuery.isError}
          activeCategory={activeCategory}
          categories={categories}
          emojis={categoryEmojis}
          onSelect={onSelect}
        />
      </div>
    </section>
  )
}
