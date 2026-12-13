import { memo } from 'react'
import { UserPlus } from 'lucide-react'
import { Avatar, AvatarFallback } from '../../../../shared/components/avatar'
import { ScrollArea } from '../../../../shared/components/scroll-area'
import type { ChatRecipient } from '../../types/chat'

interface UserSearchResultsProps {
  users: ChatRecipient[]
  onSelect: (user: ChatRecipient) => void
}

export const UserSearchResults = memo(function UserSearchResults({
  users,
  onSelect,
}: UserSearchResultsProps) {
  if (users.length === 0) return null

  return (
    <section
      aria-label="Результати пошуку користувачів"
      className="absolute left-4 right-4 mt-2 bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-[100]"
    >
      <ScrollArea className="max-h-[280px]">
        <ul className="list-none p-1">
          {users.map((user) => (
            <li key={user.id}>
              <button
                type="button"
                onClick={() => onSelect(user)}
                className="w-full p-3 flex items-center justify-between rounded-xl hover:bg-gray-50 text-left group transition-colors"
              >
                <span className="flex items-center gap-3">
                  <Avatar className="w-9 h-9 border border-gray-100">
                    <AvatarFallback className="bg-gray-100 text-xs text-gray-500 font-bold">
                      {user.username[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm text-gray-700 font-bold group-hover:text-[#2D6BA3] transition-colors">
                    {user.username}
                  </span>
                </span>
                <UserPlus
                  aria-hidden="true"
                  className="w-4 h-4 text-gray-400 group-hover:text-[#348F96] transition-all"
                />
              </button>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </section>
  )
})
