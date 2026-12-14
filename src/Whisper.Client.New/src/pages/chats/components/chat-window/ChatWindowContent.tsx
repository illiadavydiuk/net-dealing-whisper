import { memo, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { ConfirmModal } from '../../../../shared/components/ConfirmModal'
import type { MessageDto } from '../../types/chat'
import type { ChatWindowProps } from './ChatWindow'
import { MessageComposer } from './MessageComposer'
import type { MessageComposerHandle } from '../../types/messages'
import { MessageList } from './MessageList'
import { ChatWindowHeader } from './ChatWindowHeader'

interface ChatWindowContentProps extends ChatWindowProps {
  onShowInfo: () => void
}

export const ChatWindowContent = memo(function ChatWindowContent({
  activeChat,
  onShowInfo,
  messages,
  decryptedMessages,
  onSendMessage,
  onMessageEdit,
  onMessageRemove,
  onMessageRead,
  onChatRemoval,
  currentUserId,
  isPartnerTyping,
  activeChatMembers,
}: ChatWindowContentProps) {
  const [editedMessageId, setEditedMessageId] = useState<string | null>(null)
  const [replyingMessageId, setReplyingMessageId] = useState<string | null>(
    null,
  )
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const composerRef = useRef<MessageComposerHandle>(null)
  const composerChatIdRef = useRef(activeChat.id)

  useLayoutEffect(() => {
    if (composerChatIdRef.current === activeChat.id) return

    composerRef.current?.stopTyping()
    composerChatIdRef.current = activeChat.id
  }, [activeChat.id])

  const partner = activeChatMembers?.find(
    (member) => member.id !== currentUserId,
  )
  const chatDisplayName = activeChat.isGroup
    ? activeChat.name
    : partner?.displayName || partner?.username || '?'

  const handleReply = useCallback((messageId: string) => {
    setReplyingMessageId(messageId)
  }, [])

  const handleEdit = useCallback((message: MessageDto, content: string) => {
    setEditedMessageId(message.id)
    composerRef.current?.setValue(content)
  }, [])

  if (!activeChat.id) {
    return (
      <section
        aria-label="Вибраний чат"
        className="flex-1 flex flex-col items-center justify-center bg-[#f9fafb] h-full"
      >
        <p className="text-gray-400 text-[10px] tracking-[0.5em] font-black uppercase opacity-50">
          Whisper Secure
        </p>
      </section>
    )
  }

  return (
    <section
      aria-label={`Чат: ${chatDisplayName}`}
      className="flex-1 flex flex-col bg-[#f9fafb] h-full overflow-hidden"
    >
      <ChatWindowHeader
        chatDisplayName={chatDisplayName}
        avatarLink={partner?.pfpLink || undefined}
        isPartnerTyping={isPartnerTyping}
        onShowInfo={onShowInfo}
        onRemoveChat={() => setIsConfirmModalOpen(true)}
      />

      <ConfirmModal
        isOpen={isConfirmModalOpen}
        onSelect={(answer: boolean) => {
          if (answer) void onChatRemoval()
          setIsConfirmModalOpen(false)
        }}
        title="Delete chat?"
        details={`Deleting the chat with ${chatDisplayName} cannot be undone. Are you sure?`}
      />

      <MessageList
        chatId={activeChat.id}
        messages={messages}
        decryptedMessages={decryptedMessages}
        currentUserId={currentUserId}
        isPartnerTyping={isPartnerTyping}
        activeChatMembers={activeChatMembers}
        replyingMessageId={replyingMessageId}
        onMessageRead={onMessageRead}
        onReply={handleReply}
        onEdit={handleEdit}
        onRemove={onMessageRemove}
      />

      <MessageComposer
        ref={composerRef}
        chatIdRef={composerChatIdRef}
        editedMessageId={editedMessageId}
        onEditedMessageIdChange={setEditedMessageId}
        replyingMessageId={replyingMessageId}
        onReplyingMessageIdChange={setReplyingMessageId}
        onSendMessage={onSendMessage}
        onMessageEdit={onMessageEdit}
      />
    </section>
  )
})
