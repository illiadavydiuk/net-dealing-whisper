import { memo, useLayoutEffect } from 'react'
import { SendHorizonal } from 'lucide-react'
import { Button } from '../../../../shared/components/button'
import { useComposerContext } from '../../hooks/useComposerContext'

export const SendButton = memo(function SendButton() {
  const { sendButtonRef, updateSendButton } = useComposerContext()
  useLayoutEffect(() => {
    updateSendButton()
  }, [updateSendButton])

  return (
    <Button
      type="submit"
      ref={sendButtonRef}
      size="icon"
      className="rounded-xl bg-gradient-to-r from-[#64B59D] via-[#348F96] to-[#2D6BA3] hover:opacity-90 disabled:from-gray-200 disabled:to-gray-300 disabled:text-gray-400 text-white w-10 h-10 shadow-md active:scale-95 transition-all duration-300 border-none"
      aria-label="Надіслати повідомлення"
    >
      <SendHorizonal className="w-5 h-5" />
    </Button>
  )
})
