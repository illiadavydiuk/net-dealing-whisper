import {
  forwardRef,
  memo,
  useCallback,
  useImperativeHandle,
  useRef,
} from 'react'
import { AttachmentButton } from './AttachmentButton'
import { ComposerActions } from './ComposerActions'
import { ComposerDraft } from './ComposerDraft'
import { PendingAttachments } from './PendingAttachments'
import { SendButton } from './SendButton'
import type { MessageComposerHandle } from '../../types/messages'
import { ComposerStateContext } from '../../contexts/ComposerStateContext'
import { useComposerState } from '../../hooks/useComposerState'
import { useChatActions } from '../../contexts/ChatSessionContext'

export const MessageComposer = memo(
  forwardRef<MessageComposerHandle>(function MessageComposer(_props, ref) {
    const composerState = useComposerState()
    const { onSendMessage } = useChatActions()
    const draftRef = useRef<MessageComposerHandle>(null)

    useImperativeHandle(
      ref,
      () => ({
        setValue: (value) => draftRef.current?.setValue(value),
        appendValue: (value) => draftRef.current?.appendValue(value),
        send: () => draftRef.current?.send(),
        stopTyping: () => draftRef.current?.stopTyping(),
      }),
      [],
    )

    const handleAddEmoji = useCallback(
      (emoji: string) => draftRef.current?.appendValue(emoji),
      [],
    )
    const handleSendGif = useCallback(
      (gifLink: string) => {
        if (gifLink) void onSendMessage(gifLink, null)
      },
      [onSendMessage],
    )

    return (
      <ComposerStateContext.Provider value={composerState}>
        <form
          aria-label="Форма надсилання повідомлення"
          onSubmit={(event) => {
            event.preventDefault()
            draftRef.current?.send()
          }}
          className="order-3 flex-none p-4 bg-white border-t border-gray-100 flex flex-col gap-2"
        >
          <div className="max-w-3xl mx-auto w-full flex gap-1 items-center bg-gray-50 p-1.5 rounded-2xl border border-gray-200 focus-within:border-[#348F96]/40 focus-within:ring-4 focus-within:ring-[#348F96]/5 transition-all duration-300">
            <input
              id="chat-attachments"
              type="file"
              ref={composerState.fileInputRef}
              onChange={composerState.handleFileChange}
              className="sr-only"
              tabIndex={-1}
              multiple
            />
            <label className="sr-only" htmlFor="chat-attachments">
              Додати вкладення
            </label>
            <label className="sr-only" htmlFor="chat-message-input">
              Повідомлення
            </label>
            <ComposerDraft ref={draftRef} />
            <AttachmentButton
              inputRef={composerState.fileInputRef}
              isUploading={composerState.isUploading}
            />
            <ComposerActions
              onAddEmoji={handleAddEmoji}
              onSendGif={handleSendGif}
            />
            <SendButton />
          </div>
        </form>
        <PendingAttachments className="order-2" />
      </ComposerStateContext.Provider>
    )
  }),
)
