import agent from '../../../shared/api/agent'
import { EncryptionService } from '../../../shared/utils/encryptionService'
import type {
  ChatAttachmentDto,
  ChatDto,
  ChatRecipient,
  MessageDto,
} from '../types/chat'

type UnknownRecord = Record<string, unknown>

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const firstString = (...values: unknown[]): string | undefined =>
  values.find((value): value is string => typeof value === 'string')

const firstNumber = (...values: unknown[]): number | undefined =>
  values.find((value): value is number => typeof value === 'number')

export const parseChatDto = (value: unknown): ChatDto => {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.isGroup !== 'boolean' ||
    typeof value.createdBy !== 'string' ||
    (value.unreadMessages !== undefined &&
      typeof value.unreadMessages !== 'number')
  ) {
    throw new Error('Сервер повернув некоректні дані чату.')
  }

  return {
    id: value.id,
    name: value.name,
    isGroup: value.isGroup,
    createdBy: value.createdBy,
    unreadMessages: value.unreadMessages,
  }
}

export const parseChatRecipientList = (value: unknown): ChatRecipient[] => {
  if (!Array.isArray(value)) {
    throw new Error('Сервер повернув некоректний список користувачів.')
  }

  return value.map((recipient): ChatRecipient => {
    if (
      !isRecord(recipient) ||
      typeof recipient.id !== 'string' ||
      typeof recipient.username !== 'string' ||
      (recipient.activeDeviceIds !== undefined &&
        (!Array.isArray(recipient.activeDeviceIds) ||
          !recipient.activeDeviceIds.every(
            (deviceId): deviceId is string => typeof deviceId === 'string',
          )))
    ) {
      throw new Error('Сервер повернув некоректні дані користувача.')
    }

    return {
      id: recipient.id,
      username: recipient.username,
      activeDeviceIds: recipient.activeDeviceIds ?? [],
    }
  })
}

export const normalizeChatAttachment = (
  input: unknown,
): ChatAttachmentDto | null => {
  let value = input

  if (typeof value === 'string') {
    try {
      const parsedValue: unknown = JSON.parse(value)
      value = parsedValue
    } catch {
      return null
    }
  }

  if (!isRecord(value)) return null

  const attachmentId = firstString(
    value.attachmentId,
    value.AttachmentId,
    value.id,
    value.Id,
    value._id,
  )
  const name = firstString(value.name, value.Name)
  const url = firstString(value.url, value.Url)
  const contentType = firstString(value.contentType, value.ContentType)
  const size = firstNumber(value.size, value.Size)

  return {
    attachmentId,
    name,
    url,
    contentType,
    size,
    AttachmentId: attachmentId,
    Name: name,
    Url: url,
    ContentType: contentType,
    Size: size,
    id: attachmentId,
    Id: attachmentId,
    _id: attachmentId,
  }
}

export const parseUploadedAttachment = (
  response: unknown,
): ChatAttachmentDto & { attachmentId: string } => {
  const payload =
    isRecord(response) && 'data' in response ? response.data : response
  const attachment = normalizeChatAttachment(payload)
  const attachmentId = attachment?.attachmentId
  const name = attachment?.name
  const url = attachment?.url
  const contentType = attachment?.contentType
  const size = attachment?.size

  if (!attachmentId || !name || !url || !contentType || size === undefined) {
    throw new Error('Сервер повернув некоректні дані вкладення.')
  }

  return { attachmentId, name, url, contentType, size }
}

export const isMessageDto = (value: unknown): value is MessageDto => {
  if (!isRecord(value)) return false

  return (
    typeof value.id === 'string' &&
    typeof value.chatId === 'string' &&
    typeof value.senderId === 'string' &&
    typeof value.ciphertext === 'string' &&
    typeof value.wrappedKey === 'string' &&
    (value.parentMessageId === undefined ||
      typeof value.parentMessageId === 'string' ||
      value.parentMessageId === null) &&
    typeof value.deliveryStatus === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string' &&
    Array.isArray(value.attachments) &&
    value.attachments.every(
      (attachment) =>
        typeof attachment === 'string' ||
        normalizeChatAttachment(attachment) !== null,
    ) &&
    Array.isArray(value.reactions) &&
    value.reactions.every(
      (reaction) =>
        isRecord(reaction) &&
        typeof reaction.id === 'string' &&
        typeof reaction.userId === 'string' &&
        typeof reaction.emoji === 'string' &&
        typeof reaction.createdAt === 'string',
    )
  )
}

export const getChatDisplayName = (
  chat: ChatDto & {
    participants?: Array<Pick<ChatRecipient, 'id' | 'username'>>
  },
  currentUserId: string | null,
): string => {
  if (!chat.participants) return chat.name

  const otherUser = chat.participants.find(
    (participant) => participant.id !== currentUserId,
  )

  return otherUser?.username || 'Unknown'
}

export const getChatOtherUser = (
  chat: ChatDto & {
    participants?: Array<Pick<ChatRecipient, 'id' | 'username'>>
  },
  currentUserId: string | null,
): Pick<ChatRecipient, 'id' | 'username'> | null => {
  if (!chat.participants) return null

  return (
    chat.participants.find((participant) => participant.id !== currentUserId) ??
    null
  )
}

export const ChatService = {
  async createNewChat(
    recipientId: string,
    recipientName: string,
    recipientDeviceId: string,
  ) {
    try {
      const serverChat = parseChatDto(
        await agent.Chats.create(recipientId, recipientName),
      )

      await EncryptionService.initializeChat(
        serverChat.id,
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
