import React, { useState, useRef, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createPortal } from 'react-dom'
import agent from '../../../shared/api/agent'
import { queryKeys } from '../../../shared/api/queryKeys'
import type { EmojiDto } from '../types/emoji'
import { Loader2, CreditCard } from 'lucide-react'
import { CardPreviewContent } from './CardPreviewContent'

interface CardPreviewProps {
  cardNumber: string
}

export const CardPreview = ({ cardNumber }: CardPreviewProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const cardPreviewId = React.useId()
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLElement>(null)

  const bin = cardNumber.replace(/\D/g, '').substring(0, 6)
  const cardQuery = useQuery({
    queryKey: queryKeys.enrichment.card(bin),
    queryFn: ({ signal }) => agent.Enrichment.getCardData(bin, signal),
    enabled: isOpen && bin.length === 6,
    staleTime: 24 * 60 * 60_000,
  })
  const countryName = cardQuery.data?.country?.name
  const emojiQuery = useQuery<EmojiDto[]>({
    queryKey: queryKeys.emojis.search(countryName ?? ''),
    queryFn: ({ signal }) =>
      agent.Emojis.getBySearch(countryName ?? '', signal),
    enabled: isOpen && Boolean(countryName),
    staleTime: 60 * 60_000,
  })

  useEffect(() => {
    if (cardQuery.isError) {
      console.error('Enrichment error', cardQuery.error)
    }
  }, [cardQuery.error, cardQuery.isError])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        cardRef.current &&
        event.target instanceof Node &&
        !cardRef.current.contains(event.target)
      ) {
        setIsOpen(false)
      }
    }
    if (isOpen) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation()

    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect()
      setCoords({
        top: rect.top + window.scrollY,
        left: rect.left + window.scrollX,
      })
    }

    if (isOpen) {
      setIsOpen(false)
      return
    }

    setIsOpen(true)
  }

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    navigator.clipboard.writeText(cardNumber)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  const data = cardQuery.data
  const error = cardQuery.isError
  const countryEmoji = emojiQuery.data?.[0]?.character ?? '❓'

  return (
    <span className="inline-block relative">
      <button
        type="button"
        ref={triggerRef}
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-controls={cardPreviewId}
        className="font-mono text-white inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/30 border border-white/20 backdrop-blur-md hover:bg-black/50 transition-all shadow-sm"
      >
        <CreditCard className="w-3.5 h-3.5 text-[#64B59D]" />
        <span className="opacity-90">**** {cardNumber.slice(-4)}</span>
        {isOpen && cardQuery.isFetching && (
          <Loader2 className="ml-1 w-3.5 h-3.5 animate-spin" />
        )}
      </button>

      {isOpen &&
        (data || error) &&
        createPortal(
          <section
            id={cardPreviewId}
            ref={cardRef}
            aria-label="Інформація про картку"
            className="fixed z-[9999] w-72 p-5 rounded-2xl border border-white/40 shadow-2xl backdrop-blur-2xl bg-white/90 text-slate-900 animate-in zoom-in-95 fade-in duration-200"
            style={{
              top: `${coords.top - 20}px`,
              left: `${coords.left}px`,
              transform: 'translateY(-100%)',
            }}
          >
            <CardPreviewContent
              data={data}
              cardNumber={cardNumber}
              countryEmoji={countryEmoji}
              onClose={() => setIsOpen(false)}
              onCopy={handleCopy}
              error={error}
              isCopied={isCopied}
            />
          </section>,
          document.body,
        )}
    </span>
  )
}
