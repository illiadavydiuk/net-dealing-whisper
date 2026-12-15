import { memo, useEffect, useRef } from 'react'
import { ScrollArea } from '../../../../shared/components/scroll-area'
import { MessageRow } from './MessageRow'
import { DeliveryStatus, type MessageDto } from '../../types/chat'
import {
  useChatActions,
  useChatMessages,
  useChatSession,
} from '../../contexts/ChatSessionContext'
import { useChatStore } from '../../stores/useChatStore'

interface MessageListProps {
  onEdit: (message: MessageDto, content: string) => void
}

export const MessageList = memo(function MessageList({
  onEdit,
}: MessageListProps) {
  const { activeChat, currentUserId, activeChatMembers, isPartnerTyping } =
    useChatSession()
  const { messages, decryptedMessages } = useChatMessages()
  const { onMessageRead, onMessageRemove } = useChatActions()
  const onReply = useChatStore((state) => state.setReplyingMessageId)
  const chatId = activeChat?.id ?? ''
  const scrollRef = useRef<HTMLDivElement>(null)
  const readMessageIds = useRef(new Set<string>())

  useEffect(() => {
    for (const message of messages) {
      if (
        message.senderId !== currentUserId &&
        message.deliveryStatus !== DeliveryStatus.Read &&
        !readMessageIds.current.has(message.id)
      ) {
        readMessageIds.current.add(message.id)
        onMessageRead(message.id)
      }
    }
  }, [chatId, currentUserId, messages, onMessageRead])

  useEffect(() => {
    const timer = setTimeout(() => {
      const viewport = scrollRef.current?.querySelector(
        '[data-radix-scroll-area-viewport]',
      )
      viewport?.scrollTo({
        top: viewport.scrollHeight,
        behavior: 'smooth',
      })
    }, 100)

    return () => clearTimeout(timer)
  }, [messages, isPartnerTyping])

  const messagesById = new Map(messages.map((message) => [message.id, message]))
  const membersById = new Map(
    activeChatMembers.map((member) => [member.id, member]),
  )

  return (
    <section
      aria-label="Повідомлення чату"
      className="order-1 flex-1 min-h-0 relative"
    >
      <ScrollArea ref={scrollRef} type="scroll" className="h-full w-full">
        <ol
          data-chat-message-list
          className="list-none p-6 space-y-4 max-w-3xl mx-auto"
        >
          {messages.map((message) => {
            const parentMessage = message.parentMessageId
              ? messagesById.get(message.parentMessageId)
              : undefined
            const parentMessageOwner = parentMessage
              ? membersById.get(parentMessage.senderId)
              : undefined

            return (
              <MessageRow
                key={message.id}
                message={message}
                plainText={decryptedMessages[message.id]}
                parentMessagePlainText={
                  parentMessage ? decryptedMessages[parentMessage.id] : '?'
                }
                parentMessageOwnerName={
                  parentMessageOwner?.displayName ||
                  parentMessageOwner?.username
                }
                isMine={message.senderId === currentUserId}
                onReply={onReply}
                onEdit={onEdit}
                onRemove={onMessageRemove}
              />
            )
          })}

          {isPartnerTyping && (
            <li
              aria-label="Співрозмовник набирає повідомлення"
              className="flex justify-start animate-in fade-in duration-300"
            >
              <div className="bg-white border border-gray-100 px-4 py-3 rounded-2xl rounded-tl-none flex gap-1.5 items-center shadow-sm">
                <span className="w-1.5 h-1.5 bg-[#64B59D] rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 bg-[#348F96] rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 bg-[#2D6BA3] rounded-full animate-bounce" />
              </div>
            </li>
          )}
        </ol>
      </ScrollArea>
    </section>
  )
})
