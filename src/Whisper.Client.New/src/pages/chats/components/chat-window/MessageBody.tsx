import { memo } from 'react'
import { MarkdownRenderer } from './MarkdownRenderer'
import { SecureAttachment } from './SecureAttachments'
import { normalizeChatAttachment } from '../../helpers/chatHelper'
import type { MessageDto } from '../../types/chat'

interface MessageBodyProps {
  message: MessageDto
  plainText: string | undefined
  isMine: boolean
}

const mediaFileExtensions = ['.gif', '.png', '.jpg', '.jpeg', '.webp']

export const MessageBody = memo(function MessageBody({
  message,
  plainText,
  isMine,
}: MessageBodyProps) {
  const hasAttachments = message.attachments.length > 0
  const isTextEmptyOrPlaceholder =
    !plainText || plainText === '...' || plainText.startsWith('#Init')
  const shouldRenderTextBubble =
    !isTextEmptyOrPlaceholder ||
    (!hasAttachments && !plainText?.startsWith('#Init'))

  return (
    <>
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
    </>
  )
})
