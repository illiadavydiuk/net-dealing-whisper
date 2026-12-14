import { Clock, Info } from 'lucide-react'
import type { UserDto } from '../../../../shared/types/user'

interface UserInfoDetailsProps {
  user: UserDto
}

const formatLastSeen = (date?: string | Date) => {
  if (!date) return 'Unknown'
  try {
    const parsedDate = new Date(date)
    if (Number.isNaN(parsedDate.getTime())) return 'Recently'

    return parsedDate.toLocaleString('en-US', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return 'Recently'
  }
}

export function UserInfoDetails({ user }: UserInfoDetailsProps) {
  return (
    <div className="p-6 space-y-8">
      <section aria-labelledby="user-activity-title" className="space-y-3">
        <div className="flex items-center gap-2 text-gray-400">
          <Clock className="w-4 h-4 text-[#40C3CC]" />
          <h3
            id="user-activity-title"
            className="text-[10px] font-black uppercase tracking-widest"
          >
            Activity
          </h3>
        </div>
        <p className="text-sm text-gray-600 font-medium pl-6">
          Last seen{' '}
          <span className="text-[#3E93E6] font-bold">
            {formatLastSeen(user.lastSeen)}
          </span>
        </p>
      </section>

      <section aria-labelledby="user-about-title" className="space-y-3">
        <div className="flex items-center gap-2 text-gray-400">
          <Info className="w-4 h-4 text-[#40C3CC]" />
          <h3
            id="user-about-title"
            className="text-[10px] font-black uppercase tracking-widest"
          >
            About
          </h3>
        </div>
        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 shadow-sm shadow-gray-100/50">
          <p className="text-sm text-[#222] leading-relaxed italic">
            {user.bio || 'No profile description.'}
          </p>
        </div>
      </section>
    </div>
  )
}
