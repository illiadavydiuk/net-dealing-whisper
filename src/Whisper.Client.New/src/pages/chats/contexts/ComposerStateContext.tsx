import { createContext } from 'react'
import type { RefObject, ChangeEvent } from 'react'
import type { UploadedChatAttachment } from '../types/chat'

export interface ComposerState {
  pendingAttachments: UploadedChatAttachment[]
  isUploading: boolean
  fileInputRef: RefObject<HTMLInputElement | null>
  sendButtonRef: RefObject<HTMLButtonElement | null>
  updateSendButton: () => void
  updateDraftText: (value: string) => void
  handleFileChange: (event: ChangeEvent<HTMLInputElement>) => Promise<void>
  removeAttachment: (attachmentId: string) => void
  clearAttachments: () => void
}

export const ComposerStateContext = createContext<ComposerState | null>(null)
