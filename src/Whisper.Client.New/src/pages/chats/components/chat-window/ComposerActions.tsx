import { memo, useState } from 'react'
import { Smile, SquarePlay } from 'lucide-react'
import { Button } from '../../../../shared/components/button'
import { EmojiModal } from './EmojiModal'
import { GifsModal } from './GifsModal'

interface ComposerActionsProps {
  onAddEmoji: (emoji: string) => void
  onSendGif: (gifLink: string) => void
}

export const ComposerActions = memo(function ComposerActions({
  onAddEmoji,
  onSendGif,
}: ComposerActionsProps) {
  const [isEmojiModalOpen, setIsEmojiModalOpen] = useState(false)
  const [isGifsModalOpen, setIsGifsModalOpen] = useState(false)

  return (
    <>
      <Button
        type="button"
        onClick={() => {
          setIsGifsModalOpen((open) => !open)
          setIsEmojiModalOpen(false)
        }}
        aria-label="Відкрити вибір GIF"
        variant="ghost"
        size="icon"
        className="text-gray-400 hover:text-[#348F96] rounded-xl transition-colors -mr-2"
      >
        <SquarePlay className="w-5 h-5" />
      </Button>
      <div className="relative">
        <div className="absolute bottom-10 -left-[448px]">
          <GifsModal
            onSelect={(gifLink) => {
              setIsGifsModalOpen(false)
              onSendGif(gifLink)
            }}
            isOpen={isGifsModalOpen}
          />
        </div>
      </div>
      <Button
        type="button"
        onClick={() => {
          setIsEmojiModalOpen((open) => !open)
          setIsGifsModalOpen(false)
        }}
        aria-label="Відкрити вибір емодзі"
        variant="ghost"
        size="icon"
        className="text-gray-400 hover:text-[#348F96] rounded-xl transition-colors"
      >
        <Smile className="w-5 h-5" />
      </Button>
      <div className="relative">
        <div className="absolute bottom-10 -left-[448px]">
          <EmojiModal
            onSelect={(emoji) => {
              setIsEmojiModalOpen(false)
              if (emoji) onAddEmoji(emoji)
            }}
            isOpen={isEmojiModalOpen}
          />
        </div>
      </div>
    </>
  )
})
