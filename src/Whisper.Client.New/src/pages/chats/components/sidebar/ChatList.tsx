import { memo } from 'react'
import { ScrollArea } from '../../../../shared/components/scroll-area'
import type { UserDto } from '../../../../shared/types/user'
import type { ChatDto } from '../../types/chat'
import { ChatListRow } from './ChatListRow'

interface ChatListProps {
  chats: ChatDto[]
  activeUser: UserDto | undefined
  chatMembers: Record<string, UserDto[]> | undefined
  onSelectChat: (id: string) => void
  activeChatId: string | undefined
}

export const ChatList = memo(function ChatList({
  chats,
  activeUser,
  chatMembers,
  onSelectChat,
  activeChatId,
}: ChatListProps) {
  return (
    <ScrollArea className="flex-1 px-2">
      <ul className="list-none space-y-1.5 pb-4">
        {chats.map((chat) => {
          const chatMember = chatMembers
            ? chatMembers[chat.id]?.find(
                (member) => member.id !== activeUser?.id,
              )
            : null

          return (
            <ChatListRow
              key={chat.id}
              chat={chat}
              chatMember={chatMember ?? undefined}
              onSelectChat={onSelectChat}
              isActive={activeChatId === chat.id}
            />
          )
        })}
      </ul>
    </ScrollArea>
  )
})
