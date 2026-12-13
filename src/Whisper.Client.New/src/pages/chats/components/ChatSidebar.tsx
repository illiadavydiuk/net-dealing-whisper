import React, { memo, useCallback, useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import agent from '../../../shared/api/agent'
import { queryKeys } from '../../../shared/api/queryKeys'
import { wipeLocalData, clearAuthData } from '../../../shared/api/db'
import ChatSocketService from '../services/ChatSocketService'
import { Avatar, AvatarFallback } from '../../../shared/components/avatar'
import { ScrollArea } from '../../../shared/components/scroll-area'
import { Button } from '../../../shared/components/button'
import { Input } from '../../../shared/components/input'
import { EncryptionService } from '../../../shared/utils/encryptionService'
import {
  Search,
  LogOut,
  User,
  UserPlus,
  Loader2,
  ShieldAlert,
  type LucideIcon,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../../shared/components/dropdown-menu'
import logo from '/WhisperLogo.ico'
import { UserProfile } from '../../../shared/components/UserProfileModal'
import type { UserDto } from '../../../shared/types/user'
import { parseChatDto, parseChatRecipientList } from '../helpers/chatHelper'
import type { ChatDto, ChatRecipient } from '../types/chat'
import { RemoteAvatar } from './RemoteAvatar'

interface SidebarProps {
  chats: ChatDto[]
  activeUser: UserDto | undefined
  onSelectChat: (id: string) => void
  refreshChats: () => Promise<void>
  activeChatId?: string
  chatMembers?: Record<string, UserDto[]>
}

interface SearchProps {
  onCreateChat: (user: ChatRecipient) => Promise<boolean>
}

const preventPointerFocus = (event: React.PointerEvent<HTMLElement>) => {
  // CSS handles hover; suppressing Radix pointer focus avoids menu-context updates.
  event.preventDefault()
}

const AccountMenuItemContent = memo(function AccountMenuItemContent({
  icon: Icon,
  label,
}: {
  icon: LucideIcon
  label: string
}) {
  return (
    <>
      <Icon className="mr-2 h-4 w-4 text-[#348F96]" />
      {label}
    </>
  )
})

const AccountMenuItem = memo(function AccountMenuItem({
  icon,
  label,
  onSelect,
  destructive = false,
}: {
  icon: LucideIcon
  label: string
  onSelect: () => void
  destructive?: boolean
}) {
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
      <AccountMenuItemContent icon={icon} label={label} />
    </DropdownMenuItem>
  )
})

const SearchStatusIcon = memo(function SearchStatusIcon({
  isSearching,
}: {
  isSearching: boolean
}) {
  return isSearching ? (
    <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#348F96] animate-spin" />
  ) : (
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors group-focus-within:text-[#348F96]" />
  )
})

const SearchResults = memo(function SearchResults({
  users,
  onSelect,
}: {
  users: ChatRecipient[]
  onSelect: (user: ChatRecipient) => void
}) {
  if (users.length === 0) return null

  return (
    <div className="absolute left-4 right-4 mt-2 bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-[100]">
      <ScrollArea className="max-h-[280px]">
        <div className="p-1">
          {users.map((user) => (
            <div
              key={user.id}
              onClick={() => onSelect(user)}
              className="p-3 flex items-center justify-between rounded-xl hover:bg-gray-50 cursor-pointer group transition-colors"
            >
              <div className="flex items-center gap-3">
                <Avatar className="w-9 h-9 border border-gray-100">
                  <AvatarFallback className="bg-gray-100 text-xs text-gray-500 font-bold">
                    {user.username[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm text-gray-700 font-bold group-hover:text-[#2D6BA3] transition-colors">
                  {user.username}
                </span>
              </div>
              <UserPlus className="w-4 h-4 text-gray-400 group-hover:text-[#348F96] transition-all" />
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
})

const UserSearch = memo(function UserSearch({ onCreateChat }: SearchProps) {
  const [submittedSearch, setSubmittedSearch] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const searchInputRef = React.useRef<HTMLInputElement>(null)
  const userSearchQuery = useQuery({
    queryKey: queryKeys.users.search(submittedSearch),
    queryFn: async ({ signal }) =>
      parseChatRecipientList(await agent.Users.search(submittedSearch, signal)),
    enabled: submittedSearch.length > 0,
    staleTime: 30_000,
  })
  const searchResults = userSearchQuery.data ?? []

  useEffect(() => {
    if (userSearchQuery.isError) {
      console.error('User search error:', userSearchQuery.error)
    }
  }, [userSearchQuery.error, userSearchQuery.isError])

  const handleSearch = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      setSubmittedSearch(event.currentTarget.value.trim())
    }
  }

  const handleSelectUser = useCallback(
    async (user: ChatRecipient) => {
      if (isCreating) return
      setIsCreating(true)
      try {
        if (await onCreateChat(user)) {
          setSubmittedSearch('')
          if (searchInputRef.current) searchInputRef.current.value = ''
        }
      } finally {
        setIsCreating(false)
      }
    },
    [isCreating, onCreateChat],
  )

  return (
    <div className="p-4 relative z-40">
      <div className="relative group">
        <SearchStatusIcon isSearching={userSearchQuery.isFetching} />
        <Input
          ref={searchInputRef}
          onKeyDown={handleSearch}
          placeholder="Search for a user..."
          className="pl-9 bg-gray-50 border-gray-200 text-[#111] placeholder:text-gray-400 h-10 rounded-xl focus-visible:ring-2 focus-visible:ring-[#348F96]/20 transition-all border-none shadow-inner"
        />
      </div>

      <SearchResults users={searchResults} onSelect={handleSelectUser} />
    </div>
  )
})

const AccountMenu = memo(function AccountMenu({
  activeUser,
}: {
  activeUser: UserDto | undefined
}) {
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isLogoutOpen, setIsLogoutOpen] = useState(false)
  const [shouldWipe, setShouldWipe] = useState(false)
  const openProfile = useCallback(() => setIsProfileOpen(true), [])
  const openLogout = useCallback(() => setIsLogoutOpen(true), [])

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
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full hover:bg-gray-100 focus-visible:ring-0 transition-colors"
          >
            <RemoteAvatar
              link={activeUser?.pfpLink || undefined}
              initial="ME"
              className="w-8 h-8 border border-gray-200 shadow-sm"
            />
          </Button>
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

      {isProfileOpen && (
        <UserProfile isOpen onClose={() => setIsProfileOpen(false)} />
      )}

      {isLogoutOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm animate-in fade-in duration-200 p-4">
          <div className="w-full max-w-sm bg-white border border-gray-100 rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-4 text-[#2D6BA3]">
              <ShieldAlert className="w-6 h-6" />
              <h3 className="text-xl font-black text-[#111] uppercase tracking-tighter">
                Log out?
              </h3>
            </div>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed italic">
              Are you sure you want to log out?
            </p>
            <div
              onClick={() => setShouldWipe(!shouldWipe)}
              className="flex items-center gap-3 p-4 mb-6 rounded-2xl bg-gray-50 border border-gray-100 cursor-pointer hover:bg-gray-100 transition-all group"
            >
              <div
                className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-200 ${
                  shouldWipe
                    ? 'bg-[#2D6BA3] border-[#2D6BA3] shadow-sm'
                    : 'border-gray-300 bg-white'
                }`}
              >
                {shouldWipe && (
                  <div className="w-2 h-2 bg-white rounded-full animate-in zoom-in-50" />
                )}
              </div>
              <div className="flex flex-col text-left">
                <span className="text-xs font-bold text-gray-700">
                  Clear local cache
                </span>
                <span className="text-[10px] text-gray-400">
                  Remove keys and history
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                variant="ghost"
                className="flex-1 bg-gray-100 text-gray-600 border border-transparent hover:bg-gray-200 rounded-xl transition-all"
                onClick={() => setIsLogoutOpen(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-gradient-to-r from-[#64B59D] via-[#348F96] to-[#2D6BA3] text-white font-bold border-none shadow-lg hover:opacity-90 rounded-xl transition-all active:scale-95"
                onClick={handleLogoutFinal}
              >
                Log out
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
})

const ChatList = memo(function ChatList({
  chats,
  activeUser,
  activeChatId,
  chatMembers,
  onSelectChat,
}: Pick<
  SidebarProps,
  'chats' | 'activeUser' | 'activeChatId' | 'chatMembers' | 'onSelectChat'
>) {
  return (
    <ScrollArea className="flex-1 px-2">
      <div className="space-y-1.5 pb-4">
        {chats.map((chat) => {
          const isActive = activeChatId === chat.id
          const chatMember = chatMembers
            ? chatMembers[chat.id]?.find(
                (member) => member.id !== activeUser?.id,
              )
            : null
          const chatDisplayName = chat.isGroup
            ? chat.name
            : chatMember?.displayName || chatMember?.username || '?'

          return (
            <div
              key={chat.id}
              onClick={() => onSelectChat(chat.id)}
              className={`p-3 rounded-2xl flex items-center gap-3 cursor-pointer transition-all border relative overflow-hidden group ${
                isActive
                  ? 'bg-linear-[135deg] from-[#64B59D] via-[#348F96] to-[#2D6BA3] border-transparent shadow-lg shadow-blue-900/10 scale-[1.01]'
                  : 'hover:bg-gray-50 border-transparent hover:border-gray-100'
              }`}
            >
              <RemoteAvatar
                link={chatMember?.pfpLink || undefined}
                initial={chatDisplayName[0]}
                className={`w-11 h-11 border transition-colors ${isActive ? 'border-white/30' : 'border-gray-200'}`}
              />
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-bold truncate transition-colors ${isActive ? 'text-white' : 'text-gray-900'}`}
                >
                  {chatDisplayName}
                </p>
                <p
                  className={`text-[11px] font-medium truncate transition-colors ${isActive ? 'text-white/80' : 'text-gray-400'}`}
                />
              </div>
              <div className="flex items-center absolute right-3 gap-2">
                {chat.unreadMessages && chat.unreadMessages !== 0 ? (
                  <div
                    className={`rounded-full w-7 h-7 text-center pt-1 font-semibold ${isActive ? 'bg-white text-gray-800' : 'bg-[#348F96] text-white'}`}
                  >
                    <p className="text-sm">{chat.unreadMessages}</p>
                  </div>
                ) : (
                  <div />
                )}
              </div>
            </div>
          )
        })}
      </div>
    </ScrollArea>
  )
})

export const ChatSidebar = memo(function ChatSidebar({
  chats,
  activeUser,
  onSelectChat,
  refreshChats,
  activeChatId,
  chatMembers,
}: SidebarProps) {
  const handleCreateChat = useCallback(
    async (targetUser: ChatRecipient) => {
      try {
        const serverChat = parseChatDto(
          await agent.Chats.create(targetUser.id, targetUser.username),
        )
        const serverChatId = serverChat.id
        const deviceIds = targetUser.activeDeviceIds

        for (const deviceId of deviceIds) {
          const { systemContent } = await EncryptionService.initializeChat(
            serverChatId,
            targetUser.id,
            deviceId,
          )

          await ChatSocketService.sendMessage({
            chatId: serverChatId,
            ciphertext: systemContent,
            wrappedKey: 'handshake_v1',
            parentMessageId: null,
            attachments: [],
          })
        }

        await refreshChats()
        return true
      } catch (err) {
        console.error('Create Chat Error:', err)
        return false
      }
    },
    [refreshChats],
  )

  return (
    <div className="w-80 h-full border-r border-gray-200 flex flex-col bg-white relative">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <img src={logo} alt="Whisper" className="w-8 h-8" />
          <span className="text-[#111] font-black tracking-tighter text-xl bg-gradient-to-r from-[#64B59D] via-[#348F96] to-[#2D6BA3] bg-clip-text text-transparent">
            Whisper
          </span>
        </div>

        <AccountMenu activeUser={activeUser} />
      </div>

      {/* Search Section */}
      <UserSearch onCreateChat={handleCreateChat} />

      <div className="px-4 mb-2 flex items-center justify-between">
        <span className="text-[10px] uppercase font-black text-gray-400 tracking-widest px-2">
          Messages
        </span>
      </div>

      <ChatList
        chats={chats}
        activeUser={activeUser}
        activeChatId={activeChatId}
        chatMembers={chatMembers}
        onSelectChat={onSelectChat}
      />

      {/* Footer Branding */}
      <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex flex-col items-center gap-1">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#64B59D] animate-pulse shadow-[0_0_8px_#64B59D]" />
          <span className="text-[9px] text-gray-400 font-black uppercase tracking-[0.25em]">
            SAFE INTERNET IS HERE
          </span>
        </div>
      </div>
    </div>
  )
})
