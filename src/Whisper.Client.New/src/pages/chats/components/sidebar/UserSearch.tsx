import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { useQuery } from '@tanstack/react-query'
import agent from '../../../../shared/api/agent'
import { queryKeys } from '../../../../shared/api/queryKeys'
import { Input } from '../../../../shared/components/input'
import { parseChatRecipientList } from '../../helpers/chatHelper'
import type { ChatRecipient } from '../../types/chat'
import { SearchStatusIcon } from './SearchStatusIcon'
import { UserSearchResults } from './UserSearchResults'

interface UserSearchProps {
  onCreateChat: (user: ChatRecipient) => Promise<boolean>
}

export const UserSearch = memo(function UserSearch({
  onCreateChat,
}: UserSearchProps) {
  const [submittedSearch, setSubmittedSearch] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchContainerRef = useRef<HTMLElement>(null)
  const userSearchQuery = useQuery({
    queryKey: queryKeys.users.search(submittedSearch),
    queryFn: async ({ signal }) =>
      parseChatRecipientList(await agent.Users.search(submittedSearch, signal)),
    enabled: submittedSearch.length > 0,
    staleTime: 30_000,
  })

  useEffect(() => {
    if (userSearchQuery.isError) {
      console.error('User search error:', userSearchQuery.error)
    }
  }, [userSearchQuery.error, userSearchQuery.isError])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        event.target instanceof Node &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setSubmittedSearch('')
        if (searchInputRef.current) searchInputRef.current.value = ''
      }
    }

    if (submittedSearch) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [submittedSearch])

  const handleSearch = (event: KeyboardEvent<HTMLInputElement>) => {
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

  const searchResults = userSearchQuery.data ?? []

  return (
    <search
      aria-label="Пошук користувачів"
      className="p-4 relative z-40"
      ref={searchContainerRef}
    >
      <div className="relative group">
        <SearchStatusIcon isSearching={userSearchQuery.isFetching} />
        <label className="sr-only" htmlFor="user-search">
          Пошук користувачів
        </label>
        <Input
          id="user-search"
          type="search"
          ref={searchInputRef}
          onKeyDown={handleSearch}
          placeholder="Search for a user..."
          className="pl-9 bg-gray-50 border-gray-200 text-[#111] placeholder:text-gray-400 h-10 rounded-xl focus-visible:ring-2 focus-visible:ring-[#348F96]/20 transition-all border-none shadow-inner"
        />
      </div>

      <UserSearchResults users={searchResults} onSelect={handleSelectUser} />
    </search>
  )
})
