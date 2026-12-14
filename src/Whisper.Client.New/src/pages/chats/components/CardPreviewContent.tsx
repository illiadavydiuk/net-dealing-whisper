import type { MouseEvent } from 'react'
import type { BinlistResponseDto } from '../types/binlist'
import { CardPreviewHeading } from './CardPreviewHeading'
import { CardPreviewIssuer } from './CardPreviewIssuer'
import { CardPreviewNumber } from './CardPreviewNumber'

interface CardPreviewContentProps {
  data: BinlistResponseDto | undefined
  error: boolean
  cardNumber: string
  countryEmoji: string
  isCopied: boolean
  onClose: () => void
  onCopy: (event: MouseEvent) => void
}

export function CardPreviewContent({
  data,
  error,
  cardNumber,
  countryEmoji,
  isCopied,
  onClose,
  onCopy,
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
          hasError={error}
          onClose={onClose}
        />
        <CardPreviewNumber
          cardNumber={cardNumber}
          isCopied={isCopied}
          onCopy={onCopy}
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
