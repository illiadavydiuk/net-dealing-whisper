import { useCallback, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { parseUploadedAttachment } from '../helpers/chatHelper'
import agent from '../../../shared/api/agent'
import type { UploadedChatAttachment } from '../types/chat'
import type { ComposerState } from '../contexts/ComposerStateContext'

export const useComposerState = (): ComposerState => {
  const [pendingAttachments, setPendingAttachments] = useState<
    UploadedChatAttachment[]
  >([])
  const [isUploading, setIsUploading] = useState(false)
  const pendingAttachmentsRef = useRef(pendingAttachments)
  const draftTextRef = useRef('')
  const isUploadingRef = useRef(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const sendButtonRef = useRef<HTMLButtonElement>(null)

  const updateSendButton = useCallback(() => {
    if (!sendButtonRef.current) return
    sendButtonRef.current.disabled =
      isUploadingRef.current ||
      (!draftTextRef.current.trim() &&
        pendingAttachmentsRef.current.length === 0)
  }, [])

  const updateDraftText = useCallback(
    (value: string) => {
      draftTextRef.current = value
      updateSendButton()
    },
    [updateSendButton],
  )

  const handleFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files
      if (!files || files.length === 0) return

      isUploadingRef.current = true
      setIsUploading(true)
      updateSendButton()
      try {
        const uploadedFiles: UploadedChatAttachment[] = []
        for (const file of Array.from(files)) {
          const response: unknown = await agent.Media.upload(file)
          uploadedFiles.push(parseUploadedAttachment(response))
        }
        const updatedAttachments = [
          ...pendingAttachmentsRef.current,
          ...uploadedFiles,
        ]
        pendingAttachmentsRef.current = updatedAttachments
        setPendingAttachments(updatedAttachments)
        if (fileInputRef.current) fileInputRef.current.value = ''
      } catch (error) {
        console.error('File upload failed:', error)
        alert('Could not upload the media file.')
      } finally {
        isUploadingRef.current = false
        setIsUploading(false)
        updateSendButton()
      }
    },
    [updateSendButton],
  )

  const removeAttachment = useCallback(
    (attachmentId: string) => {
      const updatedAttachments = pendingAttachmentsRef.current.filter(
        (attachment) => attachment.attachmentId !== attachmentId,
      )
      pendingAttachmentsRef.current = updatedAttachments
      setPendingAttachments(updatedAttachments)
      updateSendButton()
    },
    [updateSendButton],
  )
  const clearAttachments = useCallback(() => {
    if (pendingAttachmentsRef.current.length === 0) return
    pendingAttachmentsRef.current = []
    setPendingAttachments([])
    updateSendButton()
  }, [updateSendButton])

  return {
    pendingAttachments,
    isUploading,
    fileInputRef,
    sendButtonRef,
    updateSendButton,
    updateDraftText,
    handleFileChange,
    removeAttachment,
    clearAttachments,
  }
}
