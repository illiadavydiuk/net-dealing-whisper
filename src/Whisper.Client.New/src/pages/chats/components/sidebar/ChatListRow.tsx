import { memo } from 'react'
import type { UserDto } from '../../../../shared/types/user'
import type { ChatDto } from '../../types/chat'
import { RemoteAvatar } from '../RemoteAvatar'

interface ChatListRowProps {
  chat: ChatDto
  chatMember: UserDto | undefined
  isActive: boolean
  onSelectChat: (id: string) => void
}

export const ChatListRow = memo(function ChatListRow({
  chat,
  chatMember,
  isActive,
  onSelectChat,
}: ChatListRowProps) {
  const chatDisplayName = chat.isGroup
    ? chat.name
    : chatMember?.displayName || chatMember?.username || '?'

  return (
    <div
      onClick={() => onSelectChat(chat.id)}
      className={`p-3 rounded-2xl flex items-center gap-3 cursor-pointer transition-all border relative overflow-hidden group ${
        isActive
          ? 'bg-linear-[135deg] from-[#64B59D] via-[#348F96] to-[#2D6BA3] border-transparent shadow-lg shadow-blue-900/10 scale-[1.01]'
          : 'hover:bg-gray-50 border-transparent hover:border-gray-100'
      }`}
    >
      <RemoteAvatar
        link={chatMember?.pfpLink || undefined}
        initial={chatDisplayName[0]}
        className={`w-11 h-11 border transition-colors ${isActive ? 'border-white/30' : 'border-gray-200'}`}
      />
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-bold truncate transition-colors ${isActive ? 'text-white' : 'text-gray-900'}`}
        >
          {chatDisplayName}
        </p>
        <p
          className={`text-[11px] font-medium truncate transition-colors ${isActive ? 'text-white/80' : 'text-gray-400'}`}
        />
      </div>
      <div className="flex items-center absolute right-3 gap-2">
        {chat.unreadMessages && chat.unreadMessages !== 0 ? (
          <div
            className={`rounded-full w-7 h-7 text-center pt-1 font-semibold ${isActive ? 'bg-white text-gray-800' : 'bg-[#348F96] text-white'}`}
          >
            <p className="text-sm">{chat.unreadMessages}</p>
          </div>
        ) : (
          <div />
        )}
      </div>
    </div>
  )
})
