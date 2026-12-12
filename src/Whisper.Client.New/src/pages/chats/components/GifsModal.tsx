import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { GifDto } from '../types/gif'
import agent from '../../../shared/api/agent'
import { queryKeys } from '../../../shared/api/queryKeys'
import { Button } from '../../../shared/components/button'
import { Input } from '../../../shared/components/input'
import { ScrollArea } from 'radix-ui'

export const GifsModal = ({
  isOpen,
  onSelect,
}: {
  isOpen: boolean
  onSelect: (gifLink: string) => void
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const normalizedQuery = submittedQuery.trim()
  const gifsQuery = useQuery({
    queryKey: normalizedQuery
      ? queryKeys.gifs.search(normalizedQuery)
      : queryKeys.gifs.trending,
    queryFn: ({ signal }) =>
      normalizedQuery
        ? agent.Gifs.getBySearch(normalizedQuery, signal)
        : agent.Gifs.getTrending(signal),
    enabled: isOpen,
    staleTime: 5 * 60_000,
  })
  const response = gifsQuery.data
  const gifs: GifDto[] = response?.result
    ? response.data.data.map((item) => item.file.sm.gif)
    : []

  if (!isOpen) return null

  return (
    <div className="flex w-[524px] flex-wrap bg-white/85 border-2 border-[#338B97]/80 rounded-xl p-1">
      {gifsQuery.isPending ? (
        <p className="w-full mx-2 my-3 text-left text-xs text-gray-400">
          Loading GIFs...
        </p>
      ) : gifs.length === 0 ? (
        <div className="w-full mx-2 my-3">
          <h3 className="text-left text-xl font-bold text-black mb-1">
            Service offline
          </h3>
          <p className=" text-left text-xs text-gray-400">
            Дані від api.klipy.com недоступні. Перевірте з'єднання або спробуйте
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
              <div className="flex w-full justify-between">
                <div className="w-[49.5%]">
                  {gifs
                    .filter((_, i) => i % 2 == 0)
                    .map((gif) => {
                      return (
                        <img
                          key={gif.url}
                          src={gif.url}
                          alt={gif.url}
                          className="w-full h-auto cursor-pointer mb-1 border-2 border-[#338B97]/80 rounded"
                          onClick={() => onSelect(gif.url)}
                        />
                      )
                    })}
                </div>
                <div className="w-[49.5%]">
                  {gifs
                    .filter((_, i) => i % 2 === 1)
                    .map((gif) => {
                      return (
                        <img
                          key={gif.url}
                          src={gif.url}
                          className="w-full cursor-pointer mb-1 border-2 border-[#338B97]/80 rounded"
                          onClick={() => onSelect(gif.url)}
                        />
                      )
                    })}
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
        </div>
      )}
    </div>
  )
}
