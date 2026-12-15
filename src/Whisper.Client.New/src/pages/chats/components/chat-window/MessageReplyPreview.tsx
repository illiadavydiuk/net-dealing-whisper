import { memo } from 'react'

interface MessageReplyPreviewProps {
  ownerName: string | undefined
  content: string | undefined
}

export const MessageReplyPreview = memo(function MessageReplyPreview({
  ownerName,
  content,
}: MessageReplyPreviewProps) {
  const preview =
    content && content.length > 80 ? `${content.substring(0, 77)}...` : content

  return (
    <div>
      <p className="text-[13px]">
        ↪ @{ownerName} - {preview}
      </p>
      <hr className="my-1" />
    </div>
  )
})
