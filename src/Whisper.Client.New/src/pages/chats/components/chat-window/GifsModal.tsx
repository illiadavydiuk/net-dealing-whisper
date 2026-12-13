import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { GifDto } from '../../types/gif'
import agent from '../../../../shared/api/agent'
import { queryKeys } from '../../../../shared/api/queryKeys'
import { Button } from '../../../../shared/components/button'
import { Input } from '../../../../shared/components/input'
import { ScrollArea } from 'radix-ui'

export const GifsModal = ({
  isOpen,
  onSelect,
}: {
  isOpen: boolean
  onSelect: (gifLink: string) => void
}) => {
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [visibleGifCount, setVisibleGifCount] = useState(20)
  const viewportRef = useRef<HTMLDivElement>(null)
  const loadMoreRef = useRef<HTMLDivElement>(null)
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

  useEffect(() => {
    const viewport = viewportRef.current
    const loadMoreTarget = loadMoreRef.current
    if (
      !isOpen ||
      !viewport ||
      !loadMoreTarget ||
      visibleGifCount >= gifs.length
    ) {
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisibleGifCount((count) => Math.min(count + 20, gifs.length))
        }
      },
      { root: viewport },
    )
    observer.observe(loadMoreTarget)
    return () => observer.disconnect()
  }, [gifs.length, isOpen, visibleGifCount])

  if (!isOpen) return null

  return (
    <section
      aria-label="Вибір GIF"
      className="flex w-[524px] flex-wrap bg-white/85 border-2 border-[#338B97]/80 rounded-xl p-1"
    >
      <div className="w-full">
        <div className="mb-1 flex">
          <search className="min-w-0 flex-1">
            <label className="sr-only" htmlFor="gif-search">
              Пошук GIF
            </label>
            <Input
              id="gif-search"
              type="search"
              defaultValue=""
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  e.preventDefault()
                  setVisibleGifCount(20)
                  setSubmittedQuery(e.currentTarget.value)
                }
              }}
              placeholder="Search in Klipy"
              className="border-[#338B97] m-[2px] mr-1"
            />
          </search>
          <Button
            type="button"
            variant="ghost"
            className="w-8 text-black"
            aria-label="Закрити вибір GIF"
            onClick={() => onSelect('')}
          >
            ✕
          </Button>
        </div>
        {gifsQuery.isPending ? (
          <p className="w-full mx-2 my-3 text-left text-xs text-gray-400">
            Loading GIFs...
          </p>
        ) : gifsQuery.isError || !response?.result ? (
          <div className="w-full mx-2 my-3">
            <h3 className="text-left text-xl font-bold text-black mb-1">
              Service unavailable
            </h3>
            <p className="text-left text-xs text-gray-400">
              Data from api.klipy.com is unavailable. Check your connection or
              try again later.
            </p>
          </div>
        ) : gifs.length === 0 ? (
          <p className="w-full mx-2 my-3 text-left text-xs text-gray-400">
            No GIFs found.
          </p>
        ) : (
          <ScrollArea.Root>
            <ScrollArea.Viewport ref={viewportRef} className="h-80 w-[100%]">
              <div className="flex w-full justify-between">
                <div className="w-[49.5%]">
                  {gifs
                    .slice(0, visibleGifCount)
                    .filter((_, i) => i % 2 === 0)
                    .map((gif, index) => (
                      <button
                        key={gif.url}
                        type="button"
                        aria-label={`Вибрати GIF ${index * 2 + 1}`}
                        onClick={() => onSelect(gif.url)}
                        className="mb-1 block w-full"
                      >
                        <img
                          src={gif.url}
                          alt=""
                          className="w-full h-auto border-2 border-[#338B97]/80 rounded"
                        />
                      </button>
                    ))}
                </div>
                <div className="w-[49.5%]">
                  {gifs
                    .slice(0, visibleGifCount)
                    .filter((_, i) => i % 2 === 1)
                    .map((gif, index) => (
                      <button
                        key={gif.url}
                        type="button"
                        aria-label={`Вибрати GIF ${index * 2 + 2}`}
                        onClick={() => onSelect(gif.url)}
                        className="mb-1 block w-full"
                      >
                        <img
                          src={gif.url}
                          alt=""
                          className="w-full border-2 border-[#338B97]/80 rounded"
                        />
                      </button>
                    ))}
                </div>
              </div>
              {visibleGifCount < gifs.length && (
                <div ref={loadMoreRef} className="h-px w-full" aria-hidden />
              )}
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
