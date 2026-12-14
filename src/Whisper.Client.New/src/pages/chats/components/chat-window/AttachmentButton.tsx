import { memo, type RefObject } from 'react'
import { Loader2, Paperclip } from 'lucide-react'
import { Button } from '../../../../shared/components/button'

interface AttachmentButtonProps {
  inputRef: RefObject<HTMLInputElement | null>
  isUploading: boolean
}

export const AttachmentButton = memo(function AttachmentButton({
  inputRef,
  isUploading,
}: AttachmentButtonProps) {
  return (
    <Button
      type="button"
      onClick={() => !isUploading && inputRef.current?.click()}
      variant="ghost"
      size="icon"
      className="text-gray-400 hover:text-[#348F96] rounded-xl transition-colors"
      disabled={isUploading}
      aria-label="Додати вкладення"
    >
      {isUploading ? (
        <Loader2 className="w-5 h-5 animate-spin text-[#348F96]" />
      ) : (
        <Paperclip className="w-5 h-5" />
      )}
    </Button>
  )
})
