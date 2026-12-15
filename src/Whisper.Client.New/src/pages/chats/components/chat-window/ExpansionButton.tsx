import { memo } from 'react'
import { Maximize2, Minimize2 } from 'lucide-react'
import { Button } from '../../../../shared/components/button'

interface ExpansionButtonProps {
  onToggle: () => void
  isExpanded: boolean
}

export const ExpansionButton = memo(function ExpansionButton({
  onToggle,
  isExpanded,
}: ExpansionButtonProps) {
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
