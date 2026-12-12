import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import agent from '../../../shared/api/agent'
import { queryKeys } from '../../../shared/api/queryKeys'
import { Button } from '../../../shared/components/button'
import type { EmojiDto } from '../types/emoji'
import { ScrollArea } from 'radix-ui'
import { Input } from '../../../shared/components/input'

export const EmojiModal = ({
  isOpen,
  onSelect,
}: {
  isOpen: boolean
  onSelect: (emoji: string) => void
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const normalizedQuery = submittedQuery.trim()
  const emojiQuery = useQuery({
    queryKey: normalizedQuery
      ? queryKeys.emojis.search(normalizedQuery)
      : queryKeys.emojis.all,
    queryFn: ({ signal }) =>
      normalizedQuery
        ? agent.Emojis.getBySearch(normalizedQuery, signal)
        : agent.Emojis.getAll(signal),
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

  if (!isOpen) return null

  return (
    <div className="flex w-[524px] flex-wrap bg-white/85 border-2 border-[#338B97]/80 rounded-xl p-1">
      {emojiQuery.isPending ? (
        <p className="w-full mx-2 my-3 text-left text-xs text-gray-400">
          Loading emojis...
        </p>
      ) : Object.keys(emojis).length == 0 ? (
        <div className="w-full mx-2 my-3">
          <h3 className="text-left text-xl font-bold text-black mb-1">
            Service offline
          </h3>
          <p className=" text-left text-xs text-gray-400">
            Дані від emoji-api недоступні. Перевірте з'єднання або спробуйте
            пізніше.
          </p>
        </div>
      ) : (
        <div className="w-full">
          <div className="mb-1 flex">
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
              }}
              onKeyDown={(e) => {
                if (e.key == 'Enter') setSubmittedQuery(searchQuery)
              }}
              placeholder="Search..."
              className="border-[#338B97] m-[2px] mr-1"
            />
            <Button
              variant="ghost"
              className="w-8 text-black"
              onClick={() => {
                onSelect('')
              }}
            >
              ✕
            </Button>
          </div>
          <ScrollArea.Root>
            <ScrollArea.Viewport className="h-80 w-[100%]">
              <div className="flex flex-wrap w-full">
                {Object.entries(emojis).map(([groupName, emojiList]) => {
                  return (
                    <div key={groupName} className="mb-2 h-auto w-full">
                      <h3 className="text-left text-lg">
                        {groupName.charAt(0).toUpperCase() +
                          groupName.slice(1).replace('-', ' ')}
                      </h3>
                      <hr className="border-1 border-[#338B97]" />
                      <div className="flex flex-wrap">
                        {emojiList.map((emoj) => {
                          return (
                            <Button
                              key={emoj.character}
                              type="button"
                              onClick={() => onSelect(emoj.character)}
                              className="max-w-[32px] min-h-[20px] max-h-[32px] min-h-[20px] justify-center items-center bg-transparent"
                            >
                              <p className="text-lg">{emoj.character}</p>
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar
              className="ScrollAreaScrollbar"
              orientation="vertical"
            >
              <ScrollArea.Thumb />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </div>
      )}
    </div>
  )
}
