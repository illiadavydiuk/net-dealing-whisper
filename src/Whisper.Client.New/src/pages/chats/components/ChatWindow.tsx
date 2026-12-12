import { useCallback, useState } from 'react'
import { Info, Trash } from 'lucide-react'
import { Button } from '../../../shared/components/button'
import { ConfirmModal } from '../../../shared/components/ConfirmModal'
import type { UserDto } from '../../../shared/types/user'
import type { ChatAttachmentDto, ChatDto, MessageDto } from '../types/chat'
import { MessageComposer } from './MessageComposer'
import { MessageList } from './MessageList'
import { RemoteAvatar } from './RemoteAvatar'

interface ChatWindowProps {
  activeChat: ChatDto
  onShowInfo: () => void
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

export const ChatWindow = ({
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
}: ChatWindowProps) => {
  const [inputText, setInputText] = useState('')
  const [editedMessageId, setEditedMessageId] = useState<string | null>(null)
  const [replyingMessageId, setReplyingMessageId] = useState<string | null>(
    null,
  )
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)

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
    setInputText(content)
  }, [])

  if (!activeChat.id) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#f9fafb] h-full">
        <p className="text-gray-400 text-[10px] tracking-[0.5em] font-black uppercase opacity-50">
          Whisper Secure
        </p>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-[#f9fafb] h-full overflow-hidden">
      <div className="h-16 flex-none border-b border-gray-100 flex items-center justify-between px-6 bg-white z-10 shadow-sm">
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={onShowInfo}
        >
          <RemoteAvatar
            link={partner?.pfpLink || undefined}
            initial={chatDisplayName[0] ?? '?'}
            className="w-10 h-10 border border-gray-100 group-hover:border-[#348F96] transition-all duration-300"
          />
          <div>
            <span className="text-[#111] font-bold block transition-colors group-hover:text-[#2D6BA3]">
              {chatDisplayName}
            </span>
            {isPartnerTyping ? (
              <span className="text-[10px] text-[#348F96] font-black animate-pulse uppercase tracking-widest">
                Друкує...
              </span>
            ) : (
              <span className="text-[10px] text-gray-400 font-black uppercase tracking-tighter">
                Connected
              </span>
            )}
          </div>
        </div>
        <div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsConfirmModalOpen(true)}
            className="text-gray-400 hover:text-[#A32D2D] hover:bg-red-50 rounded-xl transition-all"
          >
            <Trash className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onShowInfo}
            className="text-gray-400 hover:text-[#2D6BA3] hover:bg-blue-50 rounded-xl transition-all"
          >
            <Info className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <ConfirmModal
        isOpen={isConfirmModalOpen}
        onSelect={(answer: boolean) => {
          if (answer) void onChatRemoval()
          setIsConfirmModalOpen(false)
        }}
        title="Видалити чат?"
        details={`Видалення чату з користувачем ${chatDisplayName} є незворотньою дією. Ви впевнені?`}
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
        chatId={activeChat.id}
        inputText={inputText}
        onInputTextChange={setInputText}
        editedMessageId={editedMessageId}
        onEditedMessageIdChange={setEditedMessageId}
        replyingMessageId={replyingMessageId}
        onReplyingMessageIdChange={setReplyingMessageId}
        onSendMessage={onSendMessage}
        onMessageEdit={onMessageEdit}
      />
    </div>
  )
}
