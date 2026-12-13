import React, { useState, useRef, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createPortal } from 'react-dom'
import agent from '../../../shared/api/agent'
import { queryKeys } from '../../../shared/api/queryKeys'
import type { EmojiDto } from '../types/emoji'
import { Loader2, CreditCard, Copy, X, Check, AlertCircle } from 'lucide-react'
import { Button } from '../../../shared/components/button'

interface CardPreviewProps {
  cardNumber: string
}

export const CardPreview = ({ cardNumber }: CardPreviewProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const cardPreviewId = React.useId()

  const [coords, setCoords] = useState({ top: 0, left: 0 })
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
  const data = cardQuery.data
  const error = cardQuery.isError
  const countryEmoji = emojiQuery.data?.[0]?.character ?? '❓'
  useEffect(() => {
    if (cardQuery.isError) {
      console.error('Enrichment error', cardQuery.error)
    }
  }, [cardQuery.error, cardQuery.isError])

  const triggerRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLElement>(null)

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
            <div
              className={`absolute -top-10 -right-10 w-32 h-32 ${error ? 'bg-red-500/10' : 'bg-[#64B59D]/10'} rounded-full blur-3xl`}
            />

            <div className="relative z-10 flex flex-col gap-4 text-left">
              <div className="flex justify-between items-start">
                <div className="flex flex-col">
                  <span className="text-lg font-black tracking-tight text-slate-900">
                    {error
                      ? 'Service Offline'
                      : data?.bank?.name || 'Unknown Bank'}
                  </span>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5 flex items-center gap-1">
                    {error ? (
                      <>
                        <AlertCircle className="w-3 h-3 text-red-500" /> API
                        Unavailable
                      </>
                    ) : (
                      `${data?.scheme} • ${data?.type}`
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Закрити інформацію про картку"
                  className="p-1 hover:bg-slate-100 rounded-md text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between bg-slate-100/50 p-3 rounded-xl border border-slate-200/50">
                <div className="flex flex-col">
                  <span className="text-[9px] uppercase font-bold text-slate-400">
                    Card Number
                  </span>
                  <span className="text-sm font-mono tracking-widest mt-1 text-slate-700">
                    **** **** **** {cardNumber.slice(-4)}
                  </span>
                </div>
                <Button
                  type="button"
                  onClick={handleCopy}
                  variant="ghost"
                  size="icon"
                  aria-label={
                    isCopied ? 'Номер скопійовано' : 'Копіювати номер картки'
                  }
                  className={`h-8 w-8 rounded-lg ${isCopied ? 'bg-green-100 text-green-600' : 'bg-white text-slate-400 shadow-sm'}`}
                >
                  {isCopied ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>

              {error ? (
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-[10px] leading-relaxed text-slate-400 font-medium">
                    Data from Binlist is unavailable. Check your connection or
                    try again later.
                  </p>
                </div>
              ) : (
                <div className="flex justify-between items-end pt-2 border-t border-slate-100">
                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] uppercase font-bold text-slate-400">
                      Issuer Info
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-600">
                        {data?.country?.name}
                      </span>
                      <span className="text-[10px] font-black px-1.5 py-0.5 bg-[#348F96]/10 text-[#348F96] rounded uppercase">
                        {data?.brand || 'Standard'}
                      </span>
                    </div>
                  </div>
                  {/* <span className="text-3xl leading-none ml-1 mb-1 drop-shadow-sm">{data?.country?.emoji}</span> */}
                  <span className="text-3xl leading-none ml-1 mb-1 drop-shadow-sm">
                    {countryEmoji}
                  </span>
                </div>
              )}
            </div>
          </section>,
          document.body,
        )}
    </span>
  )
}
