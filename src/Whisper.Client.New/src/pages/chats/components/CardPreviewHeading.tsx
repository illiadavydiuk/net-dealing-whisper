import { AlertCircle, X } from 'lucide-react'

interface CardPreviewHeadingProps {
  bankName: string | undefined
  scheme: string | undefined
  type: string | undefined
  onClose: () => void
  hasError: boolean
}

export function CardPreviewHeading({
  bankName,
  scheme,
  type,
  onClose,
  hasError,
}: CardPreviewHeadingProps) {
  return (
    <div className="flex justify-between items-start">
      <div className="flex flex-col">
        <span className="text-lg font-black tracking-tight text-slate-900">
          {hasError ? 'Service Offline' : bankName || 'Unknown Bank'}
        </span>
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5 flex items-center gap-1">
          {hasError ? (
            <>
              <AlertCircle className="w-3 h-3 text-red-500" /> API Unavailable
            </>
          ) : (
            `${scheme} • ${type}`
          )}
        </span>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Закрити інформацію про картку"
        className="p-1 hover:bg-slate-100 rounded-md text-slate-400"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}
