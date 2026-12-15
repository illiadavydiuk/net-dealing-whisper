import { memo } from 'react'
import { Edit, Reply, Trash } from 'lucide-react'
import { Button } from '../../../../shared/components/button'
import type { MessageDto } from '../../types/chat'

interface MessageActionsProps {
  message: MessageDto
  plainText: string | undefined
  isMine: boolean
  onReply: (messageId: string) => void
  onEdit: (message: MessageDto, content: string) => void
  onRemove: (messageId: string) => void | Promise<void>
}

export const MessageActions = memo(function MessageActions({
  message,
  plainText,
  isMine,
  onReply,
  onEdit,
  onRemove,
}: MessageActionsProps) {
  return isMine ? (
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
            onClick={() => void onRemove(message.id)}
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
  )
})
