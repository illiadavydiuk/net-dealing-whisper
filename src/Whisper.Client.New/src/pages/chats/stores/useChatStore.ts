import { create } from 'zustand'

interface ChatStore {
  selectedChatId: string | undefined
  editedMessageId: string | null
  replyingMessageId: string | null
  selectChat: (chatId: string) => void
  clearSelectedChat: () => void
  setEditedMessageId: (messageId: string | null) => void
  setReplyingMessageId: (messageId: string | null) => void
}

export const useChatStore = create<ChatStore>((set) => ({
  selectedChatId: undefined,
  editedMessageId: null,
  replyingMessageId: null,
  selectChat: (selectedChatId) =>
    set({ selectedChatId, editedMessageId: null, replyingMessageId: null }),
  clearSelectedChat: () =>
    set({
      selectedChatId: undefined,
      editedMessageId: null,
      replyingMessageId: null,
    }),
  setEditedMessageId: (editedMessageId) => set({ editedMessageId }),
  setReplyingMessageId: (replyingMessageId) => set({ replyingMessageId }),
}))
