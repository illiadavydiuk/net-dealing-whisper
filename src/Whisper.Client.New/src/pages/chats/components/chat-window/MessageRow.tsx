import type { MessageDto } from '../../types/chat'
import { memo, type KeyboardEvent } from 'react'
import { MessageActions } from './MessageActions'
import { MessageBody } from './MessageBody'
import { MessageMetadata } from './MessageMetadata'
import { MessageReplyPreview } from './MessageReplyPreview'
import { useChatStore } from '../../stores/useChatStore'

interface MessageRowProps {
  message: MessageDto
  plainText: string | undefined
  parentMessagePlainText: string | undefined
  parentMessageOwnerName: string | undefined
  isMine: boolean
  onReply: (messageId: string) => void
  onEdit: (message: MessageDto, content: string) => void
  onRemove: (messageId: string) => void | Promise<void>
}

export const MessageRow = memo(function MessageRow({
  message,
  plainText,
  parentMessagePlainText,
  parentMessageOwnerName,
  isMine,
  onReply,
  onEdit,
  onRemove,
}: MessageRowProps) {
  const isReplying = useChatStore(
    (state) => state.replyingMessageId === message.id,
  )

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (
      event.target !== event.currentTarget ||
      (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')
    ) {
      return
    }

    const messageList = event.currentTarget.closest('[data-chat-message-list]')
    const rows = Array.from(
      messageList?.querySelectorAll<HTMLElement>('[data-chat-message-row]') ??
        [],
    )
    const currentIndex = rows.indexOf(event.currentTarget)
    const nextIndex = currentIndex + (event.key === 'ArrowUp' ? -1 : 1)
    const nextMessage = rows[nextIndex]

    event.preventDefault()
    if (nextMessage) {
      nextMessage.focus()
    } else if (event.key === 'ArrowDown') {
      document.getElementById('chat-message-input')?.focus()
    }
  }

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
        data-chat-message-row
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className={`group relative p-4 rounded-2xl max-w-[80%] text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6BA3] focus-visible:ring-offset-2 ${
          isMine
            ? 'bg-linear-[135deg] from-[#64B59D] via-[#348F96] to-[#2D6BA3] text-white rounded-tr-none font-medium shadow-blue-900/5'
            : 'bg-white border border-gray-100 text-[#222] rounded-tl-none'
        }`}
      >
        <MessageActions
          message={message}
          plainText={plainText}
          isMine={isMine}
          onReply={onReply}
          onEdit={onEdit}
          onRemove={onRemove}
        />

        {message.parentMessageId &&
          message.parentMessageId !==
            '00000000-0000-0000-0000-000000000000' && (
            <MessageReplyPreview
              ownerName={parentMessageOwnerName}
              content={parentMessagePlainText}
            />
          )}

        <MessageBody message={message} plainText={plainText} isMine={isMine} />

        <MessageMetadata message={message} isMine={isMine} />
      </article>
    </li>
  )
})
