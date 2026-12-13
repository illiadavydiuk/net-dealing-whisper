import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import agent from '../../../shared/api/agent'
import { db } from '../../../shared/api/db'
import { EncryptionService } from '../../../shared/utils/encryptionService'
import chatSocketService from '../services/ChatSocketService'
import type { ChatAttachmentDto, MessageCreateDto } from '../types/chat'

interface UseChatMessageActionsOptions {
  selectedChatId?: string
  refreshChats: () => Promise<void>
  onChatRemoved: () => void
}

export const useChatMessageActions = ({
  selectedChatId,
  refreshChats,
  onChatRemoved,
}: UseChatMessageActionsOptions) => {
  const queryClient = useQueryClient()

  const getChatSharedKey = useCallback(async (chatId: string) => {
    const auth = await db.auth.toCollection().last()
    return auth?.chats?.find((chat) => chat.chatId === chatId)?.sharedKey
  }, [])

  const sendMessage = useCallback(
    async (
      content: string,
      parentMessageId: string | null,
      attachments: ChatAttachmentDto[] = [],
    ) => {
      if (!selectedChatId) return

      try {
        const sharedKey = await getChatSharedKey(selectedChatId)
        if (!sharedKey) {
          alert('This chat is not secure yet. Wait for initialization to finish.')
          return
        }

        const { ciphertext, wrappedKey } =
          await EncryptionService.encryptMessage(content, sharedKey)
        const message: MessageCreateDto = {
          chatId: selectedChatId,
          ciphertext,
          wrappedKey,
          parentMessageId,
          attachments,
        }
        await chatSocketService.sendMessage(message)
      } catch (error) {
        console.error('Failed to send message:', error)
      }
    },
    [getChatSharedKey, selectedChatId],
  )

  const editMessage = useCallback(
    async (
      id: string,
      content: string,
      attachments: ChatAttachmentDto[] = [],
    ) => {
      if (!selectedChatId) return

      try {
        const sharedKey = await getChatSharedKey(selectedChatId)
        if (!sharedKey) {
          alert('This chat is not secure yet. Wait for initialization to finish.')
          return
        }

        const { ciphertext, wrappedKey } =
          await EncryptionService.encryptMessage(content, sharedKey)
        await chatSocketService.editMessage({
          id,
          ciphertext,
          wrappedKey,
          attachments,
        })
      } catch (error) {
        console.error("Couldn't edit message. Why? \n" + error)
      }
    },
    [getChatSharedKey, selectedChatId],
  )

  const removeMessage = useCallback(
    async (messageId: string) => {
      if (!selectedChatId) return

      try {
        await chatSocketService.removeMessage(messageId)
      } catch (error) {
        console.error("Couldn't remove message. Why? \n" + error)
      }
    },
    [selectedChatId],
  )

  const markMessageAsRead = useCallback(
    async (messageId: string) => {
      if (!selectedChatId) return

      try {
        await chatSocketService.markAsRead(messageId)
      } catch (error) {
        console.error("Couldn't mark message read. Why? \n" + error)
      }
    },
    [selectedChatId],
  )

  const removeChat = useCallback(
    async (chatId: string) => {
      await agent.Chats.remove(chatId)
      const localDb = await db.auth.toCollection().last()
      if (localDb) {
        await db.auth.put({
          ...localDb,
          chats: localDb.chats.filter((chat) => chat.chatId !== chatId),
        })
      }
      queryClient.removeQueries({
        queryKey: ['chats', chatId],
      })
      await refreshChats()
      onChatRemoved()
    },
    [onChatRemoved, queryClient, refreshChats],
  )

  return {
    getChatSharedKey,
    sendMessage,
    editMessage,
    removeMessage,
    markMessageAsRead,
    removeChat,
  }
}
