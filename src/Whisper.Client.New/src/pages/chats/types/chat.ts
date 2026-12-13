export const DeliveryStatus = {
  Sent: 'Sent',
  Delivered: 'Delivered',
  Read: 'Read',
} as const

export interface ChatDto {
  id: string
  name: string
  isGroup: boolean
  createdBy: string
  unreadMessages?: number
}

export interface ChatRecipient {
  id: string
  username: string
  activeDeviceIds: string[]
}

export interface ChatAttachmentDto {
  attachmentId?: string
  name?: string
  url?: string
  contentType?: string
  size?: number
  AttachmentId?: string
  Name?: string
  Url?: string
  ContentType?: string
  Size?: number
  id?: string
  Id?: string
  _id?: string
}

export interface UploadedChatAttachment extends ChatAttachmentDto {
  attachmentId: string
}

export type ChatAttachmentInput = ChatAttachmentDto | string

export interface ReactionDto {
  id: string
  userId: string
  emoji: string
  createdAt: string
}

export interface MessageCreateDto {
  chatId: string
  ciphertext: string
  wrappedKey: string
  parentMessageId: string | null
  attachments: ChatAttachmentDto[]
}

export interface MessageUpdateDto {
  id: string
  ciphertext: string
  wrappedKey: string
  attachments: ChatAttachmentDto[]
}

export interface MessageDto {
  id: string
  chatId: string
  senderId: string
  ciphertext: string
  wrappedKey: string
  parentMessageId?: string | null
  deliveryStatus: string
  createdAt: string
  updatedAt: string
  attachments: ChatAttachmentInput[]
  reactions: ReactionDto[]
}

export interface ReactionCreateDto {
  messageId: string
  emoji: string
}
