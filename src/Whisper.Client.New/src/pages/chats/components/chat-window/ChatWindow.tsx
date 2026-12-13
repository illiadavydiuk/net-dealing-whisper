import { memo, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { Info, Trash } from 'lucide-react'
import { Button } from '../../../../shared/components/button'
import { ConfirmModal } from '../../../../shared/components/ConfirmModal'
import type { UserDto } from '../../../../shared/types/user'
import type { ChatAttachmentDto, ChatDto, MessageDto } from '../../types/chat'
import { MessageComposer } from './MessageComposer'
import type { MessageComposerHandle } from './MessageComposer'
import { MessageList } from './MessageList'
import { RemoteAvatar } from '../RemoteAvatar'
import { UserInfoSidebar } from './UserInfoSidebar'

interface ChatWindowProps {
  activeChat: ChatDto
  messages: MessageDto[]
  decryptedMessages: Record<string, string>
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
  currentUserId: string | null
  isPartnerTyping: boolean
  activeChatMembers?: UserDto[]
}

interface ChatWindowContentProps extends ChatWindowProps {
  onShowInfo: () => void
}

const ChatWindowContent = memo(function ChatWindowContent({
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
      <header className="h-16 flex-none border-b border-gray-100 flex items-center justify-between px-6 bg-white z-10 shadow-sm">
        <Button
          type="button"
          variant="ghost"
          onClick={onShowInfo}
          aria-label={`Відкрити інформацію про чат: ${chatDisplayName}`}
          className="flex h-auto items-center gap-3 text-left group"
        >
          <RemoteAvatar
            link={partner?.pfpLink || undefined}
            initial={chatDisplayName[0] ?? '?'}
            className="w-10 h-10 border border-gray-100 group-hover:border-[#348F96] transition-all duration-300"
          />
          <div>
            <h1 className="text-[#111] font-bold block transition-colors group-hover:text-[#2D6BA3]">
              {chatDisplayName}
            </h1>
            {isPartnerTyping ? (
              <span className="text-[10px] text-[#348F96] font-black animate-pulse uppercase tracking-widest">
                Typing...
              </span>
            ) : (
              <span className="text-[10px] text-gray-400 font-black uppercase tracking-tighter">
                Connected
              </span>
            )}
          </div>
        </Button>
        <div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setIsConfirmModalOpen(true)}
            aria-label="Видалити чат"
            className="text-gray-400 hover:text-[#A32D2D] hover:bg-red-50 rounded-xl transition-all"
          >
            <Trash className="w-5 h-5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onShowInfo}
            aria-label="Відкрити інформацію про чат"
            className="text-gray-400 hover:text-[#2D6BA3] hover:bg-blue-50 rounded-xl transition-all"
          >
            <Info className="w-5 h-5" />
          </Button>
        </div>
      </header>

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

export const ChatWindow = memo(function ChatWindow(props: ChatWindowProps) {
  const [infoChatId, setInfoChatId] = useState<string | null>(null)
  const isInfoOpen = infoChatId === props.activeChat.id
  const handleShowInfo = useCallback(
    () => setInfoChatId(props.activeChat.id),
    [props.activeChat.id],
  )
  const handleCloseInfo = useCallback(() => setInfoChatId(null), [])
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
