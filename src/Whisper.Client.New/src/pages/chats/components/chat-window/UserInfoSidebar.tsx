import { Button } from '../../../../shared/components/button'
import { ScrollArea } from '../../../../shared/components/scroll-area'
import { X } from 'lucide-react'
import type { UserDto } from '../../../../shared/types/user'
import { UserInfoDetails } from './UserInfoDetails'
import { UserProfileSummary } from './UserProfileSummary'

interface UserInfoProps {
  user: UserDto
  onClose: () => void
}

export const UserInfoSidebar = ({ user, onClose }: UserInfoProps) => {
  if (!user) return null

  return (
    <aside
      aria-label="Інформація про користувача"
      className="w-80 h-full border-l border-gray-200 bg-white flex flex-col animate-in slide-in-from-right duration-300 shadow-2xl z-50"
    >
      <header className="p-4 border-b border-gray-100 flex items-center justify-between bg-white">
        <span className="text-gray-500 font-black uppercase text-[10px] tracking-[0.2em] px-2">
          Information
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label="Закрити інформацію про користувача"
          className="hover:bg-gray-100 text-gray-400 rounded-xl transition-colors"
        >
          <X className="w-5 h-5" />
        </Button>
      </header>

      <ScrollArea className="flex-1">
        <UserProfileSummary user={user} />
        <UserInfoDetails user={user} />
      </ScrollArea>

      {/* Shaded footer */}
      <div className="p-6 text-center border-t border-gray-100 bg-gray-50/30">
        <p className="text-[9px] text-gray-500 font-black uppercase tracking-[0.3em]">
          Whisper Protocol v2.0.0
        </p>
      </div>
    </aside>
  )
}
