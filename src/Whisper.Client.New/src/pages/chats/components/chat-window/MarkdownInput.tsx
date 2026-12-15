import React, { useCallback, useState, forwardRef } from 'react'
import TextareaAutosize from 'react-textarea-autosize'
import { ExpansionButton } from './ExpansionButton'

interface MarkdownInputProps {
  defaultValue?: string
  placeholder?: string
  onChange: (val: string) => void
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void
  disabled?: boolean
}

export const MarkdownInput = forwardRef<
  HTMLTextAreaElement,
  MarkdownInputProps
>(({ defaultValue, placeholder, onChange, onKeyDown, disabled }, ref) => {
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
        aria-description="Якщо поле порожнє, натисніть стрілку вгору, щоб перейти до останнього повідомлення. Стрілками вгору та вниз можна переміщатися історією."
        name="message"
        disabled={disabled}
      />

      {/* Message input size control */}
      <ExpansionButton isExpanded={isExpanded} onToggle={toggleExpanded} />
    </div>
  )
})

MarkdownInput.displayName = 'MarkdownInput'
