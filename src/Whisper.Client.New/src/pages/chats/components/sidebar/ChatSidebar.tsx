import { memo } from 'react'
import type { UserDto } from '../../../../shared/types/user'
import type { ChatDto } from '../../types/chat'
import { AccountMenu } from './AccountMenu'
import { ChatList } from './ChatList'
import { UserSearch } from './UserSearch'
import { useCreateChat } from '../../hooks/useCreateChat'
import logo from '/WhisperLogo.ico'

interface ChatSidebarProps {
  chats: ChatDto[]
  activeUser: UserDto | undefined
  onSelectChat: (id: string) => void
  refreshChats: () => Promise<void>
  chatMembers: Record<string, UserDto[]> | undefined
  activeChatId: string | undefined
}

export const ChatSidebar = memo(function ChatSidebar({
  chats,
  activeUser,
  onSelectChat,
  refreshChats,
  chatMembers,
  activeChatId,
}: ChatSidebarProps) {
  const handleCreateChat = useCreateChat(refreshChats)

  return (
    <aside
      aria-label="Бічна панель чатів"
      className="w-80 h-full border-r border-gray-200 flex flex-col bg-white relative"
    >
      <header className="p-4 border-b border-gray-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <img src={logo} alt="Whisper" className="w-8 h-8" />
          <span className="text-[#111] font-black tracking-tighter text-xl bg-gradient-to-r from-[#64B59D] via-[#348F96] to-[#2D6BA3] bg-clip-text text-transparent">
            Whisper
          </span>
        </div>
        <AccountMenu activeUser={activeUser} />
      </header>

      <UserSearch onCreateChat={handleCreateChat} />

      <nav aria-label="Список чатів" className="flex min-h-0 flex-1 flex-col">
        <h2 className="px-4 mb-2 text-[10px] uppercase font-black text-gray-400 tracking-widest">
          Messages
        </h2>
        <ChatList
          chats={chats}
          activeUser={activeUser}
          chatMembers={chatMembers}
          onSelectChat={onSelectChat}
          activeChatId={activeChatId}
        />
      </nav>

      <footer className="p-4 border-t border-gray-100 bg-gray-50/50 flex flex-col items-center gap-1">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#64B59D] animate-pulse shadow-[0_0_8px_#64B59D]" />
          <span className="text-[9px] text-gray-400 font-black uppercase tracking-[0.25em]">
            SAFE INTERNET IS HERE
          </span>
        </div>
      </footer>
    </aside>
  )
})
