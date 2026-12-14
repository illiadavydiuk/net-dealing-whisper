import { useCallback, useEffect, useMemo } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../../../shared/api/queryKeys'
import { ChatSidebar } from './sidebar/ChatSidebar'
import { ChatWindow } from './chat-window/ChatWindow'
import { useChatsPageData } from '../hooks/useChatsPageData'
import { useChatMessageActions } from '../hooks/useChatMessageActions'
import { useChatRealtime } from '../hooks/useChatRealtime'
import { useChatStore } from '../stores/useChatStore'
import type { ChatDto } from '../types/chat'

export default function ChatsPageContainer() {
  const selectedChatId = useChatStore((state) => state.selectedChatId)
  const selectChat = useChatStore((state) => state.selectChat)
  const clearSelectedChat = useChatStore((state) => state.clearSelectedChat)
  const queryClient = useQueryClient()
  const pageData = useChatsPageData(selectedChatId)

  const handleChatRemoved = useCallback(() => {
    clearSelectedChat()
  }, [clearSelectedChat])

  useEffect(() => () => clearSelectedChat(), [clearSelectedChat])

  const messageActions = useChatMessageActions({
    selectedChatId,
    refreshChats: pageData.refreshChats,
    onChatRemoved: handleChatRemoved,
  })
  const removeChat = messageActions.removeChat
  const realtime = useChatRealtime({
    selectedChatId,
    messageHistory: pageData.messageHistory,
    refreshChats: pageData.refreshChats,
    getChatSharedKey: messageActions.getChatSharedKey,
  })

  const partner = pageData.activeChatMembers.find(
    (member) => member.id !== realtime.currentUserId,
  )
  const isPartnerTyping = useMemo(
    () =>
      partner ? realtime.typingUsers.has(partner.id.toLowerCase()) : false,
    [partner, realtime.typingUsers],
  )

  const handleSelectChat = useCallback(
    (chatId: string) => {
      selectChat(chatId)
      queryClient.setQueryData<ChatDto[]>(
        queryKeys.chats.list(),
        (previous) => {
          const selectedChat = previous?.find((chat) => chat.id === chatId)
          if (!previous || !selectedChat?.unreadMessages) return previous

          return previous.map((chat) =>
            chat.id === chatId ? { ...chat, unreadMessages: 0 } : chat,
          )
        },
      )
    },
    [queryClient, selectChat],
  )
  const handleChatRemoval = useCallback(() => {
    const activeChatId = pageData.activeChat?.id
    if (activeChatId) {
      return removeChat(activeChatId)
    }
  }, [pageData.activeChat?.id, removeChat])

  return (
    <>
      <ChatSidebar
        chats={pageData.chats}
        activeUser={pageData.activeUser}
        onSelectChat={handleSelectChat}
        refreshChats={pageData.refreshChats}
        activeChatId={selectedChatId}
        chatMembers={pageData.chatMembers}
      />
      {pageData.activeChat ? (
        <ChatWindow
          activeChat={pageData.activeChat}
          messages={pageData.messages}
          decryptedMessages={realtime.decryptedMessages}
          currentUserId={realtime.currentUserId}
          isPartnerTyping={isPartnerTyping}
          onSendMessage={messageActions.sendMessage}
          onMessageEdit={messageActions.editMessage}
          onMessageRemove={messageActions.removeMessage}
          onMessageRead={messageActions.markMessageAsRead}
          onChatRemoval={handleChatRemoval}
          activeChatMembers={pageData.activeChatMembers}
        />
      ) : (
        <section
          aria-label="Вибір чату"
          className="flex flex-1 items-center justify-center"
        >
          <p>Виберіть чат, щоб почати спілкування</p>
        </section>
      )}
    </>
  )
}
