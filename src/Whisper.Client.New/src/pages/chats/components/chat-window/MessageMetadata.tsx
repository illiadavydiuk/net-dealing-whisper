import { memo } from 'react'
import { Check, CheckCheck, Send } from 'lucide-react'
import { DeliveryStatus, type MessageDto } from '../../types/chat'

interface MessageMetadataProps {
  message: MessageDto
  isMine: boolean
}

export const MessageMetadata = memo(function MessageMetadata({
  message,
  isMine,
}: MessageMetadataProps) {
  return (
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
  )
})
