import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { GifDto } from '../../types/gif'
import agent from '../../../../shared/api/agent'
import { queryKeys } from '../../../../shared/api/queryKeys'
import { GifResults } from './GifResults'
import { GifSearchHeader } from './GifSearchHeader'

export const GifsModal = ({
  onSelect,
  isOpen,
}: {
  onSelect: (gifLink: string) => void
  isOpen: boolean
}) => {
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [visibleGifCount, setVisibleGifCount] = useState(20)
  const viewportRef = useRef<HTMLDivElement>(null)
  const loadMoreRef = useRef<HTMLDivElement>(null)
  const gifsQuery = useQuery({
    queryKey: submittedQuery.trim()
      ? queryKeys.gifs.search(submittedQuery.trim())
      : queryKeys.gifs.trending,
    queryFn: ({ signal }) =>
      submittedQuery.trim()
        ? agent.Gifs.getBySearch(submittedQuery.trim(), signal)
        : agent.Gifs.getTrending(signal),
    enabled: isOpen,
    staleTime: 5 * 60_000,
  })
  const gifs = useMemo<GifDto[]>(() => {
    const response = gifsQuery.data
    return response?.result
      ? response.data.data.map((item) => item.file.sm.gif)
      : []
  }, [gifsQuery.data])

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
        <GifSearchHeader
          onSearch={(query) => {
            setVisibleGifCount(20)
            setSubmittedQuery(query)
          }}
          onClose={() => onSelect('')}
        />
        <GifResults
          gifs={gifs}
          visibleGifCount={visibleGifCount}
          viewportRef={viewportRef}
          loadMoreRef={loadMoreRef}
          onSelect={onSelect}
          isLoading={gifsQuery.isPending}
          hasError={gifsQuery.isError || !gifsQuery.data?.result}
        />
      </div>
    </section>
  )
}
