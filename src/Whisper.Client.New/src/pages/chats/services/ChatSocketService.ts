import * as signalR from '@microsoft/signalr'
import type {
  MessageCreateDto,
  MessageDto,
  MessageUpdateDto,
  ReactionCreateDto,
} from '../types/chat'
import { EncryptionService } from '../../../shared/utils/encryptionService'
import { isMessageDto } from '../helpers/chatHelper'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

class ChatSocketService {
  private connection: signalR.HubConnection | null = null

  public async startConnection(token: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) return

    const baseUrl = import.meta.env.VITE_API_URL

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(`${baseUrl}ws/v1/chat`, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect()
      .build()

    try {
      await this.connection.start()
      console.log('Whisper WebSockets: Connected')
    } catch (err) {
      console.error('Whisper WebSockets Connection Error: ', err)
      throw err
    }
  }

  public isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected
  }

  public async joinChat(chatId: string) {
    if (this.isConnected()) {
      await this.connection?.invoke('JoinChat', chatId)
    } else {
      console.warn('JoinChat failed: Socket not connected')
    }
  }

  public async sendMessage(message: MessageCreateDto) {
    if (this.isConnected()) {
      await this.connection?.invoke('MessageSend', message)
    } else {
      console.error('Cannot send message: WebSocket is not connected')
    }
  }

  public async editMessage(message: MessageUpdateDto) {
    if (this.isConnected()) {
      await this.connection?.invoke('MessageEdit', message)
    } else {
      console.error('Cannot send message: WebSocket is not connected')
    }
  }

  public async removeMessage(messageId: string) {
    if (this.isConnected()) {
      await this.connection?.invoke('MessageRemove', messageId)
    } else {
      console.error('Cannot send message: WebSocket is not connected')
    }
  }

  public async addReaction(reaction: ReactionCreateDto) {
    if (this.isConnected()) {
      await this.connection?.invoke('ReactionAdd', reaction)
    }
  }

  public async startTyping(chatId: string) {
    if (this.isConnected()) {
      await this.connection?.invoke('TypingStart', chatId)
    }
  }

  public async stopTyping(chatId: string) {
    if (this.isConnected()) {
      await this.connection?.invoke('TypingStop', chatId)
    }
  }
  public async markAsRead(messageId: string) {
    if (this.isConnected()) {
      await this.connection?.invoke('MessageRead', messageId)
    }
  }
  public async confirmDelivery(messageId: string) {
    if (this.isConnected()) {
      await this.connection?.invoke('MessageDeliver', messageId)
    }
  }

  public onMessageNew(callback: (message: MessageDto) => void) {
    this.connection?.on('message-new', async (payload: unknown) => {
      if (!isRecord(payload)) {
        console.error('Ignoring invalid message-new event payload.')
        return
      }

      const { chatId, ciphertext } = payload
      if (
        typeof ciphertext === 'string' &&
        ciphertext.startsWith('#InitCode') &&
        typeof chatId === 'string'
      ) {
        console.log('🔑 [Socket] Handshake received for chat:', chatId)
        await EncryptionService.initializeReceiverSide(chatId, ciphertext)
        return
      }

      if (!isMessageDto(payload)) {
        console.error('Ignoring malformed message-new event payload.')
        return
      }

      callback(payload)
    })
  }

  public onMessageEdited(callback: (message: MessageDto) => void) {
    this.connection?.on('message-edited', (payload: unknown) => {
      if (!isMessageDto(payload)) {
        console.error('Ignoring malformed message-edited event payload.')
        return
      }

      callback(payload)
    })
  }

  public onMessageRemoved(callback: (message: MessageDto) => void) {
    this.connection?.on('message-removed', (payload: unknown) => {
      if (!isMessageDto(payload)) {
        console.error('Ignoring malformed message-removed event payload.')
        return
      }

      callback(payload)
    })
  }

  public onMessageRead(callback: (messageId: string) => void) {
    this.onStringEvent('message-read', callback)
  }

  public onMessageDelivered(callback: (messageId: string) => void) {
    this.onStringEvent('message-delivered', callback)
  }

  public onTypingStarted(callback: (userId: string) => void) {
    this.onStringEvent('typing-start', callback)
  }

  public onTypingStopped(callback: (userId: string) => void) {
    this.onStringEvent('typing-stop', callback)
  }

  private onStringEvent(eventName: string, callback: (value: string) => void) {
    this.connection?.on(eventName, (payload: unknown) => {
      if (typeof payload !== 'string') {
        console.error(`Ignoring malformed ${eventName} event payload.`)
        return
      }

      callback(payload)
    })
  }

  public offAll() {
    if (this.connection) {
      this.connection.off('message-new')
      this.connection.off('message-edited')
      this.connection.off('message-removed')
      this.connection.off('typing-start')
      this.connection.off('message-read')
      this.connection.off('typing-stop')
      this.connection.off('message-delivered')
    }
  }

  public async stopConnection() {
    if (this.connection) {
      await this.connection.stop()
      this.connection = null
      console.log('🔌 Whisper WebSockets: Disconnected')
    }
  }
}

export default new ChatSocketService()
