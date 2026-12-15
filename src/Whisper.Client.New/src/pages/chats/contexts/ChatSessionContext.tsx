import { createContext, useContext } from 'react'
import type { UserDto } from '../../../shared/types/user'
import type { ChatAttachmentDto, ChatDto, MessageDto } from '../types/chat'

interface ChatSidebarContextValue {
  chats: ChatDto[]
  activeUser: UserDto | undefined
  chatMembers: Record<string, UserDto[]> | undefined
  onSelectChat: (chatId: string) => void
  refreshChats: () => Promise<void>
}

interface ChatSessionContextValue {
  activeChat: ChatDto | undefined
  activeChatMembers: UserDto[]
  currentUserId: string | null
  isPartnerTyping: boolean
}

interface ChatMessagesContextValue {
  messages: MessageDto[]
  decryptedMessages: Record<string, string>
}

interface ChatActionsContextValue {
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
}

export const ChatSidebarContext = createContext<ChatSidebarContextValue | null>(
  null,
)
export const ChatSessionContext = createContext<ChatSessionContextValue | null>(
  null,
)
export const ChatMessagesContext =
  createContext<ChatMessagesContextValue | null>(null)
export const ChatActionsContext = createContext<ChatActionsContextValue | null>(
  null,
)

export const useChatSidebar = () => {
  const sidebar = useContext(ChatSidebarContext)
  if (!sidebar) {
    throw new Error('useChatSidebar must be used within a ChatSidebarContext')
  }
  return sidebar
}

export const useChatSession = () => {
  const session = useContext(ChatSessionContext)
  if (!session) {
    throw new Error('useChatSession must be used within a ChatSessionContext')
  }
  return session
}

export const useChatMessages = () => {
  const messages = useContext(ChatMessagesContext)
  if (!messages) {
    throw new Error('useChatMessages must be used within a ChatMessagesContext')
  }
  return messages
}

export const useChatActions = () => {
  const actions = useContext(ChatActionsContext)
  if (!actions) {
    throw new Error('useChatActions must be used within a ChatActionsContext')
  }
  return actions
}
