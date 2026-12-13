import { useCallback, useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../../../shared/api/queryKeys'
import { getAuthTokenFromDB } from '../../../shared/api/db'
import { EncryptionService } from '../../../shared/utils/encryptionService'
import chatSocketService from '../services/ChatSocketService'
import { DeliveryStatus, type MessageDto } from '../types/chat'

interface UseChatRealtimeOptions {
  selectedChatId?: string
  messageHistory?: MessageDto[]
  refreshChats: () => Promise<void>
  getChatSharedKey: (chatId: string) => Promise<string | undefined>
}

const EMPTY_DECRYPTED_MESSAGES: Record<string, string> = {}

const mergeChatDecryptedMessages = (
  previous: Record<string, Record<string, string>>,
  chatId: string,
  updates: Record<string, string>,
) => {
  const currentChatMessages = previous[chatId] ?? EMPTY_DECRYPTED_MESSAGES
  const changedUpdates = Object.entries(updates).filter(
    ([messageId, plaintext]) => currentChatMessages[messageId] !== plaintext,
  )

  if (changedUpdates.length === 0) return previous

  const nextChatMessages = { ...currentChatMessages }
  for (const [messageId, plaintext] of changedUpdates) {
    nextChatMessages[messageId] = plaintext
  }

  return {
    ...previous,
    [chatId]: nextChatMessages,
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const getCurrentUserId = (token: string): string => {
  const encodedPayload = token.split('.')[1]
  if (!encodedPayload) throw new Error('JWT payload is missing')

  const payload: unknown = JSON.parse(atob(encodedPayload))
  if (!isRecord(payload) || typeof payload.nameid !== 'string') {
    throw new Error('JWT payload does not contain a valid user ID')
  }

  return payload.nameid.toLowerCase()
}

export const useChatRealtime = ({
  selectedChatId,
  messageHistory,
  refreshChats,
  getChatSharedKey,
}: UseChatRealtimeOptions) => {
  const queryClient = useQueryClient()
  const [decryptedMessagesByChat, setDecryptedMessagesByChat] = useState<
    Record<string, Record<string, string>>
  >({})
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set())
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const currentUserIdRef = useRef<string | null>(null)
  const selectedChatIdRef = useRef(selectedChatId)
  const joinedChatIdRef = useRef<string | null>(null)
  const loadedHistoryChatIdsRef = useRef(new Set<string>())

  useEffect(() => {
    currentUserIdRef.current = currentUserId
  }, [currentUserId])

  useEffect(() => {
    selectedChatIdRef.current = selectedChatId
    if (!selectedChatId) joinedChatIdRef.current = null
  }, [selectedChatId])

  const decryptBatch = useCallback(
    async (messages: MessageDto[], chatId: string) => {
      const sharedKey = await getChatSharedKey(chatId)
      if (!sharedKey) {
        console.warn(
          `[Crypto] No key found for chat ${chatId}; decryption is unavailable.`,
        )
        return
      }

      const results: Record<string, string> = {}
      for (const message of messages) {
        if (
          message.wrappedKey === 'handshake_v1' ||
          message.ciphertext.startsWith('#InitCode')
        ) {
          continue
        }

        try {
          results[message.id] = await EncryptionService.decryptMessage(
            message.ciphertext,
            message.wrappedKey,
            sharedKey,
          )
        } catch {
          results[message.id] = 'Decryption error'
        }
      }

      if (Object.keys(results).length > 0) {
        setDecryptedMessagesByChat((previous) =>
          mergeChatDecryptedMessages(previous, chatId, results),
        )
      }
    },
    [getChatSharedKey],
  )

  const updateOwnMessageDeliveryStatus = useCallback(
    (messageId: string, deliveryStatus: string) => {
      const chatId = selectedChatIdRef.current
      const userId = currentUserIdRef.current
      if (!chatId || !userId) return

      queryClient.setQueryData<MessageDto[]>(
        queryKeys.chats.messages(chatId),
        (previous) => {
          if (!previous) return previous

          const currentMessage = previous.find(
            (message) => message.id === messageId,
          )
          if (
            !currentMessage ||
            currentMessage.senderId.toLowerCase() !== userId ||
            currentMessage.deliveryStatus === deliveryStatus ||
            (deliveryStatus === DeliveryStatus.Delivered &&
              currentMessage.deliveryStatus === DeliveryStatus.Read)
          ) {
            return previous
          }

          return previous.map((message) =>
            message.id === messageId ? { ...message, deliveryStatus } : message,
          )
        },
      )
    },
    [queryClient],
  )

  useEffect(() => {
    let isMounted = true

    const connect = async () => {
      try {
        const token = await getAuthTokenFromDB()
        if (!token) return

        try {
          const userId = getCurrentUserId(token)
          currentUserIdRef.current = userId
          setCurrentUserId(userId)
        } catch (error) {
          console.error('Failed to parse token:', error)
        }

        await chatSocketService.startConnection(token)
        if (!isMounted) return

        const selectedChat = selectedChatIdRef.current
        if (selectedChat && joinedChatIdRef.current !== selectedChat) {
          await chatSocketService.joinChat(selectedChat)
          joinedChatIdRef.current = selectedChat
        }

        chatSocketService.onMessageNew(async (message: MessageDto) => {
          try {
            setTypingUsers((previous) => {
              const senderId = message.senderId.toLowerCase()
              if (!previous.has(senderId)) return previous
              const next = new Set(previous)
              next.delete(senderId)
              return next
            })

            if (message.ciphertext.startsWith('#InitCode')) {
              const initialized =
                await EncryptionService.initializeReceiverSide(
                  message.chatId,
                  message.ciphertext,
                )
              if (initialized) await refreshChats()
              return
            }

            const sharedKey = await getChatSharedKey(message.chatId)
            if (sharedKey && message.wrappedKey !== 'handshake_v1') {
              const plaintext = await EncryptionService.decryptMessage(
                message.ciphertext,
                message.wrappedKey,
                sharedKey,
              )
              setDecryptedMessagesByChat((previous) =>
                mergeChatDecryptedMessages(previous, message.chatId, {
                  [message.id]: plaintext,
                }),
              )
            }

            queryClient.setQueryData<MessageDto[]>(
              queryKeys.chats.messages(message.chatId),
              (previous) => {
                if (
                  !previous ||
                  previous.some((item) => item.id === message.id)
                ) {
                  return previous
                }
                return [...previous, message]
              },
            )
          } catch (error) {
            console.error('Failed to process new message:', error)
          }
        })

        chatSocketService.onMessageEdited(async (message: MessageDto) => {
          try {
            const sharedKey = await getChatSharedKey(message.chatId)
            if (sharedKey) {
              const plaintext = await EncryptionService.decryptMessage(
                message.ciphertext,
                message.wrappedKey,
                sharedKey,
              )
              setDecryptedMessagesByChat((previous) =>
                mergeChatDecryptedMessages(previous, message.chatId, {
                  [message.id]: plaintext,
                }),
              )
            }

            queryClient.setQueryData<MessageDto[]>(
              queryKeys.chats.messages(message.chatId),
              (previous) => {
                if (!previous?.some((item) => item.id === message.id)) {
                  return previous
                }

                return previous.map((item) =>
                  item.id === message.id ? message : item,
                )
              },
            )
          } catch (error) {
            console.error('Failed to process edited message:', error)
          }
        })

        chatSocketService.onMessageRemoved((message) => {
          setDecryptedMessagesByChat((previous) => {
            const chatMessages = previous[message.chatId]
            if (!chatMessages || !(message.id in chatMessages)) return previous
            const nextChatMessages = { ...chatMessages }
            delete nextChatMessages[message.id]
            return { ...previous, [message.chatId]: nextChatMessages }
          })
          queryClient.setQueryData<MessageDto[]>(
            queryKeys.chats.messages(message.chatId),
            (previous) =>
              previous?.some((item) => item.id === message.id)
                ? previous.filter((item) => item.id !== message.id)
                : previous,
          )
        })

        chatSocketService.onTypingStarted((userId) => {
          const normalizedUserId = userId.toLowerCase()
          if (normalizedUserId !== currentUserIdRef.current) {
            setTypingUsers((previous) => {
              if (previous.has(normalizedUserId)) return previous
              return new Set(previous).add(normalizedUserId)
            })
          }
        })

        chatSocketService.onTypingStopped((userId) => {
          const normalizedUserId = userId.toLowerCase()
          if (normalizedUserId === currentUserIdRef.current) return

          setTypingUsers((previous) => {
            if (!previous.has(normalizedUserId)) return previous
            const next = new Set(previous)
            next.delete(normalizedUserId)
            return next
          })
        })

        chatSocketService.onMessageDelivered((messageId) => {
          updateOwnMessageDeliveryStatus(messageId, DeliveryStatus.Delivered)
        })

        chatSocketService.onMessageRead((messageId) => {
          updateOwnMessageDeliveryStatus(messageId, DeliveryStatus.Read)
        })
      } catch (error) {
        console.error('SignalR Error:', error)
      }
    }

    void connect()

    return () => {
      isMounted = false
      chatSocketService.offAll()
    }
  }, [
    getChatSharedKey,
    queryClient,
    refreshChats,
    updateOwnMessageDeliveryStatus,
  ])

  useEffect(() => {
    if (!selectedChatId || !messageHistory) return

    const shouldProcessHistory =
      !loadedHistoryChatIdsRef.current.has(selectedChatId)
    if (shouldProcessHistory) {
      loadedHistoryChatIdsRef.current.add(selectedChatId)
    }

    const loadHistory = async () => {
      try {
        if (shouldProcessHistory) {
          const initMessage = messageHistory.find((message) =>
            message.ciphertext.startsWith('#InitCode'),
          )
          if (initMessage) {
            const existingKey = await getChatSharedKey(selectedChatId)
            if (!existingKey) {
              const initialized =
                await EncryptionService.initializeReceiverSide(
                  selectedChatId,
                  initMessage.ciphertext,
                )
              if (initialized) await refreshChats()
            }
          }

          await decryptBatch(
            messageHistory.filter(
              (message) => !message.ciphertext.startsWith('#InitCode'),
            ),
            selectedChatId,
          )
        }

        if (
          joinedChatIdRef.current !== selectedChatId &&
          chatSocketService.isConnected()
        ) {
          await chatSocketService.joinChat(selectedChatId)
          joinedChatIdRef.current = selectedChatId
        }
      } catch (error) {
        console.error('Failed to load chat data:', error)
      }
    }

    void loadHistory()
  }, [
    decryptBatch,
    getChatSharedKey,
    messageHistory,
    refreshChats,
    selectedChatId,
  ])

  return {
    currentUserId,
    decryptedMessages:
      (selectedChatId && decryptedMessagesByChat[selectedChatId]) ||
      EMPTY_DECRYPTED_MESSAGES,
    typingUsers,
  }
}
