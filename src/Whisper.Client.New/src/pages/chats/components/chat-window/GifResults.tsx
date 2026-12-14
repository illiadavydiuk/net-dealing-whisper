import type { RefObject } from 'react'
import type { GifDto } from '../../types/gif'
import { ScrollArea } from 'radix-ui'

interface GifResultsProps {
  isLoading: boolean
  hasError: boolean
  gifs: GifDto[]
  visibleGifCount: number
  viewportRef: RefObject<HTMLDivElement | null>
  loadMoreRef: RefObject<HTMLDivElement | null>
  onSelect: (gifLink: string) => void
}

export function GifResults({
  isLoading,
  hasError,
  gifs,
  visibleGifCount,
  viewportRef,
  loadMoreRef,
  onSelect,
}: GifResultsProps) {
  if (isLoading) {
    return (
      <p className="w-full mx-2 my-3 text-left text-xs text-gray-400">
        Loading GIFs...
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
          Data from api.klipy.com is unavailable. Check your connection or try
          again later.
        </p>
      </div>
    )
  }

  if (gifs.length === 0) {
    return (
      <p className="w-full mx-2 my-3 text-left text-xs text-gray-400">
        No GIFs found.
      </p>
    )
  }

  const visibleGifs = gifs.slice(0, visibleGifCount)

  return (
    <ScrollArea.Root>
      <ScrollArea.Viewport ref={viewportRef} className="h-80 w-[100%]">
        <div className="flex w-full justify-between">
          {[0, 1].map((column) => (
            <div key={column} className="w-[49.5%]">
              {visibleGifs
                .filter((_, index) => index % 2 === column)
                .map((gif, index) => (
                  <button
                    key={gif.url}
                    type="button"
                    aria-label={`Вибрати GIF ${index * 2 + column + 1}`}
                    onClick={() => onSelect(gif.url)}
                    className="mb-1 block w-full"
                  >
                    <img
                      src={gif.url}
                      alt=""
                      className={`w-full border-2 border-[#338B97]/80 rounded ${column === 0 ? 'h-auto' : ''}`}
                    />
                  </button>
                ))}
            </div>
          ))}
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
  )
}
