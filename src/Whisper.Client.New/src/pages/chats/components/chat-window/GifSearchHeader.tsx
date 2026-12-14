import type { KeyboardEvent } from 'react'
import { Button } from '../../../../shared/components/button'
import { Input } from '../../../../shared/components/input'

interface GifSearchHeaderProps {
  onSearch: (query: string) => void
  onClose: () => void
}

export function GifSearchHeader({ onSearch, onClose }: GifSearchHeaderProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault()
      onSearch(event.currentTarget.value)
    }
  }

  return (
    <div className="mb-1 flex">
      <search className="min-w-0 flex-1">
        <label className="sr-only" htmlFor="gif-search">
          Пошук GIF
        </label>
        <Input
          id="gif-search"
          type="search"
          defaultValue=""
          onKeyDown={handleKeyDown}
          placeholder="Search in Klipy"
          className="border-[#338B97] m-[2px] mr-1"
        />
      </search>
      <Button
        type="button"
        variant="ghost"
        className="w-8 text-black"
        aria-label="Закрити вибір GIF"
        onClick={onClose}
      >
        ✕
      </Button>
    </div>
  )
}
