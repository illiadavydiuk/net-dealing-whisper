import { memo } from 'react'
import { AccountMenu } from './AccountMenu'
import { ChatList } from './ChatList'
import { UserSearch } from './UserSearch'
import { useCreateChat } from '../../hooks/useCreateChat'
import { useChatSidebar } from '../../contexts/ChatSessionContext'
import logo from '/WhisperLogo.ico'

export const ChatSidebar = memo(function ChatSidebar() {
  const { refreshChats } = useChatSidebar()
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
        <AccountMenu />
      </header>

      <UserSearch onCreateChat={handleCreateChat} />

      <nav aria-label="Список чатів" className="flex min-h-0 flex-1 flex-col">
        <h2 className="px-4 mb-2 text-[10px] uppercase font-black text-gray-500 tracking-widest">
          Messages
        </h2>
        <ChatList />
      </nav>

      <footer className="p-4 border-t border-gray-100 bg-gray-50/50 flex flex-col items-center gap-1">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#64B59D] animate-pulse shadow-[0_0_8px_#64B59D]" />
          <span className="text-[9px] text-gray-500 font-black uppercase tracking-[0.25em]">
            SAFE INTERNET IS HERE
          </span>
        </div>
      </footer>
    </aside>
  )
})
