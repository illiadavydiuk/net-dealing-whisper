import { memo, useCallback, useState } from 'react'
import type { UserDto } from '../../../../shared/types/user'
import type { ChatAttachmentDto, ChatDto, MessageDto } from '../../types/chat'
import { ChatWindowContent } from './ChatWindowContent'
import { UserInfoSidebar } from './UserInfoSidebar'

export interface ChatWindowProps {
  activeChat: ChatDto
  messages: MessageDto[]
  decryptedMessages: Record<string, string>
  currentUserId: string | null
  activeChatMembers?: UserDto[]
  onSendMessage: (
    content: string,
    parentMessageId: string | null,
    attachments?: ChatAttachmentDto[],
  ) => void | Promise<void>
  onMessageEdit: (
    id: string,
    content: string,
    attachments?: ChatAttachmentDto[],
  ) => void | Promise<void>
  onMessageRemove: (id: string) => void | Promise<void>
  onMessageRead: (id: string) => void | Promise<void>
  onChatRemoval: () => void | Promise<void>
  isPartnerTyping: boolean
}

export const ChatWindow = memo(function ChatWindow(props: ChatWindowProps) {
  const [infoChatId, setInfoChatId] = useState<string | null>(null)

  const handleShowInfo = useCallback(
    () => setInfoChatId(props.activeChat.id),
    [props.activeChat.id],
  )
  const handleCloseInfo = useCallback(() => setInfoChatId(null), [])

  const isInfoOpen = infoChatId === props.activeChat.id
  const profileUser = props.activeChatMembers?.find(
    (member) => member.id !== props.currentUserId,
  )

  return (
    <div className="flex flex-1 min-w-0 h-full">
      <ChatWindowContent {...props} onShowInfo={handleShowInfo} />
      {isInfoOpen && profileUser && (
        <UserInfoSidebar user={profileUser} onClose={handleCloseInfo} />
      )}
    </div>
  )
})
