import { memo, useEffect, useRef } from 'react'
import { Check, CheckCheck, Edit, Reply, Send, Trash } from 'lucide-react'
import { Button } from '../../../shared/components/button'
import { ScrollArea } from '../../../shared/components/scroll-area'
import type { UserDto } from '../../../shared/types/user'
import { normalizeChatAttachment } from '../helpers/chatHelper'
import { DeliveryStatus, type MessageDto } from '../types/chat'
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
    <div className="flex-1 min-h-0 relative">
      <ScrollArea ref={scrollRef} className="h-full w-full">
        <div className="p-6 space-y-4 max-w-3xl mx-auto">
          {messages.map((message) => {
            const isMine = message.senderId === currentUserId
            const plainText = decryptedMessages[message.id]
            const hasAttachments = message.attachments.length > 0
            const parentMessage = messages.find(
              (candidate) => candidate.id === message.parentMessageId,
            )
            const parentMessagePlainText = parentMessage
              ? decryptedMessages[parentMessage.id]
              : '?'
            const parentMessageOwner = activeChatMembers?.find(
              (member) => member.id === parentMessage?.senderId,
            )
            const isTextEmptyOrPlaceholder =
              !plainText || plainText === '...' || plainText.startsWith('#Init')
            const shouldRenderTextBubble =
              !isTextEmptyOrPlaceholder ||
              (!hasAttachments && !plainText?.startsWith('#Init'))

            return (
              <div
                key={message.id}
                className={`${isMine ? 'justify-end' : 'justify-start'} ${
                  replyingMessageId === message.id
                    ? !isMine
                      ? 'bg-gray-200 rounded-md pl-2 py-[6px]'
                      : 'bg-gray-200 rounded-md pr-2 py-[6px]'
                    : ''
                } flex animate-in fade-in slide-in-from-bottom-2 duration-300`}
              >
                <div
                  className={`group relative p-4 rounded-2xl max-w-[80%] text-sm shadow-sm ${
                    isMine
                      ? 'bg-linear-[135deg] from-[#64B59D] via-[#348F96] to-[#2D6BA3] text-white rounded-tr-none font-medium shadow-blue-900/5'
                      : 'bg-white border border-gray-100 text-[#222] rounded-tl-none'
                  }`}
                >
                  {isMine ? (
                    <div className="absolute hidden group-hover:inline -top-9 right-0 h-10 pb-2">
                      <div className="h-full p-[1px] text-black bg-linear-[135deg] from-[#64B59D] via-[#348F96] to-[#2D6BA3] overflow-hidden rounded-md">
                        <div className="flex justify-left bg-white rounded-[7px] h-full p-[1.5px]">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-full w-7 hover:bg-gray-300/50 rounded-sm"
                            onClick={() => onReply(message.id)}
                          >
                            <Reply className="w-5 h-5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-full w-7 hover:bg-gray-300/50 rounded-sm"
                            onClick={() => onEdit(message, plainText ?? '')}
                          >
                            <Edit className="w-5 h-5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-full w-7 text-red-800 hover:text-red-800 hover:bg-red-300/30 rounded-sm"
                            onClick={() => onRemove(message.id)}
                          >
                            <Trash className="w-5 h-5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="absolute hidden group-hover:inline -top-9 left-0 h-10 w-16 pr-[31px] pb-2">
                      <div className="h-full p-[1px] text-black bg-gray-300 overflow-hidden rounded-md">
                        <div className="flex justify-left bg-white rounded-[7px] h-full p-[1.5px]">
                          <Button
                            variant="ghost"
                            size="icon"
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
                          ↪ @
                          {parentMessageOwner?.displayName ||
                            parentMessageOwner?.username}{' '}
                          -{' '}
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
                        <MarkdownRenderer
                          content={plainText ?? ''}
                          isMine={isMine}
                        />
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
                          (typeof file === 'string'
                            ? file
                            : JSON.stringify(file))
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
                    {(isMine &&
                      message.deliveryStatus === DeliveryStatus.Delivered && (
                        <Check className="w-3 h-3" />
                      )) ||
                      (isMine &&
                        message.deliveryStatus === DeliveryStatus.Read && (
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
                </div>
              </div>
            )
          })}

          {isPartnerTyping && (
            <div className="flex justify-start animate-in fade-in duration-300">
              <div className="bg-white border border-gray-100 px-4 py-3 rounded-2xl rounded-tl-none flex gap-1.5 items-center shadow-sm">
                <span className="w-1.5 h-1.5 bg-[#64B59D] rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 bg-[#348F96] rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 bg-[#2D6BA3] rounded-full animate-bounce" />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
})
