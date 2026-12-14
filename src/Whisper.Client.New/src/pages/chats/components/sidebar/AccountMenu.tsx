import { memo, useCallback, useRef } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../../../shared/components/dropdown-menu'
import type { UserDto } from '../../../../shared/types/user'
import { LogOut, User } from 'lucide-react'
import { RemoteAvatar } from '../RemoteAvatar'
import { AccountDialogs, type AccountDialogsHandle } from './AccountDialogs'
import { AccountMenuItem } from './AccountMenuItem'

export const AccountMenu = memo(function AccountMenu({
  activeUser,
}: {
  activeUser: UserDto | undefined
}) {
  const dialogsRef = useRef<AccountDialogsHandle>(null)
  const openProfile = useCallback(() => dialogsRef.current?.openProfile(), [])
  const openLogout = useCallback(() => dialogsRef.current?.openLogout(), [])

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Відкрити меню облікового запису"
          className="flex size-8 items-center justify-center rounded-full border-0 bg-transparent p-0 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-0"
        >
          <RemoteAvatar
            link={activeUser?.pfpLink || undefined}
            initial="ME"
            className="w-8 h-8 border border-gray-200 shadow-sm"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-56 bg-white border-gray-200 text-gray-700 shadow-2xl rounded-2xl p-1 animate-in zoom-in-95"
        >
          <DropdownMenuLabel className="text-gray-400 font-bold text-[10px] uppercase tracking-widest px-3 py-2">
            My account
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-gray-100" />
          <AccountMenuItem icon={User} label="Profile" onSelect={openProfile} />
          <DropdownMenuSeparator className="bg-gray-100" />
          <AccountMenuItem
            icon={LogOut}
            label="Log out"
            onSelect={openLogout}
            destructive
          />
        </DropdownMenuContent>
      </DropdownMenu>
      <AccountDialogs ref={dialogsRef} />
    </>
  )
})
