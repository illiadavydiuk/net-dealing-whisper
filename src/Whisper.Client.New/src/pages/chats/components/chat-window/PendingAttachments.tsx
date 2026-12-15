import { memo } from 'react'
import { FileText, X } from 'lucide-react'
import { useComposerContext } from '../../hooks/useComposerContext'

export const PendingAttachments = memo(function PendingAttachments({
  className,
}: {
  className?: string
}) {
  const { pendingAttachments: attachments, removeAttachment: onRemove } =
    useComposerContext()
  if (attachments.length === 0) return null

  return (
    <div
      className={`max-w-3xl mx-auto w-full flex flex-wrap gap-2 p-2 bg-gray-50 rounded-xl border border-gray-200 max-h-24 overflow-y-auto ${className ?? ''}`}
    >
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
