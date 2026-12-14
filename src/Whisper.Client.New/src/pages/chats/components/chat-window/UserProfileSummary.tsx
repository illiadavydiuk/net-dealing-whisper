import type { UserDto } from '../../../../shared/types/user'
import { RemoteAvatar } from '../RemoteAvatar'

interface UserProfileSummaryProps {
  user: UserDto
}

export function UserProfileSummary({ user }: UserProfileSummaryProps) {
  const name = user.displayName || user.username || '?'

  return (
    <section
      aria-label="Профіль користувача"
      className="p-8 flex flex-col items-center text-center border-b border-gray-50"
    >
      <div className="relative mb-6">
        <RemoteAvatar
          link={user.pfpLink || undefined}
          initial={name[0].toUpperCase()}
          className="w-32 h-32 border-4 border-white shadow-xl shadow-blue-100/50"
        />
      </div>

      <h2 className="text-2xl font-black text-[#111] tracking-tight leading-tight">
        {user.displayName || user.username || 'User'}
      </h2>
      <p className="text-sm font-bold text-[#3E93E6] mt-1 tracking-wide">
        @{user.username}
      </p>
    </section>
  )
}
