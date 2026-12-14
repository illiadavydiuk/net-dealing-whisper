import type { MouseEvent } from 'react'
import type { BinlistResponseDto } from '../types/binlist'
import { CardPreviewHeading } from './CardPreviewHeading'
import { CardPreviewIssuer } from './CardPreviewIssuer'
import { CardPreviewNumber } from './CardPreviewNumber'

interface CardPreviewContentProps {
  data: BinlistResponseDto | undefined
  cardNumber: string
  countryEmoji: string
  onClose: () => void
  onCopy: (event: MouseEvent) => void
  error: boolean
  isCopied: boolean
}

export function CardPreviewContent({
  data,
  cardNumber,
  countryEmoji,
  onClose,
  onCopy,
  error,
  isCopied,
}: CardPreviewContentProps) {
  return (
    <>
      <div
        className={`absolute -top-10 -right-10 w-32 h-32 ${error ? 'bg-red-500/10' : 'bg-[#64B59D]/10'} rounded-full blur-3xl`}
      />

      <div className="relative z-10 flex flex-col gap-4 text-left">
        <CardPreviewHeading
          bankName={data?.bank?.name}
          scheme={data?.scheme}
          type={data?.type}
          onClose={onClose}
          hasError={error}
        />
        <CardPreviewNumber
          cardNumber={cardNumber}
          onCopy={onCopy}
          isCopied={isCopied}
        />
        <CardPreviewIssuer
          hasError={error}
          countryName={data?.country?.name}
          brand={data?.brand || 'Standard'}
          countryEmoji={countryEmoji}
        />
      </div>
    </>
  )
}
