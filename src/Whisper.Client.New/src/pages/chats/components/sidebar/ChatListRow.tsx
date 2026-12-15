import { memo } from 'react'
import type { ChatDto } from '../../types/chat'
import { RemoteAvatar } from '../RemoteAvatar'
import { useChatSidebar } from '../../contexts/ChatSessionContext'
import { useChatStore } from '../../stores/useChatStore'

interface ChatListRowProps {
  chat: ChatDto
}

export const ChatListRow = memo(function ChatListRow({
  chat,
}: ChatListRowProps) {
  const { activeUser, chatMembers, onSelectChat } = useChatSidebar()
  const activeChatId = useChatStore((state) => state.selectedChatId)
  const chatMember = chatMembers?.[chat.id]?.find(
    (member) => member.id !== activeUser?.id,
  )
  const isActive = activeChatId === chat.id
  const chatDisplayName = chat.isGroup
    ? chat.name
    : chatMember?.displayName || chatMember?.username || '?'

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelectChat(chat.id)}
        aria-pressed={isActive}
        className={`w-full text-left p-3 rounded-2xl flex items-center gap-3 cursor-pointer transition-all border relative overflow-hidden group ${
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
        {chat.unreadMessages && chat.unreadMessages !== 0 ? (
          <span
            className={`absolute right-3 flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${isActive ? 'bg-white text-gray-800' : 'bg-[#348F96] text-white'}`}
            aria-label={`${chat.unreadMessages} непрочитаних повідомлень`}
          >
            {chat.unreadMessages}
          </span>
        ) : null}
      </button>
    </li>
  )
})
