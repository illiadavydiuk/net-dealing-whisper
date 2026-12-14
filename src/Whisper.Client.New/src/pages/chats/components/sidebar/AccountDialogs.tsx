import { forwardRef, useCallback, useImperativeHandle, useState } from 'react'
import { UserProfile } from '../../../../shared/components/UserProfileModal'
import { LogoutConfirmationDialog } from './LogoutConfirmationDialog'

export interface AccountDialogsHandle {
  openProfile: () => void
  openLogout: () => void
}

export const AccountDialogs = forwardRef<AccountDialogsHandle>(
  function AccountDialogs(_props, ref) {
    const [isProfileOpen, setIsProfileOpen] = useState(false)
    const [isLogoutOpen, setIsLogoutOpen] = useState(false)
    const openProfile = useCallback(() => setIsProfileOpen(true), [])
    const openLogout = useCallback(() => setIsLogoutOpen(true), [])
    const closeProfile = useCallback(() => setIsProfileOpen(false), [])
    const closeLogout = useCallback(() => setIsLogoutOpen(false), [])

    useImperativeHandle(ref, () => ({ openProfile, openLogout }), [
      openLogout,
      openProfile,
    ])

    return (
      <>
        {isProfileOpen && <UserProfile isOpen onClose={closeProfile} />}
        <LogoutConfirmationDialog isOpen={isLogoutOpen} onClose={closeLogout} />
      </>
    )
  },
)
