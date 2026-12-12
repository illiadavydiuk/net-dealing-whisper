import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import {
  FileText,
  Loader2,
  Paperclip,
  SendHorizonal,
  Smile,
  SquarePlay,
  X,
} from 'lucide-react'
import agent from '../../../shared/api/agent'
import { Button } from '../../../shared/components/button'
import chatSocketService from '../services/ChatSocketService'
import { parseUploadedAttachment } from '../helpers/chatHelper'
import type { ChatAttachmentDto, UploadedChatAttachment } from '../types/chat'
import { EmojiModal } from './EmojiModal'
import { GifsModal } from './GifsModal'
import { MarkdownInput } from './MarkdownInput'

interface MessageComposerProps {
  chatId: string
  inputText: string
  onInputTextChange: (value: string) => void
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

export const MessageComposer = ({
  chatId,
  inputText,
  onInputTextChange,
  editedMessageId,
  onEditedMessageIdChange,
  replyingMessageId,
  onReplyingMessageIdChange,
  onSendMessage,
  onMessageEdit,
}: MessageComposerProps) => {
  const [isEmojiModalOpen, setIsEmojiModalOpen] = useState(false)
  const [isGifsModalOpen, setIsGifsModalOpen] = useState(false)
  const [pendingAttachments, setPendingAttachments] = useState<
    UploadedChatAttachment[]
  >([])
  const [isUploading, setIsUploading] = useState(false)
  const isLocalTypingRef = useRef(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const messageInputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (replyingMessageId) messageInputRef.current?.focus()
  }, [replyingMessageId])

  useEffect(() => {
    if (!inputText.trim() && pendingAttachments.length === 0) {
      if (isLocalTypingRef.current) {
        void chatSocketService.stopTyping(chatId)
        isLocalTypingRef.current = false
      }
      return
    }

    if (!isLocalTypingRef.current) {
      void chatSocketService.startTyping(chatId)
      isLocalTypingRef.current = true
    }

    const timeout = setTimeout(() => {
      void chatSocketService.stopTyping(chatId)
      isLocalTypingRef.current = false
    }, 3_000)

    return () => clearTimeout(timeout)
  }, [chatId, inputText, pendingAttachments])

  const handleSend = () => {
    if (!inputText.trim() && pendingAttachments.length === 0) return

    const attachments = mapAttachmentsForSignalR(pendingAttachments)
    if (editedMessageId) {
      void onMessageEdit(editedMessageId, inputText.trim(), attachments)
      onEditedMessageIdChange(null)
      onInputTextChange('')
      return
    }

    void onSendMessage(inputText.trim(), replyingMessageId, attachments)
    onReplyingMessageIdChange(null)
    onInputTextChange('')
    setPendingAttachments([])
    void chatSocketService.stopTyping(chatId)
    isLocalTypingRef.current = false
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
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
      console.error('Помилка завантаження файлу:', error)
      alert('Не вдалося завантажити медіа файл.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      onReplyingMessageIdChange(null)
      onEditedMessageIdChange(null)
      onInputTextChange('')
    }
  }

  return (
    <div className="flex-none p-4 bg-white border-t border-gray-100 flex flex-col gap-2">
      {pendingAttachments.length > 0 && (
        <div className="max-w-3xl mx-auto w-full flex flex-wrap gap-2 p-2 bg-gray-50 rounded-xl border border-gray-200 max-h-24 overflow-y-auto">
          {pendingAttachments.map((file) => (
            <div
              key={file.attachmentId}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-slate-200 text-gray-700 rounded-lg text-xs font-bold shadow-sm"
            >
              <FileText className="w-3.5 h-3.5 text-[#348F96]" />
              <span className="truncate max-w-[120px]">
                {file.name || file.Name || 'Файл'}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPendingAttachments((previous) =>
                    previous.filter(
                      (attachment) =>
                        attachment.attachmentId !== file.attachmentId,
                    ),
                  )
                }
                className="p-0.5 hover:bg-red-50 rounded text-gray-400 hover:text-red-500 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="max-w-3xl mx-auto w-full flex gap-1 items-center bg-gray-50 p-1.5 rounded-2xl border border-gray-200 focus-within:border-[#348F96]/40 focus-within:ring-4 focus-within:ring-[#348F96]/5 transition-all duration-300">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          style={{ display: 'none' }}
          multiple
        />
        <Button
          onClick={() => !isUploading && fileInputRef.current?.click()}
          variant="ghost"
          size="icon"
          className="text-gray-400 hover:text-[#348F96] rounded-xl transition-colors"
          disabled={isUploading}
        >
          {isUploading ? (
            <Loader2 className="w-5 h-5 animate-spin text-[#348F96]" />
          ) : (
            <Paperclip className="w-5 h-5" />
          )}
        </Button>
        <MarkdownInput
          ref={messageInputRef}
          value={inputText}
          onChange={onInputTextChange}
          onKeyDown={handleKeyDown}
          placeholder={
            isUploading ? 'Медіа завантажується...' : 'Напишіть повідомлення...'
          }
          disabled={isUploading}
        />
        <Button
          onClick={() => {
            setIsGifsModalOpen(!isGifsModalOpen)
            setIsEmojiModalOpen(false)
          }}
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
                if (gifLink.length !== 0 && gifLink.endsWith('.gif')) {
                  void onSendMessage(gifLink, null)
                }
                handleSend()
              }}
            />
          </div>
        </div>
        <Button
          onClick={() => {
            setIsEmojiModalOpen(!isEmojiModalOpen)
            setIsGifsModalOpen(false)
          }}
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
                onInputTextChange(inputText + emoji)
              }}
            />
          </div>
        </div>
        <Button
          onClick={handleSend}
          disabled={
            (!inputText.trim() && pendingAttachments.length === 0) ||
            isUploading
          }
          size="icon"
          className="rounded-xl bg-gradient-to-r from-[#64B59D] via-[#348F96] to-[#2D6BA3] hover:opacity-90 disabled:from-gray-200 disabled:to-gray-300 disabled:text-gray-400 text-white w-10 h-10 shadow-md active:scale-95 transition-all duration-300 border-none"
        >
          <SendHorizonal className="w-5 h-5" />
        </Button>
      </div>
    </div>
  )
}
