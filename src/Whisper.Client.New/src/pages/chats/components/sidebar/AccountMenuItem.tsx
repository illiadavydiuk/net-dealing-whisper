import { memo, type PointerEvent } from 'react'
import type { LucideIcon } from 'lucide-react'
import { DropdownMenuItem } from '../../../../shared/components/dropdown-menu'

interface AccountMenuItemProps {
  icon: LucideIcon
  label: string
  onSelect: () => void
  destructive?: boolean
}

const preventPointerFocus = (event: PointerEvent<HTMLElement>) => {
  event.preventDefault()
}

export const AccountMenuItem = memo(function AccountMenuItem({
  icon: Icon,
  label,
  onSelect,
  destructive = false,
}: AccountMenuItemProps) {
  return (
    <DropdownMenuItem
      onSelect={onSelect}
      onPointerMove={preventPointerFocus}
      onPointerLeave={preventPointerFocus}
      className={
        destructive
          ? 'hover:bg-red-50 !text-red-600 cursor-pointer py-2.5 px-3 rounded-xl focus:bg-red-50 transition-colors'
          : 'hover:bg-gray-50 cursor-pointer py-2.5 px-3 rounded-xl focus:bg-gray-50 transition-colors'
      }
    >
      <Icon className="mr-2 h-4 w-4 text-[#348F96]" />
      {label}
    </DropdownMenuItem>
  )
})
