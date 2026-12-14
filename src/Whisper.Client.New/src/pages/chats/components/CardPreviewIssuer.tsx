interface CardPreviewIssuerProps {
  hasError: boolean
  countryName: string | undefined
  brand: string
  countryEmoji: string
}

export function CardPreviewIssuer({
  hasError,
  countryName,
  brand,
  countryEmoji,
}: CardPreviewIssuerProps) {
  return hasError ? (
    <div className="pt-2 border-t border-slate-100">
      <p className="text-[10px] leading-relaxed text-slate-400 font-medium">
        Data from Binlist is unavailable. Check your connection or try again
        later.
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
            {countryName}
          </span>
          <span className="text-[10px] font-black px-1.5 py-0.5 bg-[#348F96]/10 text-[#348F96] rounded uppercase">
            {brand}
          </span>
        </div>
      </div>
      <span className="text-3xl leading-none ml-1 mb-1 drop-shadow-sm">
        {countryEmoji}
      </span>
    </div>
  )
}
