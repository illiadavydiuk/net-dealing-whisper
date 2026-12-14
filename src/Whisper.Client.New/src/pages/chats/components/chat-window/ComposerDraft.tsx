import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'
import type { KeyboardEvent } from 'react'
import type { ChatAttachmentDto } from '../../types/chat'
import chatSocketService from '../../services/ChatSocketService'
import { MarkdownInput } from './MarkdownInput'
import type {
  ComposerDraftProps,
  MessageComposerHandle,
} from '../../types/messages'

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

export const ComposerDraft = memo(
  forwardRef<MessageComposerHandle, ComposerDraftProps>(
    function ComposerDraft(
      {
        chatIdRef,
        editedMessageId,
        replyingMessageId,
        attachments,
        onEditedMessageIdChange,
        onReplyingMessageIdChange,
        onSendMessage,
        onMessageEdit,
        clearAttachments,
        onDraftAvailabilityChange,
        isUploading,
      },
      ref,
    ) {
      const isLocalTypingRef = useRef(false)
      const typingChatIdRef = useRef<string | null>(null)
      const messageInputRef = useRef<HTMLTextAreaElement>(null)
      const attachmentsRef = useRef(attachments)
      const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
        null,
      )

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

        const normalizedAttachments =
          mapAttachmentsForSignalR(attachmentsToSend)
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

      attachmentsRef.current = attachments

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
    },
  ),
)
