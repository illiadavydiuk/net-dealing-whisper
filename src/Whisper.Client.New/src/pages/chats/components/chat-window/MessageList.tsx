import { memo, useEffect, useRef } from 'react'
import { Check, CheckCheck, Edit, Reply, Send, Trash } from 'lucide-react'
import { Button } from '../../../../shared/components/button'
import { ScrollArea } from '../../../../shared/components/scroll-area'
import type { UserDto } from '../../../../shared/types/user'
import { normalizeChatAttachment } from '../../helpers/chatHelper'
import { DeliveryStatus, type MessageDto } from '../../types/chat'
import { MarkdownRenderer } from './MarkdownRenderer'
import { SecureAttachment } from './SecureAttachments'

interface MessageListProps {
  chatId: string
  messages: MessageDto[]
  decryptedMessages: Record<string, string>
  currentUserId: string | null
  isPartnerTyping: boolean
  activeChatMembers?: UserDto[]
  replyingMessageId: string | null
  onMessageRead: (messageId: string) => void
  onReply: (messageId: string) => void
  onEdit: (message: MessageDto, content: string) => void
  onRemove: (messageId: string) => void
}

const mediaFileExtensions = ['.gif', '.png', '.jpg', '.jpeg', '.webp']

interface MessageRowProps {
  message: MessageDto
  plainText: string | undefined
  parentMessagePlainText: string | undefined
  parentMessageOwnerName: string | undefined
  isMine: boolean
  isReplying: boolean
  onReply: (messageId: string) => void
  onEdit: (message: MessageDto, content: string) => void
  onRemove: (messageId: string) => void
}

const MessageRow = memo(function MessageRow({
  message,
  plainText,
  parentMessagePlainText,
  parentMessageOwnerName,
  isMine,
  isReplying,
  onReply,
  onEdit,
  onRemove,
}: MessageRowProps) {
  const hasAttachments = message.attachments.length > 0
  const isTextEmptyOrPlaceholder =
    !plainText || plainText === '...' || plainText.startsWith('#Init')
  const shouldRenderTextBubble =
    !isTextEmptyOrPlaceholder ||
    (!hasAttachments && !plainText?.startsWith('#Init'))

  return (
    <li
      className={`${isMine ? 'justify-end' : 'justify-start'} ${
        isReplying
          ? !isMine
            ? 'bg-gray-200 rounded-md pl-2 py-[6px]'
            : 'bg-gray-200 rounded-md pr-2 py-[6px]'
          : ''
      } flex animate-in fade-in slide-in-from-bottom-2 duration-300`}
    >
      <article
        className={`group relative p-4 rounded-2xl max-w-[80%] text-sm shadow-sm ${
          isMine
            ? 'bg-linear-[135deg] from-[#64B59D] via-[#348F96] to-[#2D6BA3] text-white rounded-tr-none font-medium shadow-blue-900/5'
            : 'bg-white border border-gray-100 text-[#222] rounded-tl-none'
        }`}
      >
        {isMine ? (
          <div className="absolute hidden group-hover:flex group-focus-within:flex -top-9 right-0 h-10 pb-2">
            <div className="h-full p-[1px] text-black bg-linear-[135deg] from-[#64B59D] via-[#348F96] to-[#2D6BA3] overflow-hidden rounded-md">
              <div className="flex justify-left bg-white rounded-[7px] h-full p-[1.5px]">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Відповісти на повідомлення"
                  className="h-full w-7 hover:bg-gray-300/50 rounded-sm"
                  onClick={() => onReply(message.id)}
                >
                  <Reply className="w-5 h-5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Редагувати повідомлення"
                  className="h-full w-7 hover:bg-gray-300/50 rounded-sm"
                  onClick={() => onEdit(message, plainText ?? '')}
                >
                  <Edit className="w-5 h-5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Видалити повідомлення"
                  className="h-full w-7 text-red-800 hover:text-red-800 hover:bg-red-300/30 rounded-sm"
                  onClick={() => onRemove(message.id)}
                >
                  <Trash className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="absolute hidden group-hover:flex group-focus-within:flex -top-9 left-0 h-10 w-16 pr-[31px] pb-2">
            <div className="h-full p-[1px] text-black bg-gray-300 overflow-hidden rounded-md">
              <div className="flex justify-left bg-white rounded-[7px] h-full p-[1.5px]">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Відповісти на повідомлення"
                  className="h-full w-7 hover:bg-gray-300/50 rounded-sm"
                  onClick={() => onReply(message.id)}
                >
                  <Reply className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {message.parentMessageId &&
          message.parentMessageId !==
            '00000000-0000-0000-0000-000000000000' && (
            <div>
              <p className="text-[13px]">
                ↪ @{parentMessageOwnerName} -{' '}
                {parentMessagePlainText?.length &&
                parentMessagePlainText.length > 80
                  ? `${parentMessagePlainText.substring(0, 77)}...`
                  : parentMessagePlainText}
              </p>
              <hr className="my-1" />
            </div>
          )}

        {shouldRenderTextBubble && (
          <div>
            {mediaFileExtensions.some((extension) =>
              plainText?.endsWith(extension),
            ) && !hasAttachments ? (
              <img
                src={plainText}
                alt=""
                className="max-w-md h-auto rounded-lg shadow-sm"
              />
            ) : (
              <MarkdownRenderer content={plainText ?? ''} isMine={isMine} />
            )}
          </div>
        )}

        {hasAttachments && (
          <div
            className={`${shouldRenderTextBubble ? 'mt-2' : ''} space-y-2 flex flex-col`}
          >
            {message.attachments.map((file) => {
              const attachment = normalizeChatAttachment(file)
              const attachmentKey =
                attachment?.attachmentId ||
                attachment?.AttachmentId ||
                attachment?._id ||
                (typeof file === 'string' ? file : JSON.stringify(file))
              return (
                <SecureAttachment
                  key={`${message.id}-${attachmentKey}`}
                  file={file}
                  isMine={isMine}
                />
              )
            })}
          </div>
        )}

        <div className="flex justify-end mt-1.5">
          {(isMine && message.deliveryStatus === DeliveryStatus.Delivered && (
            <Check className="w-3 h-3" />
          )) ||
            (isMine && message.deliveryStatus === DeliveryStatus.Read && (
              <CheckCheck className="w-3 h-3" />
            )) ||
            (isMine && <Send className="w-3 h-3" />)}
          <div
            className={`text-[9px] ml-2 font-bold uppercase tracking-tighter text-right opacity-60 ${isMine ? 'text-white' : 'text-gray-400'}`}
          >
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
        </div>
      </article>
    </li>
  )
})

export const MessageList = memo(function MessageList({
  chatId,
  messages,
  decryptedMessages,
  currentUserId,
  isPartnerTyping,
  activeChatMembers,
  replyingMessageId,
  onMessageRead,
  onReply,
  onEdit,
  onRemove,
}: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const readMessageIds = useRef(new Set<string>())
  const messagesById = new Map(messages.map((message) => [message.id, message]))
  const membersById = new Map(
    (activeChatMembers ?? []).map((member) => [member.id, member]),
  )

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

  return (
    <section aria-label="Повідомлення чату" className="flex-1 min-h-0 relative">
      <ScrollArea ref={scrollRef} type="scroll" className="h-full w-full">
        <ol className="list-none p-6 space-y-4 max-w-3xl mx-auto">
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
                isReplying={replyingMessageId === message.id}
                onReply={onReply}
                onEdit={onEdit}
                onRemove={onRemove}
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
