import { forwardRef, useCallback, useImperativeHandle, useState } from 'react'
import { createPortal } from 'react-dom'
import agent from '../../../../shared/api/agent'
import { wipeLocalData, clearAuthData } from '../../../../shared/api/db'
import { Button } from '../../../../shared/components/button'
import { UserProfile } from '../../../../shared/components/UserProfileModal'
import { ShieldAlert } from 'lucide-react'
import ChatSocketService from '../../services/ChatSocketService'

export interface AccountDialogsHandle {
  openProfile: () => void
  openLogout: () => void
}

export const AccountDialogs = forwardRef<AccountDialogsHandle>(
  function AccountDialogs(_props, ref) {
    const [isProfileOpen, setIsProfileOpen] = useState(false)
    const [isLogoutOpen, setIsLogoutOpen] = useState(false)
    const [shouldWipe, setShouldWipe] = useState(false)
    const openProfile = useCallback(() => setIsProfileOpen(true), [])
    const openLogout = useCallback(() => setIsLogoutOpen(true), [])
    const closeProfile = useCallback(() => setIsProfileOpen(false), [])
    const closeLogout = useCallback(() => setIsLogoutOpen(false), [])

    useImperativeHandle(ref, () => ({ openProfile, openLogout }), [
      openLogout,
      openProfile,
    ])

    const handleLogoutFinal = async () => {
      try {
        await agent.Auth.logout().catch(() => {})
        if (shouldWipe) {
          await wipeLocalData()
        } else {
          await clearAuthData()
        }
        await ChatSocketService.stopConnection()
        localStorage.clear()
        window.location.replace('/auth/login')
      } catch {
        window.location.replace('/auth/login')
      }
    }

    return (
      <>
        {isProfileOpen && <UserProfile isOpen onClose={closeProfile} />}

        {isLogoutOpen &&
          createPortal(
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm animate-in fade-in duration-200 p-4">
              <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="logout-dialog-title"
                className="w-full max-w-sm bg-white border border-gray-100 rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200"
              >
                <div className="flex items-center gap-3 mb-4 text-[#2D6BA3]">
                  <ShieldAlert className="w-6 h-6" />
                  <h2
                    id="logout-dialog-title"
                    className="text-xl font-black text-[#111] uppercase tracking-tighter"
                  >
                    Log out?
                  </h2>
                </div>
                <p className="text-sm text-gray-500 mb-6 leading-relaxed italic">
                  Are you sure you want to log out?
                </p>
                <label className="flex items-center gap-3 p-4 mb-6 rounded-2xl bg-gray-50 border border-gray-100 cursor-pointer hover:bg-gray-100 transition-all group">
                  <input
                    type="checkbox"
                    checked={shouldWipe}
                    onChange={(event) => setShouldWipe(event.target.checked)}
                    className="sr-only peer"
                  />
                  <span
                    aria-hidden="true"
                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-200 ${
                      shouldWipe
                        ? 'bg-[#2D6BA3] border-[#2D6BA3] shadow-sm'
                        : 'border-gray-300 bg-white'
                    } peer-focus-visible:ring-2 peer-focus-visible:ring-[#2D6BA3] peer-focus-visible:ring-offset-2`}
                  >
                    {shouldWipe && (
                      <span className="w-2 h-2 bg-white rounded-full animate-in zoom-in-50" />
                    )}
                  </span>
                  <span className="flex flex-col text-left">
                    <span className="text-xs font-bold text-gray-700">
                      Clear local cache
                    </span>
                    <span className="text-[10px] text-gray-400">
                      Remove keys and history
                    </span>
                  </span>
                </label>
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    className="flex-1 bg-gray-100 text-gray-600 border border-transparent hover:bg-gray-200 rounded-xl transition-all"
                    onClick={closeLogout}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    className="flex-1 bg-gradient-to-r from-[#64B59D] via-[#348F96] to-[#2D6BA3] text-white font-bold border-none shadow-lg hover:opacity-90 rounded-xl transition-all active:scale-95"
                    onClick={handleLogoutFinal}
                  >
                    Log out
                  </Button>
                </div>
              </section>
            </div>,
            document.body,
          )}
      </>
    )
  },
)
