import { memo } from 'react'
import { Info, Trash } from 'lucide-react'
import { Button } from '../../../../shared/components/button'
import { RemoteAvatar } from '../RemoteAvatar'

interface ChatWindowHeaderProps {
  chatDisplayName: string
  avatarLink?: string
  onShowInfo: () => void
  onRemoveChat: () => void
  isPartnerTyping: boolean
}

export const ChatWindowHeader = memo(function ChatWindowHeader({
  chatDisplayName,
  avatarLink,
  onShowInfo,
  onRemoveChat,
  isPartnerTyping,
}: ChatWindowHeaderProps) {
  return (
    <header className="h-16 flex-none border-b border-gray-100 flex items-center justify-between px-6 bg-white z-10 shadow-sm">
      <Button
        type="button"
        variant="ghost"
        onClick={onShowInfo}
        aria-label={`Відкрити інформацію про чат: ${chatDisplayName}`}
        className="flex h-auto items-center gap-3 text-left group"
      >
        <RemoteAvatar
          link={avatarLink}
          initial={chatDisplayName[0] ?? '?'}
          className="w-10 h-10 border border-gray-100 group-hover:border-[#348F96] transition-all duration-300"
        />
        <div>
          <h1 className="text-[#111] font-bold block transition-colors group-hover:text-[#2D6BA3]">
            {chatDisplayName}
          </h1>
          {isPartnerTyping ? (
            <span className="text-[10px] text-[#348F96] font-black animate-pulse uppercase tracking-widest">
              Typing...
            </span>
          ) : (
            <span className="text-[10px] text-gray-500 font-black uppercase tracking-tighter">
              Connected
            </span>
          )}
        </div>
      </Button>
      <div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onRemoveChat}
          aria-label="Видалити чат"
          className="text-gray-400 hover:text-[#A32D2D] hover:bg-red-50 rounded-xl transition-all"
        >
          <Trash className="w-5 h-5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onShowInfo}
          aria-label="Відкрити інформацію про чат"
          className="text-gray-400 hover:text-[#2D6BA3] hover:bg-blue-50 rounded-xl transition-all"
        >
          <Info className="w-5 h-5" />
        </Button>
      </div>
    </header>
  )
})
