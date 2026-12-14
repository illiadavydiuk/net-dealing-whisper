import { memo } from 'react'
import { Loader2, Search } from 'lucide-react'

interface SearchStatusIconProps {
  isSearching: boolean
}

export const SearchStatusIcon = memo(function SearchStatusIcon({
  isSearching,
}: SearchStatusIconProps) {
  return isSearching ? (
    <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#348F96] animate-spin" />
  ) : (
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors group-focus-within:text-[#348F96]" />
  )
})
