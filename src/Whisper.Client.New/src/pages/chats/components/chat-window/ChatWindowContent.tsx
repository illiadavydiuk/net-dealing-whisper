import { memo, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { ConfirmModal } from '../../../../shared/components/ConfirmModal'
import {
  useChatActions,
  useChatSession,
} from '../../contexts/ChatSessionContext'
import { useChatStore } from '../../stores/useChatStore'
import type { MessageDto } from '../../types/chat'
import type { MessageComposerHandle } from '../../types/messages'
import { ChatWindowHeader } from './ChatWindowHeader'
import { MessageComposer } from './MessageComposer'
import { MessageList } from './MessageList'

interface ChatWindowContentProps {
  onShowInfo: () => void
}

export const ChatWindowContent = memo(function ChatWindowContent({
  onShowInfo,
}: ChatWindowContentProps) {
  const { activeChat, activeChatMembers, currentUserId, isPartnerTyping } =
    useChatSession()
  const { onChatRemoval } = useChatActions()
  const setEditedMessageId = useChatStore((state) => state.setEditedMessageId)
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const composerRef = useRef<MessageComposerHandle>(null)
  const activeChatId = activeChat?.id
  const composerChatIdRef = useRef(activeChatId ?? '')

  useLayoutEffect(() => {
    if (!activeChatId || composerChatIdRef.current === activeChatId) return

    composerRef.current?.stopTyping()
    composerChatIdRef.current = activeChatId
  }, [activeChatId])

  const handleEdit = useCallback(
    (message: MessageDto, content: string) => {
      setEditedMessageId(message.id)
      composerRef.current?.setValue(content)
    },
    [setEditedMessageId],
  )
  const handleRemoveChat = useCallback(
    (answer: boolean) => {
      if (answer) void onChatRemoval()
      setIsConfirmModalOpen(false)
    },
    [onChatRemoval],
  )
  const handleOpenRemoveChat = useCallback(
    () => setIsConfirmModalOpen(true),
    [],
  )

  const partner = activeChatMembers.find(
    (member) => member.id !== currentUserId,
  )

  if (!activeChat) return null

  const chatDisplayName = activeChat.isGroup
    ? activeChat.name
    : partner?.displayName || partner?.username || '?'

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
        onShowInfo={onShowInfo}
        onRemoveChat={handleOpenRemoveChat}
        isPartnerTyping={isPartnerTyping}
      />

      <ConfirmModal
        isOpen={isConfirmModalOpen}
        onSelect={handleRemoveChat}
        title="Delete chat?"
        details={`Deleting the chat with ${chatDisplayName} cannot be undone. Are you sure?`}
      />

      <MessageList onEdit={handleEdit} />

      <MessageComposer ref={composerRef} />
    </section>
  )
})
