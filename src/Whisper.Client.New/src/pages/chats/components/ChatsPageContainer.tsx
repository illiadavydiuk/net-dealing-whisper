import { useCallback, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../../../shared/api/queryKeys'
import { UserInfoSidebar } from './UserInfoSidebar'
import { ChatSidebar } from './ChatSidebar'
import { ChatWindow } from './ChatWindow'
import { useChatsPageData } from '../hooks/useChatsPageData'
import { useChatMessageActions } from '../hooks/useChatMessageActions'
import { useChatRealtime } from '../hooks/useChatRealtime'
import type { ChatDto } from '../types/chat'

export const ChatsPageContainer = () => {
  const [selectedChatId, setSelectedChatId] = useState<string>()
  const [isInfoOpen, setIsInfoOpen] = useState(false)
  const queryClient = useQueryClient()
  const pageData = useChatsPageData(selectedChatId)

  const handleChatRemoved = useCallback(() => {
    setSelectedChatId(undefined)
    setIsInfoOpen(false)
  }, [])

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

  const profileUser = pageData.activeChat
    ? pageData.chatMembers[pageData.activeChat.id]?.find(
        (member) => member.id !== pageData.activeUser?.id,
      )
    : undefined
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
      setSelectedChatId(chatId)
      queryClient.setQueryData<ChatDto[]>(queryKeys.chats.list(), (previous) =>
        previous?.map((chat) =>
          chat.id === chatId ? { ...chat, unreadMessages: 0 } : chat,
        ),
      )
    },
    [queryClient],
  )
  const handleShowInfo = useCallback(() => {
    if (profileUser) setIsInfoOpen(true)
  }, [profileUser])
  const handleCloseInfo = useCallback(() => setIsInfoOpen(false), [])
  const handleChatRemoval = useCallback(() => {
    const activeChatId = pageData.activeChat?.id
    if (activeChatId) {
      return removeChat(activeChatId)
    }
  }, [pageData.activeChat?.id, removeChat])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f9fafb]">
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
          onShowInfo={handleShowInfo}
          onSendMessage={messageActions.sendMessage}
          onMessageEdit={messageActions.editMessage}
          onMessageRemove={messageActions.removeMessage}
          onMessageRead={messageActions.markMessageAsRead}
          onChatRemoval={handleChatRemoval}
          activeChatMembers={pageData.activeChatMembers}
        />
      ) : (
        <p>{/* Select chat to begin chatting */}</p>
      )}
      {isInfoOpen && profileUser && (
        <UserInfoSidebar user={profileUser} onClose={handleCloseInfo} />
      )}
    </div>
  )
}
