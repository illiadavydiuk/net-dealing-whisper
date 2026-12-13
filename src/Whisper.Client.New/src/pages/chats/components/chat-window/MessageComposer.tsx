import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import type { ChangeEvent, KeyboardEvent, RefObject } from 'react'
import {
  FileText,
  Loader2,
  Paperclip,
  SendHorizonal,
  Smile,
  SquarePlay,
  X,
} from 'lucide-react'
import agent from '../../../../shared/api/agent'
import { Button } from '../../../../shared/components/button'
import chatSocketService from '../../services/ChatSocketService'
import { parseUploadedAttachment } from '../../helpers/chatHelper'
import type {
  ChatAttachmentDto,
  UploadedChatAttachment,
} from '../../types/chat'
import { EmojiModal } from './EmojiModal'
import { GifsModal } from './GifsModal'
import { MarkdownInput } from './MarkdownInput'

interface MessageComposerProps {
  chatIdRef: RefObject<string>
  editedMessageId: string | null
  onEditedMessageIdChange: (id: string | null) => void
  replyingMessageId: string | null
  onReplyingMessageIdChange: (id: string | null) => void
  onSendMessage: (
    content: string,
    parentMessageId: string | null,
    attachments?: ChatAttachmentDto[],
  ) => void | Promise<void>
  onMessageEdit: (
    id: string,
    content: string,
    attachments?: ChatAttachmentDto[],
  ) => void | Promise<void>
}

export interface MessageComposerHandle {
  setValue: (value: string) => void
  appendValue: (value: string) => void
  send: () => void
  stopTyping: () => void
}

const ComposerActions = memo(function ComposerActions({
  onAddEmoji,
  onSendGif,
}: {
  onAddEmoji: (emoji: string) => void
  onSendGif: (gifLink: string) => void
}) {
  const [isEmojiModalOpen, setIsEmojiModalOpen] = useState(false)
  const [isGifsModalOpen, setIsGifsModalOpen] = useState(false)

  return (
    <>
      <Button
        type="button"
        onClick={() => {
          setIsGifsModalOpen((open) => !open)
          setIsEmojiModalOpen(false)
        }}
        aria-label="Відкрити вибір GIF"
        variant="ghost"
        size="icon"
        className="text-gray-400 hover:text-[#348F96] rounded-xl transition-colors -mr-2"
      >
        <SquarePlay className="w-5 h-5" />
      </Button>
      <div className="relative">
        <div className="absolute bottom-10 -left-[448px]">
          <GifsModal
            isOpen={isGifsModalOpen}
            onSelect={(gifLink) => {
              setIsGifsModalOpen(false)
              onSendGif(gifLink)
            }}
          />
        </div>
      </div>
      <Button
        type="button"
        onClick={() => {
          setIsEmojiModalOpen((open) => !open)
          setIsGifsModalOpen(false)
        }}
        aria-label="Відкрити вибір емодзі"
        variant="ghost"
        size="icon"
        className="text-gray-400 hover:text-[#348F96] rounded-xl transition-colors"
      >
        <Smile className="w-5 h-5" />
      </Button>
      <div className="relative">
        <div className="absolute bottom-10 -left-[448px]">
          <EmojiModal
            isOpen={isEmojiModalOpen}
            onSelect={(emoji) => {
              setIsEmojiModalOpen(false)
              if (emoji) onAddEmoji(emoji)
            }}
          />
        </div>
      </div>
    </>
  )
})

const PendingAttachments = memo(function PendingAttachments({
  attachments,
  onRemove,
}: {
  attachments: UploadedChatAttachment[]
  onRemove: (attachmentId: string) => void
}) {
  if (attachments.length === 0) return null

  return (
    <div className="max-w-3xl mx-auto w-full flex flex-wrap gap-2 p-2 bg-gray-50 rounded-xl border border-gray-200 max-h-24 overflow-y-auto">
      {attachments.map((file) => (
        <div
          key={file.attachmentId}
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-slate-200 text-gray-700 rounded-lg text-xs font-bold shadow-sm"
        >
          <FileText className="w-3.5 h-3.5 text-[#348F96]" />
          <span className="truncate max-w-[120px]">
            {file.name || file.Name || 'File'}
          </span>
          <button
            type="button"
            onClick={() => onRemove(file.attachmentId)}
            aria-label={`Видалити вкладення ${file.name || file.Name || 'файл'}`}
            className="p-0.5 hover:bg-red-50 rounded text-gray-400 hover:text-red-500 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}
    </div>
  )
})

const AttachmentButton = memo(function AttachmentButton({
  inputRef,
  isUploading,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>
  isUploading: boolean
}) {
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

const SendButton = memo(function SendButton({
  disabled,
  buttonRef,
}: {
  disabled: boolean
  buttonRef: RefObject<HTMLButtonElement | null>
}) {
  return (
    <Button
      type="submit"
      ref={buttonRef}
      disabled={disabled}
      size="icon"
      className="rounded-xl bg-gradient-to-r from-[#64B59D] via-[#348F96] to-[#2D6BA3] hover:opacity-90 disabled:from-gray-200 disabled:to-gray-300 disabled:text-gray-400 text-white w-10 h-10 shadow-md active:scale-95 transition-all duration-300 border-none"
      aria-label="Надіслати повідомлення"
    >
      <SendHorizonal className="w-5 h-5" />
    </Button>
  )
})

const mapAttachmentsForSignalR = (
  attachments: ChatAttachmentDto[],
): ChatAttachmentDto[] =>
  attachments.map((attachment) => {
    const attachmentId =
      attachment.attachmentId ??
      attachment.AttachmentId ??
      attachment.id ??
      attachment.Id ??
      attachment._id
    const name = attachment.name ?? attachment.Name
    const url = attachment.url ?? attachment.Url
    const contentType = attachment.contentType ?? attachment.ContentType
    const size = attachment.size ?? attachment.Size

    return {
      attachmentId,
      name,
      url,
      contentType,
      size,
      AttachmentId: attachmentId,
      Name: name,
      Url: url,
      ContentType: contentType,
      Size: size,
    }
  })

interface ComposerDraftProps extends MessageComposerProps {
  attachments: UploadedChatAttachment[]
  clearAttachments: () => void
  isUploading: boolean
  onDraftAvailabilityChange: (canSend: boolean) => void
}

const ComposerDraft = memo(
  forwardRef<MessageComposerHandle, ComposerDraftProps>(function ComposerDraft(
    {
      chatIdRef,
      editedMessageId,
      onEditedMessageIdChange,
      replyingMessageId,
      onReplyingMessageIdChange,
      onSendMessage,
      onMessageEdit,
      attachments,
      clearAttachments,
      isUploading,
      onDraftAvailabilityChange,
    },
    ref,
  ) {
    const isLocalTypingRef = useRef(false)
    const typingChatIdRef = useRef<string | null>(null)
    const messageInputRef = useRef<HTMLTextAreaElement>(null)
    const attachmentsRef = useRef(attachments)
    attachmentsRef.current = attachments
    const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const stopTyping = useCallback(() => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
        typingTimeoutRef.current = null
      }
      const typingChatId = typingChatIdRef.current
      if (isLocalTypingRef.current && typingChatId) {
        void chatSocketService.stopTyping(typingChatId)
        isLocalTypingRef.current = false
        typingChatIdRef.current = null
      }
    }, [])

    const updateTyping = useCallback(
      (value: string) => {
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current)
          typingTimeoutRef.current = null
        }

        const chatId = chatIdRef.current
        if (!value.trim() && attachmentsRef.current.length === 0) {
          stopTyping()
          return
        }

        if (!isLocalTypingRef.current) {
          void chatSocketService.startTyping(chatId)
          isLocalTypingRef.current = true
          typingChatIdRef.current = chatId
        }

        typingTimeoutRef.current = setTimeout(stopTyping, 3_000)
      },
      [chatIdRef, stopTyping],
    )

    const updateInputText = useCallback(
      (value: string) => {
        if (messageInputRef.current) messageInputRef.current.value = value
        onDraftAvailabilityChange(Boolean(value.trim()))
        updateTyping(value)
      },
      [onDraftAvailabilityChange, updateTyping],
    )

    const appendInputText = useCallback(
      (value: string) =>
        updateInputText((messageInputRef.current?.value ?? '') + value),
      [updateInputText],
    )

    useEffect(() => {
      if (replyingMessageId) messageInputRef.current?.focus()
    }, [replyingMessageId])

    useEffect(() => {
      updateTyping(messageInputRef.current?.value ?? '')
      return () => {
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
      }
    }, [attachments.length, updateTyping])

    const handleSend = useCallback(() => {
      const text = messageInputRef.current?.value ?? ''
      const attachmentsToSend = attachmentsRef.current
      if (!text.trim() && attachmentsToSend.length === 0) return

      const normalizedAttachments = mapAttachmentsForSignalR(attachmentsToSend)
      if (editedMessageId) {
        void onMessageEdit(editedMessageId, text.trim(), normalizedAttachments)
        onEditedMessageIdChange(null)
        updateInputText('')
        return
      }

      void onSendMessage(text.trim(), replyingMessageId, normalizedAttachments)
      onReplyingMessageIdChange(null)
      updateInputText('')
      clearAttachments()
    }, [
      clearAttachments,
      editedMessageId,
      onMessageEdit,
      onEditedMessageIdChange,
      onReplyingMessageIdChange,
      onSendMessage,
      replyingMessageId,
      updateInputText,
    ])

    const handleKeyDown = useCallback(
      (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault()
          handleSend()
        } else if (event.key === 'Escape') {
          event.preventDefault()
          onReplyingMessageIdChange(null)
          onEditedMessageIdChange(null)
          updateInputText('')
        }
      },
      [
        handleSend,
        onEditedMessageIdChange,
        onReplyingMessageIdChange,
        updateInputText,
      ],
    )

    useImperativeHandle(
      ref,
      () => ({
        setValue: updateInputText,
        appendValue: appendInputText,
        send: handleSend,
        stopTyping,
      }),
      [appendInputText, handleSend, stopTyping, updateInputText],
    )

    return (
      <MarkdownInput
        ref={messageInputRef}
        onChange={updateInputText}
        onKeyDown={handleKeyDown}
        placeholder={
          isUploading ? 'Media is uploading...' : 'Write a message...'
        }
        disabled={isUploading}
      />
    )
  }),
)

export const MessageComposer = memo(
  forwardRef<MessageComposerHandle, MessageComposerProps>(
    function MessageComposer(
      {
        chatIdRef,
        editedMessageId,
        onEditedMessageIdChange,
        replyingMessageId,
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
      pendingAttachmentsRef.current = pendingAttachments
      isUploadingRef.current = isUploading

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
              onEditedMessageIdChange={onEditedMessageIdChange}
              replyingMessageId={replyingMessageId}
              onReplyingMessageIdChange={onReplyingMessageIdChange}
              onSendMessage={onSendMessage}
              onMessageEdit={onMessageEdit}
              attachments={pendingAttachments}
              clearAttachments={clearAttachments}
              isUploading={isUploading}
              onDraftAvailabilityChange={handleDraftAvailabilityChange}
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
