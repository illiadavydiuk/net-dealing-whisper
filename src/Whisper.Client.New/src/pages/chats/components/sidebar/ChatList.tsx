import { memo } from 'react'
import { ScrollArea } from '../../../../shared/components/scroll-area'
import { ChatListRow } from './ChatListRow'
import { useChatSidebar } from '../../contexts/ChatSessionContext'

export const ChatList = memo(function ChatList() {
  const { chats } = useChatSidebar()
  return (
    <ScrollArea className="flex-1 px-2">
      <ul className="list-none space-y-1.5 pb-4">
        {chats.map((chat) => (
          <ChatListRow key={chat.id} chat={chat} />
        ))}
      </ul>
    </ScrollArea>
  )
})
