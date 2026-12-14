import { Button } from '../../../../shared/components/button'
import type { EmojiDto } from '../../types/emoji'
import { ScrollArea } from 'radix-ui'

interface EmojiResultsProps {
  activeCategory: string | undefined
  categories: string[]
  emojis: EmojiDto[]
  onSelect: (emoji: string) => void
  isLoading: boolean
  hasError: boolean
}

export function EmojiResults({
  activeCategory,
  categories,
  emojis,
  onSelect,
  isLoading,
  hasError,
}: EmojiResultsProps) {
  if (isLoading) {
    return (
      <p className="w-full mx-2 my-3 text-left text-xs text-gray-400">
        Loading emoji...
      </p>
    )
  }

  if (hasError) {
    return (
      <div className="w-full mx-2 my-3">
        <h3 className="text-left text-xl font-bold text-black mb-1">
          Service unavailable
        </h3>
        <p className="text-left text-xs text-gray-400">
          Data from emoji-api is unavailable. Check your internet connection or
          try later.
        </p>
      </div>
    )
  }

  if (categories.length === 0 || !activeCategory) {
    return (
      <p className="w-full mx-2 my-3 text-left text-xs text-gray-400">
        Emojis are not available.
      </p>
    )
  }

  return (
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
              {emojis.map((emoji) => (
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
  )
}
