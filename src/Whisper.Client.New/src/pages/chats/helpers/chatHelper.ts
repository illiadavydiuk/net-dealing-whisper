export const getChatDisplayName = (chat: any, currentUserId: string | null) => {
  if (!chat.participants) return chat.name

  const otherUser = chat.participants.find((p: any) => p.id !== currentUserId)

  return otherUser?.username || 'Unknown'
}

export const getChatOtherUser = (chat: any, currentUserId: string | null) => {
  if (!chat.participants) return null

  return chat.participants.find((p: any) => p.id !== currentUserId)
}

import agent from '../../../shared/api/agent'
import { EncryptionService } from '../../../shared/utils/encryptionService'

export const ChatService = {
  async createNewChat(
    recipientId: string,
    recipientName: string,
    recipientDeviceId: string,
  ) {
    try {
      const serverChat = await agent.Chats.create(recipientId, recipientName)

      await EncryptionService.initializeChat(
        serverChat.id.toString(),
        recipientId,
        recipientDeviceId,
      )

      return serverChat
    } catch (error) {
      console.error('Помилка ініціалізації чату:', error)
      throw error
    }
  },
}
