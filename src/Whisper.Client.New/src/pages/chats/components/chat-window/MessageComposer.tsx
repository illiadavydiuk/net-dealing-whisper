import {
  forwardRef,
  memo,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import type { ChangeEvent } from 'react'
import { parseUploadedAttachment } from '../../helpers/chatHelper'
import agent from '../../../../shared/api/agent'
import type { UploadedChatAttachment } from '../../types/chat'
import { AttachmentButton } from './AttachmentButton'
import { ComposerActions } from './ComposerActions'
import { ComposerDraft } from './ComposerDraft'
import { PendingAttachments } from './PendingAttachments'
import { SendButton } from './SendButton'
import type {
  MessageComposerHandle,
  MessageComposerProps,
} from '../../types/messages'

// export type { MessageComposerHandle } from '../../types/messages'

export const MessageComposer = memo(
  forwardRef<MessageComposerHandle, MessageComposerProps>(
    function MessageComposer(
      {
        chatIdRef,
        editedMessageId,
        replyingMessageId,
        onEditedMessageIdChange,
        onReplyingMessageIdChange,
        onSendMessage,
        onMessageEdit,
      },
      ref,
    ) {
      const [pendingAttachments, setPendingAttachments] = useState<
        UploadedChatAttachment[]
      >([])
      const [isUploading, setIsUploading] = useState(false)
      const canSendTextRef = useRef(false)
      const pendingAttachmentsRef = useRef(pendingAttachments)
      const isUploadingRef = useRef(isUploading)
      const sendButtonRef = useRef<HTMLButtonElement>(null)
      const fileInputRef = useRef<HTMLInputElement>(null)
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

      const handleDraftAvailabilityChange = useCallback((canSend: boolean) => {
        if (canSendTextRef.current === canSend) return
        canSendTextRef.current = canSend
        if (sendButtonRef.current) {
          sendButtonRef.current.disabled =
            (!canSend && pendingAttachmentsRef.current.length === 0) ||
            isUploadingRef.current
        }
      }, [])

      const handleFileChange = useCallback(
        async (event: ChangeEvent<HTMLInputElement>) => {
          const files = event.target.files
          if (!files || files.length === 0) return

          setIsUploading(true)
          try {
            const uploadedFiles: UploadedChatAttachment[] = []
            for (const file of Array.from(files)) {
              const response: unknown = await agent.Media.upload(file)
              uploadedFiles.push(parseUploadedAttachment(response))
            }
            setPendingAttachments((previous) => [...previous, ...uploadedFiles])
            if (fileInputRef.current) fileInputRef.current.value = ''
          } catch (error) {
            console.error('File upload failed:', error)
            alert('Could not upload the media file.')
          } finally {
            setIsUploading(false)
          }
        },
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
      const handleRemoveAttachment = useCallback((attachmentId: string) => {
        setPendingAttachments((previous) =>
          previous.filter(
            (attachment) => attachment.attachmentId !== attachmentId,
          ),
        )
      }, [])
      const clearAttachments = useCallback(() => {
        setPendingAttachments([])
      }, [])

      pendingAttachmentsRef.current = pendingAttachments
      isUploadingRef.current = isUploading

      return (
        <form
          aria-label="Форма надсилання повідомлення"
          onSubmit={(event) => {
            event.preventDefault()
            draftRef.current?.send()
          }}
          className="flex-none p-4 bg-white border-t border-gray-100 flex flex-col gap-2"
        >
          <PendingAttachments
            attachments={pendingAttachments}
            onRemove={handleRemoveAttachment}
          />

          <div className="max-w-3xl mx-auto w-full flex gap-1 items-center bg-gray-50 p-1.5 rounded-2xl border border-gray-200 focus-within:border-[#348F96]/40 focus-within:ring-4 focus-within:ring-[#348F96]/5 transition-all duration-300">
            <input
              id="chat-attachments"
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="sr-only"
              tabIndex={-1}
              multiple
            />
            <label className="sr-only" htmlFor="chat-attachments">
              Додати вкладення
            </label>
            <AttachmentButton
              inputRef={fileInputRef}
              isUploading={isUploading}
            />
            <label className="sr-only" htmlFor="chat-message-input">
              Повідомлення
            </label>
            <ComposerDraft
              ref={draftRef}
              chatIdRef={chatIdRef}
              editedMessageId={editedMessageId}
              replyingMessageId={replyingMessageId}
              attachments={pendingAttachments}
              onEditedMessageIdChange={onEditedMessageIdChange}
              onReplyingMessageIdChange={onReplyingMessageIdChange}
              onSendMessage={onSendMessage}
              onMessageEdit={onMessageEdit}
              clearAttachments={clearAttachments}
              onDraftAvailabilityChange={handleDraftAvailabilityChange}
              isUploading={isUploading}
            />
            <ComposerActions
              onAddEmoji={handleAddEmoji}
              onSendGif={handleSendGif}
            />
            <SendButton
              buttonRef={sendButtonRef}
              disabled={
                (!canSendTextRef.current && pendingAttachments.length === 0) ||
                isUploading
              }
            />
          </div>
        </form>
      )
    },
  ),
)
