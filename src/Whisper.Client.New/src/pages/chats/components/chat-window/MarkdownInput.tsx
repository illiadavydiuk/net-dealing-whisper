import React, { memo, useCallback, useState, forwardRef } from 'react'
import TextareaAutosize from 'react-textarea-autosize'
import { Maximize2, Minimize2 } from 'lucide-react'
import { Button } from '../../../../shared/components/button'

const ExpansionButton = memo(function ExpansionButton({
  isExpanded,
  onToggle,
}: {
  isExpanded: boolean
  onToggle: () => void
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={onToggle}
      className="absolute right-1 bottom-1 h-7 w-7 text-gray-400 hover:text-[#348F96] rounded-lg transition-colors z-10"
      title={isExpanded ? 'Collapse message input' : 'Expand message input'}
    >
      {isExpanded ? (
        <Minimize2 className="w-4 h-4" />
      ) : (
        <Maximize2 className="w-4 h-4" />
      )}
    </Button>
  )
})

interface MarkdownInputProps {
  defaultValue?: string
  onChange: (val: string) => void
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void
  placeholder?: string
  disabled?: boolean
}

export const MarkdownInput = forwardRef<
  HTMLTextAreaElement,
  MarkdownInputProps
>(({ defaultValue, onChange, onKeyDown, placeholder, disabled }, ref) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const toggleExpanded = useCallback(
    () => setIsExpanded((expanded) => !expanded),
    [],
  )

  return (
    <div className="flex-1 flex gap-1 items-end relative min-w-0">
      <TextareaAutosize
        id="chat-message-input"
        ref={ref}
        defaultValue={defaultValue}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        minRows={1}
        maxRows={isExpanded ? 12 : 4}
        className="flex-1 resize-none border-none bg-transparent focus:outline-none focus:ring-0 text-[#111] placeholder:text-gray-400 font-medium text-sm py-2 pl-3 pr-10 max-h-56 overflow-y-auto leading-relaxed"
        placeholder={placeholder}
        aria-label="Повідомлення"
        name="message"
        disabled={disabled}
      />

      {/* Message input size control */}
      <ExpansionButton isExpanded={isExpanded} onToggle={toggleExpanded} />
    </div>
  )
})

MarkdownInput.displayName = 'MarkdownInput'
