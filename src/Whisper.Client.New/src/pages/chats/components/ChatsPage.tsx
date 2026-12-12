import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import agent from '../../../shared/api/agent'
import { queryKeys } from '../../../shared/api/queryKeys'
import chatSocketService from '../services/ChatSocketService'
import { db, getAuthTokenFromDB } from '../../../shared/api/db'
import { EncryptionService } from '../../../shared/utils/encryptionService'
import { ChatSidebar } from './ChatSidebar'
import { ChatWindow } from './ChatWindow'
import { UserInfoSidebar } from './UserInfoSidebar'
import { DeliveryStatus, type MessageDto } from '../types/chat'
import type { UserDto } from '../../../shared/types/user'

export const ChatsPageFeature = () => {
  const [decryptedMessages, setDecryptedMessages] = useState<
    Record<string, string>
  >({})
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set())
  const [selectedChatId, setSelectedChatId] = useState<string | undefined>(
    undefined,
  )
  const [showInfo, setShowInfo] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [profileData, setProfileData] = useState<UserDto>()
  const queryClient = useQueryClient()
  const chatsQuery = useQuery({
    queryKey: queryKeys.chats.list(),
    queryFn: ({ signal }) => agent.Chats.list(signal),
    staleTime: 8_000,
    refetchOnMount: 'always',
  })
  const chats = chatsQuery.data ?? []
  const activeUserQuery = useQuery({
    queryKey: queryKeys.users.me,
    queryFn: ({ signal }) => agent.Users.getMe(signal),
    staleTime: 60_000,
  })
  const activeUser = activeUserQuery.data
  const chatMemberQueries = useQueries({
    queries: chats.map((chat) => ({
      queryKey: queryKeys.chats.members(chat.id),
      queryFn: async ({ signal }: { signal: AbortSignal }) => {
        try {
          return await agent.Chats.getMembers(chat.id, signal)
        } catch (error) {
          console.error(
            `Помилка завантаження учасників чату ${chat.id}:`,
            error,
          )
          throw error
        }
      },
      staleTime: 60_000,
    })),
  })
  const chatMembers = chats.reduce<Record<string, UserDto[]>>(
    (members, chat, index) => {
      const data = chatMemberQueries[index]?.data
      if (data) members[chat.id] = data
      return members
    },
    {},
  )
  const messagesQuery = useQuery({
    queryKey: queryKeys.chats.messages(selectedChatId ?? ''),
    queryFn: async ({ signal }) => {
      if (!selectedChatId) return Promise.resolve([])
      try {
        return await agent.Chats.messages(selectedChatId, signal)
      } catch (error) {
        console.error('Помилка завантаження історії чату:', error)
        throw error
      }
    },
    enabled: Boolean(selectedChatId),
  })
  const messages = useMemo(
    () =>
      (messagesQuery.data ?? []).filter(
        (message) => !message.ciphertext.startsWith('#InitCode'),
      ),
    [messagesQuery.data],
  )
  const loadedHistoryRef = useRef(new Set<string>())
  const joinedChatRef = useRef<string | null>(null)
  const selectedChatIdRef = useRef(selectedChatId)
  useEffect(() => {
    if (chatsQuery.error) {
      console.error('Помилка завантаження списку чатів:', chatsQuery.error)
    }
  }, [chatsQuery.error])
  useEffect(() => {
    if (activeUserQuery.error) {
      console.error(
        'Помилка завантаження активного користувача:',
        activeUserQuery.error,
      )
    }
  }, [activeUserQuery.error])
  useEffect(() => {
    selectedChatIdRef.current = selectedChatId
    if (!selectedChatId) joinedChatRef.current = null
  }, [selectedChatId])

  const activeChat = useMemo(
    () => chats.find((c) => c.id === selectedChatId),
    [chats, selectedChatId],
  )
  const activeChatMembers = selectedChatId
    ? (chatMembers[selectedChatId] ?? [])
    : []

  const isPartnerTyping = useMemo(() => {
    if (!selectedChatId || !currentUserId || !activeChatMembers.length)
      return false
    const myId = String(currentUserId).toLowerCase()
    const partner = activeChatMembers.find((m: any) => {
      const memberId = m?.id || m
      return memberId && String(memberId).toLowerCase() !== myId
    })
    const partnerId = partner?.id || partner
    if (!partnerId) return false
    return typingUsers.has(String(partnerId).toLowerCase())
  }, [selectedChatId, currentUserId, typingUsers, activeChatMembers])

  const refreshChats = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.chats.list(),
    })
  }, [queryClient])

  const getChatSharedKey = async (chatId: string) => {
    const auth = await db.auth.toCollection().last()
    return auth?.chats?.find((c) => c.chatId === chatId)?.sharedKey
  }

  const decryptBatch = useCallback(
    async (msgList: MessageDto[], chatId: string) => {
      const key = await getChatSharedKey(chatId)
      if (!key) {
        console.warn(
          `[Crypto] Немає ключа для чату ${chatId}. Дешифрування неможливе.`,
        )
        return
      }
      const results: Record<string, string> = {}
      for (const msg of msgList) {
        if (
          msg.wrappedKey === 'handshake_v1' ||
          msg.ciphertext.startsWith('#InitCode')
        )
          continue
        try {
          results[msg.id] = await EncryptionService.decryptMessage(
            msg.ciphertext,
            msg.wrappedKey,
            key,
          )
        } catch (e) {
          results[msg.id] = 'Помилка дешифрування'
        }
      }
      setDecryptedMessages((prev) => ({ ...prev, ...results }))
    },
    [],
  )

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
        .catch((err: unknown) => {
          console.error('Помилка оновлення списку чатів:', err)
        })
    }, 8_000)
    return () => clearInterval(intervalId)
  }, [chats.length, queryClient])

  useEffect(() => {
    const connect = async () => {
      const token = await getAuthTokenFromDB()
      if (!token) {
        return
      }

      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setCurrentUserId(String(payload.nameid).toLowerCase())
      } catch (e) {
        console.error('Помилка парсингу токена', e)
      }

      try {
        await chatSocketService.startConnection(token)
        const selectedChatId = selectedChatIdRef.current
        if (selectedChatId && joinedChatRef.current !== selectedChatId) {
          await chatSocketService.joinChat(selectedChatId)
          joinedChatRef.current = selectedChatId
        }

        chatSocketService.onMessageNew(async (newMsg: MessageDto) => {
          setTypingUsers((prev) => {
            const next = new Set(prev)
            next.delete(String(newMsg.senderId).toLowerCase())
            return next
          })

          if (newMsg.ciphertext.startsWith('#InitCode')) {
            const success = await EncryptionService.initializeReceiverSide(
              newMsg.chatId,
              newMsg.ciphertext,
            )
            if (success) {
              await refreshChats()
            }
            return
          }

          const key = await getChatSharedKey(newMsg.chatId)
          if (key && newMsg.wrappedKey !== 'handshake_v1') {
            const plain = await EncryptionService.decryptMessage(
              newMsg.ciphertext,
              newMsg.wrappedKey,
              key,
            )
            setDecryptedMessages((prev) => ({ ...prev, [newMsg.id]: plain }))
          }

          queryClient.setQueryData<MessageDto[]>(
            queryKeys.chats.messages(newMsg.chatId),
            (previous) => {
              if (
                !previous ||
                previous.some((message) => message.id === newMsg.id)
              )
                return previous
              return [...previous, newMsg]
            },
          )
        })

        chatSocketService.onMessageEdited(async (editedMessage: MessageDto) => {
          const key = await getChatSharedKey(editedMessage.chatId)
          if (key) {
            const plainText = await EncryptionService.decryptMessage(
              editedMessage.ciphertext,
              editedMessage.wrappedKey,
              key,
            )
            setDecryptedMessages((prev) => ({
              ...prev,
              [editedMessage.id]: plainText,
            }))
          }

          queryClient.setQueryData<MessageDto[]>(
            queryKeys.chats.messages(editedMessage.chatId),
            (previous) =>
              previous?.map((message) =>
                message.id === editedMessage.id ? editedMessage : message,
              ),
          )
        })

        chatSocketService.onMessageRemoved(async (message: MessageDto) => {
          setDecryptedMessages((prev) => {
            const { [message.id]: _, ...res } = prev
            return res
          })
          queryClient.setQueryData<MessageDto[]>(
            queryKeys.chats.messages(message.chatId),
            (previous) => previous?.filter((item) => item.id !== message.id),
          )
        })

        chatSocketService.onTypingStarted((userId) => {
          const nid = String(userId).toLowerCase()
          if (nid !== currentUserId)
            setTypingUsers((prev) => new Set(prev).add(nid))
        })

        chatSocketService.onTypingStopped((userId) => {
          setTypingUsers((prev) => {
            const next = new Set(prev)
            next.delete(String(userId).toLowerCase())
            return next
          })
        })

        chatSocketService.onMessageDelivered((messageId: string) => {
          const chatId = selectedChatIdRef.current
          if (!chatId) return
          queryClient.setQueryData<MessageDto[]>(
            queryKeys.chats.messages(chatId),
            (previous) =>
              previous?.map((message) =>
                message.id === messageId
                  ? { ...message, deliveryStatus: DeliveryStatus.Delivered }
                  : message,
              ),
          )
        })

        chatSocketService.onMessageRead((messageId: string) => {
          const chatId = selectedChatIdRef.current
          if (!chatId) return
          queryClient.setQueryData<MessageDto[]>(
            queryKeys.chats.messages(chatId),
            (previous) =>
              previous?.map((message) =>
                message.id === messageId
                  ? { ...message, deliveryStatus: DeliveryStatus.Read }
                  : message,
              ),
          )
        })
      } catch (err) {
        console.error('SignalR Error:', err)
      }
    }

    connect()
    return () => {
      chatSocketService.offAll()
    }
  }, [currentUserId, queryClient, refreshChats])

  useEffect(() => {
    if (!selectedChatId || !messagesQuery.data) return
    const chatId = selectedChatId
    const history = messagesQuery.data
    const shouldProcessHistory = !loadedHistoryRef.current.has(chatId)
    if (shouldProcessHistory) loadedHistoryRef.current.add(chatId)

    const loadData = async () => {
      try {
        if (shouldProcessHistory) {
          const initMsg = history.find((message) =>
            message.ciphertext.startsWith('#InitCode'),
          )
          if (initMsg) {
            const existingKey = await getChatSharedKey(chatId)
            if (!existingKey) {
              console.log(
                '[Crypto] Знайдено InitCode в історії, ключ відсутній. Ініціалізація...',
              )
              const initialized =
                await EncryptionService.initializeReceiverSide(
                  chatId,
                  initMsg.ciphertext,
                )
              if (initialized) await refreshChats()
            }
          }
          await decryptBatch(
            history.filter(
              (message) => !message.ciphertext.startsWith('#InitCode'),
            ),
            chatId,
          )
        }

        if (
          joinedChatRef.current !== chatId &&
          chatSocketService.isConnected()
        ) {
          await chatSocketService.joinChat(chatId)
          joinedChatRef.current = chatId
        }
      } catch (err) {
        console.error('Помилка завантаження даних чату:', err)
      }
    }

    void loadData()
  }, [
    selectedChatId,
    currentUserId,
    messagesQuery.data,
    decryptBatch,
    refreshChats,
  ])

  const handleSendMessage = async (
    content: string,
    parentMessageId?: string | null,
    attachments: any[] = [],
  ) => {
    if (!selectedChatId) return
    try {
      const sharedKey = await getChatSharedKey(selectedChatId)
      if (!sharedKey) {
        alert('Канал ще не захищено. Зачекайте ініціалізації.')
        return
      }
      const { ciphertext, wrappedKey } = await EncryptionService.encryptMessage(
        content,
        sharedKey,
      )

      await chatSocketService.sendMessage({
        chatId: selectedChatId,
        ciphertext,
        wrappedKey,
        attachments: attachments,
        parentMessageId: parentMessageId || null,
      })
    } catch (err) {
      console.error('Помилка відправки:', err)
    }
  }

  // handles message editing
  const handleMessageEdit = async (
    id: string,
    message: string,
    attachments?: any[],
  ) => {
    if (!selectedChatId) return
    try {
      const sharedKey = await getChatSharedKey(selectedChatId)
      if (!sharedKey) {
        alert('Канал ще не захищено. Зачекайте ініціалізації.')
        return
      }
      const { ciphertext, wrappedKey } = await EncryptionService.encryptMessage(
        message,
        sharedKey,
      )
      await chatSocketService.editMessage({
        id,
        ciphertext,
        wrappedKey,
        attachments: attachments || [],
      })
    } catch (err) {
      console.error("Couldn't edit message. Why? \n" + err)
    }
  }

  // handle message removal
  const handleMessageRemove = async (messageId: string) => {
    if (!selectedChatId) return
    try {
      await chatSocketService.removeMessage(messageId)
    } catch (err) {
      console.error("Couldn't remove message. Why? \n" + err)
    }
  }

  // handle setting message delivery status to read
  const handleMessageRead = async (messageId: string) => {
    if (!selectedChatId) return
    try {
      await chatSocketService.markAsRead(messageId)
    } catch (err) {
      console.error("Couldn't mark message read. Why? \n" + err)
    }
  }

  // handles opening of profile info and sets the user for it
  const handleOpenProfile = async () => {
    if (!activeChat) return
    try {
      const user = chatMembers[activeChat.id]?.find(
        (member) => member.id != activeUser?.id,
      )
      if (user) {
        setProfileData(user)
        setShowInfo(true)
      }
    } catch (err) {
      console.error('Не вдалося завантажити профіль:', err)
    }
  }

  const handleChatRemoval = async () => {
    if (!activeChat) return
    await agent.Chats.remove(activeChat.id)
    const localDb = await db.auth.toCollection().last()
    if (localDb) {
      await db.auth.put({
        ...localDb,
        chats: localDb.chats.filter((chat) => chat.chatId != activeChat.id),
      })
    }
    queryClient.removeQueries({
      queryKey: ['chats', activeChat.id],
    })
    await refreshChats()
    setSelectedChatId(undefined)
  }

  // handle chat info panel update when switching chats
  useEffect(() => {
    if (showInfo && activeChat) {
      console.log('Update happened just now!')
      const user = chatMembers[activeChat.id]?.find(
        (member) => member.id != activeUser?.id,
      )
      if (user) {
        setProfileData(user)
      }
    }
  }, [showInfo, activeChat, chatMembers, activeUser])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f9fafb]">
      <ChatSidebar
        chats={chats}
        activeUser={activeUser}
        onSelectChat={(id) => setSelectedChatId(id)}
        refreshChats={refreshChats}
        activeChatId={selectedChatId}
        chatMembers={chatMembers}
      />
      {activeChat ? (
        <ChatWindow
          activeChat={activeChat}
          messages={messages}
          decryptedMessages={decryptedMessages}
          currentUserId={currentUserId}
          isPartnerTyping={isPartnerTyping}
          onShowInfo={handleOpenProfile}
          onSendMessage={handleSendMessage}
          onMessageEdit={handleMessageEdit}
          onMessageRemove={handleMessageRemove}
          onMessageRead={handleMessageRead}
          onChatRemoval={handleChatRemoval}
          activeChatMembers={chatMembers[activeChat.id]}
        />
      ) : (
        <p>{/* Select chat to begin chatting */}</p>
      )}
      {showInfo && profileData && (
        <UserInfoSidebar
          user={profileData}
          onClose={() => {
            setShowInfo(false)
          }}
        />
      )}
    </div>
  )
}
