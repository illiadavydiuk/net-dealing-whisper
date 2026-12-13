import { useCallback } from 'react'
import { EncryptionService } from '../../../shared/utils/encryptionService'
import ChatSocketService from '../services/ChatSocketService'
import { parseChatDto } from '../helpers/chatHelper'
import type { ChatRecipient } from '../types/chat'
import agent from '../../../shared/api/agent'

export const useCreateChat = (refreshChats: () => Promise<void>) =>
  useCallback(
    async (targetUser: ChatRecipient): Promise<boolean> => {
      try {
        const serverChat = parseChatDto(
          await agent.Chats.create(targetUser.id, targetUser.username),
        )
        const serverChatId = serverChat.id

        for (const deviceId of targetUser.activeDeviceIds) {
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
      } catch (error) {
        console.error('Create Chat Error:', error)
        return false
      }
    },
    [refreshChats],
  )
