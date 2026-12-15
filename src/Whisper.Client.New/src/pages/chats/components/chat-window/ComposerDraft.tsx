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
import { useChatActions } from '../../contexts/ChatSessionContext'
import { useChatStore } from '../../stores/useChatStore'
import { useComposerContext } from '../../hooks/useComposerContext'
import { MarkdownInput } from './MarkdownInput'
import type { MessageComposerHandle } from '../../types/messages'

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
  forwardRef<MessageComposerHandle>(function ComposerDraft(_props, ref) {
    const { onSendMessage, onMessageEdit } = useChatActions()
    const activeChatId = useChatStore((state) => state.selectedChatId)
    const {
      pendingAttachments,
      clearAttachments,
      isUploading,
      updateDraftText,
    } = useComposerContext()
    const editedMessageId = useChatStore((state) => state.editedMessageId)
    const setEditedMessageId = useChatStore((state) => state.setEditedMessageId)
    const replyingMessageId = useChatStore((state) => state.replyingMessageId)
    const setReplyingMessageId = useChatStore(
      (state) => state.setReplyingMessageId,
    )
    const isLocalTypingRef = useRef(false)
    const typingChatIdRef = useRef<string | null>(null)
    const messageInputRef = useRef<HTMLTextAreaElement>(null)
    const attachmentsRef = useRef(pendingAttachments)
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

        const chatId = activeChatId
        if (!chatId) {
          stopTyping()
          return
        }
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
      [activeChatId, stopTyping],
    )

    const updateInputText = useCallback(
      (value: string) => {
        if (messageInputRef.current) messageInputRef.current.value = value
        updateDraftText(value)
        updateTyping(value)
      },
      [updateDraftText, updateTyping],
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
    }, [pendingAttachments.length, updateTyping])

    const handleSend = useCallback(() => {
      const text = messageInputRef.current?.value ?? ''
      const attachmentsToSend = attachmentsRef.current
      if (!text.trim() && attachmentsToSend.length === 0) return

      const normalizedAttachments = mapAttachmentsForSignalR(attachmentsToSend)
      if (editedMessageId) {
        void onMessageEdit(editedMessageId, text.trim(), normalizedAttachments)
        setEditedMessageId(null)
        updateInputText('')
        return
      }

      void onSendMessage(text.trim(), replyingMessageId, normalizedAttachments)
      setReplyingMessageId(null)
      updateInputText('')
      clearAttachments()
    }, [
      clearAttachments,
      editedMessageId,
      onMessageEdit,
      onSendMessage,
      replyingMessageId,
      setEditedMessageId,
      setReplyingMessageId,
      updateInputText,
    ])

    const handleKeyDown = useCallback(
      (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (
          event.key === 'ArrowUp' &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.shiftKey &&
          !event.currentTarget.value.trim()
        ) {
          const messageList = document.querySelector('[data-chat-message-list]')
          const rows =
            messageList?.querySelectorAll<HTMLElement>(
              '[data-chat-message-row]',
            )
          const lastMessage = rows?.item(rows.length - 1)

          if (lastMessage) {
            event.preventDefault()
            lastMessage.focus()
          }
        } else if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault()
          handleSend()
        } else if (event.key === 'Escape') {
          event.preventDefault()
          setReplyingMessageId(null)
          setEditedMessageId(null)
          updateInputText('')
        }
      },
      [handleSend, setEditedMessageId, setReplyingMessageId, updateInputText],
    )

    attachmentsRef.current = pendingAttachments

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
