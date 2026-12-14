import type { RefObject } from 'react'
import type {
  ChatAttachmentDto,
  UploadedChatAttachment,
} from './chat'

export interface MessageComposerProps {
  chatIdRef: RefObject<string>
  editedMessageId: string | null
  replyingMessageId: string | null
  onEditedMessageIdChange: (id: string | null) => void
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

export interface ComposerDraftProps extends MessageComposerProps {
  attachments: UploadedChatAttachment[]
  clearAttachments: () => void
  onDraftAvailabilityChange: (canSend: boolean) => void
  isUploading: boolean
}
