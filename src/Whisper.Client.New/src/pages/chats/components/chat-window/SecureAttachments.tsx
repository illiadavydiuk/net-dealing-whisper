import { memo, useEffect, useState } from 'react'
import { Download, FileText, Loader2 } from 'lucide-react'
import agent from '../../../../shared/api/agent'
import { normalizeChatAttachment } from '../../helpers/chatHelper'
import type { ChatAttachmentInput } from '../../types/chat'

interface SecureAttachmentProps {
  file: ChatAttachmentInput
  isMine: boolean
}

interface LoadedAttachment {
  url: string
  blobUrl: string
  error: string
}

const mediaFileExtensions = ['.gif', '.png', '.jpg', '.jpeg', '.webp']

export const SecureAttachment = memo(function SecureAttachment({
  file,
  isMine,
}: SecureAttachmentProps) {
  const [loadedAttachment, setLoadedAttachment] =
    useState<LoadedAttachment | null>(null)

  const parsedFile = normalizeChatAttachment(file)
  const attachmentId =
    parsedFile?.attachmentId ||
    parsedFile?.AttachmentId ||
    parsedFile?._id ||
    'NULL'
  const fileName = parsedFile?.name || parsedFile?.Name || 'Attached file'
  const fileContentType =
    parsedFile?.contentType ||
    parsedFile?.ContentType ||
    'application/octet-stream'
  const fileSize = parsedFile?.size ?? parsedFile?.Size ?? 0
  const rawUrl =
    parsedFile?.url ||
    parsedFile?.Url ||
    (attachmentId !== 'NULL' &&
    attachmentId !== '00000000-0000-0000-0000-000000000000'
      ? `/api/v1/media/download/${attachmentId.replace(/-/g, '').toLowerCase()}`
      : '')

  useEffect(() => {
    if (!rawUrl) return

    let isMounted = true
    let objectUrl = ''
    const fetchFileBytes = async () => {
      try {
        const fileId = rawUrl.split('/').pop()
        if (!fileId) throw new Error('Could not determine the file ID.')

        const blob = await agent.Media.download(fileId)
        if (!isMounted) return

        objectUrl = URL.createObjectURL(blob)
        setLoadedAttachment({
          url: rawUrl,
          blobUrl: objectUrl,
          error: '',
        })
      } catch (error) {
        console.error('Attachment download failed:', error)
        const message = error instanceof Error ? error.message : 'Unknown error'
        if (isMounted) {
          setLoadedAttachment({
            url: rawUrl,
            blobUrl: '',
            error: `Error: ${message}`,
          })
        }
      }
    }

    void fetchFileBytes()
    return () => {
      isMounted = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [rawUrl])

  const isLoadedAttachmentCurrent = loadedAttachment?.url === rawUrl
  const blobUrl =
    isLoadedAttachmentCurrent && loadedAttachment
      ? loadedAttachment.blobUrl
      : ''
  const loading = Boolean(rawUrl) && !isLoadedAttachmentCurrent
  const errorMessage = !rawUrl
    ? 'Could not determine the file URL.'
    : isLoadedAttachmentCurrent && loadedAttachment
      ? loadedAttachment.error
      : ''
  const isImage =
    fileContentType.startsWith('image/') ||
    mediaFileExtensions.some((extension) =>
      fileName.toLowerCase().endsWith(extension),
    )

  if (loading) {
    return (
      <div className="flex items-center gap-2 p-2 text-xs font-semibold opacity-60">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#348F96]" />
        <span>Downloading file...</span>
      </div>
    )
  }

  if (!rawUrl || !blobUrl) {
    return (
      <div className="text-[10px] text-red-500 font-bold p-2.5 border border-red-200 rounded-xl bg-red-50 mt-1 max-w-sm break-all">
        ❌ {errorMessage} <br />
        <span className="font-mono text-gray-400 font-normal text-[9px] mt-0.5 block">
          ID: {attachmentId}
        </span>
      </div>
    )
  }

  return isImage ? (
    <div className="rounded-xl overflow-hidden border border-white/10 max-w-sm shadow-sm bg-black/5 mt-1 animate-in fade-in duration-200">
      <img
        src={blobUrl}
        alt={fileName}
        className="max-w-full h-auto object-cover max-h-64"
      />
    </div>
  ) : (
    <div
      className={`flex items-center justify-between gap-4 p-2.5 rounded-xl border text-left mt-1 animate-in fade-in duration-200 ${
        isMine
          ? 'bg-white/10 border-white/20 text-white'
          : 'bg-gray-50 border-gray-100 text-slate-800'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <FileText
          className={`w-4 h-4 flex-shrink-0 ${isMine ? 'text-white/80' : 'text-[#348F96]'}`}
        />
        <div className="flex flex-col min-w-0">
          <span className="font-bold text-xs truncate max-w-[150px]">
            {fileName}
          </span>
          <span
            className={`text-[9px] uppercase font-black tracking-wider ${isMine ? 'text-white/60' : 'text-gray-400'}`}
          >
            {fileContentType.split('/')[1] || 'FILE'} •{' '}
            {(fileSize / 1024).toFixed(1)} KB
          </span>
        </div>
      </div>
      <a
        href={blobUrl}
        download={fileName}
        aria-label={`Завантажити вкладення: ${fileName}`}
        className={`p-1.5 rounded-lg transition-colors ${isMine ? 'hover:bg-white/20 text-white' : 'hover:bg-gray-200 text-slate-500'}`}
      >
        <Download aria-hidden="true" className="w-3.5 h-3.5" />
      </a>
    </div>
  )
})
