import { useEffect, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import agent from '../api/agent'
import { queryKeys } from '../api/queryKeys'
import { Avatar, AvatarFallback } from './avatar'
import type { UpdateUserDto } from '../types/user'
import { Input } from './input'
import { Button } from './button'
import { Loader2, Camera } from 'lucide-react'

export const UserProfile = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean
  onClose: () => void
}) => {
  const [loading, setLoading] = useState(false)
  const queryClient = useQueryClient()
  const userQuery = useQuery({
    queryKey: queryKeys.users.me,
    queryFn: ({ signal }) => agent.Users.me(signal),
    enabled: isOpen,
    staleTime: 60_000,
  })
  const user = userQuery.data ?? null
  useEffect(() => {
    if (userQuery.isError) {
      console.error('Could not get the user:', userQuery.error)
    }
  }, [userQuery.error, userQuery.isError])

  const fileInputRef = useRef<HTMLInputElement>(null)
  const displayNameInputRef = useRef<HTMLInputElement>(null)
  const bioInputRef = useRef<HTMLTextAreaElement>(null)
  const isDisplayNameDirtyRef = useRef(false)
  const isBioDirtyRef = useRef(false)
  const currentPasswordInputRef = useRef<HTMLInputElement>(null)
  const newPasswordInputRef = useRef<HTMLInputElement>(null)
  const confirmPasswordInputRef = useRef<HTMLInputElement>(null)
  const [isPfpUploading, setIsPfpUploading] = useState(false)
  const [uploadedPfpLink, setUploadedPfpLink] = useState<string | null>(null)
  const [pfpBlobUrl, setPfpBlobUrl] = useState<string>('')
  const pfpLink = uploadedPfpLink ?? user?.pfpLink

  useEffect(() => {
    let objectUrl = ''
    const fetchAvatar = async () => {
      if (!pfpLink) {
        setPfpBlobUrl('')
        return
      }

      try {
        const fileId = pfpLink.split('/').pop()
        if (!fileId) return

        const blob = await agent.Media.download(fileId)
        objectUrl = URL.createObjectURL(blob)
        setPfpBlobUrl(objectUrl)
      } catch (err) {
        console.error('Could not load avatar data:', err)
      }
    }

    if (user?.pfpLink) {
      fetchAvatar()
    }

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [pfpLink, user?.pfpLink])

  if (!isOpen) return null

  const handlePasswordChange = async () => {
    const currentPassword = currentPasswordInputRef.current?.value ?? ''
    const newPassword = newPasswordInputRef.current?.value ?? ''
    const confirmPassword = confirmPasswordInputRef.current?.value ?? ''
    if (newPassword !== confirmPassword) {
      return alert('Passwords do not match.')
    }

    setLoading(true)
    try {
      await agent.Auth.changePassword({
        currentPassword,
        newPassword,
      })
      alert('Password updated.')
    } catch (error) {
      console.error('Password change failed:', error)
      alert('Could not update password.')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = async () => {
    try {
      const update: UpdateUserDto = {
        displayName: isDisplayNameDirtyRef.current
          ? (displayNameInputRef.current?.value ?? '')
          : (user?.displayName ?? null),
        bio: isBioDirtyRef.current
          ? (bioInputRef.current?.value ?? '')
          : (user?.bio ?? null),
        pfpLink: pfpLink ?? null,
      }
      const updatedUser = await agent.Users.mePut(update)
      queryClient.setQueryData(queryKeys.users.me, updatedUser)
      setUploadedPfpLink(null)
      onClose()
    } catch (err) {
      console.log('Could not update user data' + err)
    }
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsPfpUploading(true)
    try {
      const response = await agent.Media.upload(files[0])
      const fileData = response.data
      let uploadedUrl: string | undefined

      if (typeof fileData === 'object' && fileData !== null) {
        const url = 'url' in fileData ? fileData.url : undefined
        const pascalCaseUrl = 'Url' in fileData ? fileData.Url : undefined
        if (typeof url === 'string') {
          uploadedUrl = url
        } else if (typeof pascalCaseUrl === 'string') {
          uploadedUrl = pascalCaseUrl
        }
      }

      if (uploadedUrl) {
        setUploadedPfpLink(uploadedUrl)
      }
    } catch (err) {
      console.error('Could not upload avatar:', err)
      alert('Avatar upload failed.')
    } finally {
      setIsPfpUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm p-8">
      <div className="w-full max-w-3xl rounded-xl bg-linear-[135deg] from-[#64B59D] via-[#348F96] to-[#2D6BA3] overflow-hidden p-[3px]">
        <div className="bg-white rounded-lg p-4">
          <div className="flex items-center gap-3 p-2">
            <div
              className="rounded-full p-1 bg-linear- relative group cursor-pointer"
              onClick={() => !isPfpUploading && fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarChange}
                className="hidden"
                style={{ display: 'none' }}
                accept="image/*"
              />
              <Avatar className="w-42 h-42 border-2 border-slate-100 transition-opacity group-hover:opacity-80">
                {pfpBlobUrl ? (
                  <img
                    src={pfpBlobUrl}
                    alt="PFP"
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <AvatarFallback className="text-6xl bg-linear-[115deg] from-teal-300/60 to-sky-500/60 text-black uppercase">
                    {user?.displayName?.slice(0, 2).toUpperCase() || 'WP'}
                  </AvatarFallback>
                )}
              </Avatar>

              <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity m-1">
                {isPfpUploading ? (
                  <Loader2 className="w-8 h-8 animate-spin text-white" />
                ) : (
                  <Camera className="w-8 h-8 text-white" />
                )}
              </div>
            </div>

            <div className="w-full" key={user?.id ?? 'profile-loading'}>
              <div className="flex justify-between">
                <Input
                  type="text"
                  className="border-0 font-bold"
                  style={{ fontSize: '22px' }}
                  placeholder="Display Name"
                  defaultValue={user?.displayName || ''}
                  ref={displayNameInputRef}
                  onChange={() => {
                    isDisplayNameDirtyRef.current = true
                  }}
                />
                <a
                  onClick={handleClose}
                  className="text-2xl font-bold cursor-pointer hover:text-zink-600"
                >
                  ✕
                </a>
              </div>
              <p className="ml-2 text-sm">@{user?.username}</p>
              <p className="ml-2 test-xl mt-3 font-bold">Bio:</p>
              <textarea
                className="w-full rounded-xl p-2 ml-2 resize-none border-3 border-[#40c3cc] overflow-hidden"
                rows={3}
                maxLength={255}
                defaultValue={user?.bio || ''}
                ref={bioInputRef}
                onChange={() => {
                  isBioDirtyRef.current = true
                }}
              />
            </div>
          </div>
          <div className="flex gap-3 mt-2">
            <div className="w-full space-y-2">
              <h2 className="text-2xl font-bold">Privacy</h2>
              <div className="flex justify-between">
                <p>Show last seen status</p>
                <input type="checkbox" className="ring-cyan-300 rounded-xl" />
              </div>
              <div className="w-full h-[1px] bg-[#40c3cc]/50" />
              <div className="flex justify-between">
                <p>Show profile details</p>
                <input type="checkbox" className="ring-cyan-300 rounded-xl" />
              </div>
              <div className="w-full h-[1px] bg-[#40c3cc]/50" />
              <div className="flex justify-between">
                <p>Allow being added to groups</p>
                <input type="checkbox" className="ring-cyan-300 rounded-xl" />
              </div>
              <div className="w-full h-[1px] bg-[#40c3cc]/50" />
              <div className="flex justify-between">
                <p>Enable 2FA</p>
                <input type="checkbox" className="ring-cyan-300 rounded-xl" />
              </div>
            </div>
            <div className="w-1 bg-[#40c3cc] rounded-xl" />
            <div className="w-full space-y-2">
              <h2 className="text-2xl font-bold">Password reset</h2>
              <Input
                type="password"
                placeholder="Current password"
                className="border-zinc-800"
                ref={currentPasswordInputRef}
              />
              <Input
                type="password"
                placeholder="New password"
                className="border-zinc-800"
                ref={newPasswordInputRef}
              />
              <Input
                type="password"
                placeholder="Confirm new password"
                className="border-zinc-800"
                ref={confirmPasswordInputRef}
              />
              <div className="flex gap-3 mt-8">
                <Button
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  onClick={handlePasswordChange}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    'Change password'
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
