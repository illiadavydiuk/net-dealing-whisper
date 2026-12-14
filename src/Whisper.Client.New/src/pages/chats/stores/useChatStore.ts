import { create } from 'zustand'

interface ChatStore {
  selectedChatId: string | undefined
  selectChat: (chatId: string) => void
  clearSelectedChat: () => void
}

export const useChatStore = create<ChatStore>((set) => ({
  selectedChatId: undefined,
  selectChat: (selectedChatId) => set({ selectedChatId }),
  clearSelectedChat: () => set({ selectedChatId: undefined }),
}))
