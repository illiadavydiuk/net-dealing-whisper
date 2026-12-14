import type { MouseEvent } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button } from '../../../shared/components/button'

interface CardPreviewNumberProps {
  cardNumber: string
  isCopied: boolean
  onCopy: (event: MouseEvent) => void
}

export function CardPreviewNumber({
  cardNumber,
  isCopied,
  onCopy,
}: CardPreviewNumberProps) {
  return (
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
        onClick={onCopy}
        variant="ghost"
        size="icon"
        aria-label={isCopied ? 'Номер скопійовано' : 'Копіювати номер картки'}
        className={`h-8 w-8 rounded-lg ${isCopied ? 'bg-green-100 text-green-600' : 'bg-white text-slate-400 shadow-sm'}`}
      >
        {isCopied ? (
          <Check className="w-4 h-4" />
        ) : (
          <Copy className="w-4 h-4" />
        )}
      </Button>
    </div>
  )
}
