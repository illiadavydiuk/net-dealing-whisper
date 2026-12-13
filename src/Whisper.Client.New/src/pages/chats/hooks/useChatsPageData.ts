import { useCallback, useEffect, useMemo } from 'react'
import {
  useQueries,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from '@tanstack/react-query'
import agent from '../../../shared/api/agent'
import { queryKeys } from '../../../shared/api/queryKeys'
import type { UserDto } from '../../../shared/types/user'
import type { ChatDto, MessageDto } from '../types/chat'

const EMPTY_CHATS: ChatDto[] = []
const EMPTY_MEMBERS: UserDto[] = []
const EMPTY_MESSAGES: MessageDto[] = []

export const useChatsPageData = (selectedChatId?: string) => {
  const queryClient = useQueryClient()
  const chatsQuery = useQuery({
    queryKey: queryKeys.chats.list(),
    queryFn: ({ signal }) => agent.Chats.list(signal),
    staleTime: 8_000,
    refetchOnMount: 'always',
  })
  const chats = chatsQuery.data ?? EMPTY_CHATS
  const activeUserQuery = useQuery({
    queryKey: queryKeys.users.me,
    queryFn: ({ signal }) => agent.Users.getMe(signal),
    staleTime: 60_000,
  })
  const combineChatMembers = useCallback(
    (results: UseQueryResult<UserDto[], Error>[]) =>
      chats.reduce<Record<string, UserDto[]>>((members, chat, index) => {
        const data = results[index]?.data
        if (data) members[chat.id] = data
        return members
      }, {}),
    [chats],
  )
  const chatMembers = useQueries({
    queries: chats.map((chat) => ({
      queryKey: queryKeys.chats.members(chat.id),
      queryFn: ({ signal }) => agent.Chats.getMembers(chat.id, signal),
      staleTime: 60_000,
    })),
    combine: combineChatMembers,
  })
  const messagesQuery = useQuery({
    queryKey: queryKeys.chats.messages(selectedChatId ?? ''),
    queryFn: ({ signal }) =>
      selectedChatId
        ? agent.Chats.messages(selectedChatId, signal)
        : Promise.resolve(EMPTY_MESSAGES),
    enabled: Boolean(selectedChatId),
  })
  const messages = useMemo(
    () =>
      (messagesQuery.data ?? []).filter(
        (message) => !message.ciphertext.startsWith('#InitCode'),
      ),
    [messagesQuery.data],
  )
  const activeChat = useMemo(
    () => chats.find((chat) => chat.id === selectedChatId),
    [chats, selectedChatId],
  )
  const activeChatMembers = useMemo(
    () =>
      selectedChatId
        ? (chatMembers[selectedChatId] ?? EMPTY_MEMBERS)
        : EMPTY_MEMBERS,
    [chatMembers, selectedChatId],
  )
  const refreshChats = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.chats.list(),
    })
  }, [queryClient])

  useEffect(() => {
    if (chatsQuery.error) {
      console.error('Failed to load chats:', chatsQuery.error)
    }
  }, [chatsQuery.error])

  useEffect(() => {
    if (activeUserQuery.error) {
      console.error(
        'Failed to load the active user:',
        activeUserQuery.error,
      )
    }
  }, [activeUserQuery.error])

  useEffect(() => {
    if (chats.length === 0) return

    const intervalId = setInterval(() => {
      if (document.hidden) return

      void queryClient
        .fetchQuery({
          queryKey: queryKeys.chats.listCount(chats.length),
          queryFn: ({ signal }) => agent.Chats.listCount(chats.length, signal),
          staleTime: 0,
        })
        .then((updatedChats) => {
          if (updatedChats) {
            queryClient.setQueryData(queryKeys.chats.list(), updatedChats)
          }
        })
        .catch((error: unknown) => {
          console.error('Failed to refresh chats:', error)
        })
    }, 8_000)

    return () => clearInterval(intervalId)
  }, [chats.length, queryClient])

  return {
    chats,
    activeUser: activeUserQuery.data,
    chatMembers,
    activeChat,
    activeChatMembers,
    messages,
    messageHistory: messagesQuery.data,
    refreshChats,
  }
}
