export const queryKeys = {
  admin: {
    dashboard: ['admin', 'dashboard'] as const,
  },
  chats: {
    all: ['chats'] as const,
    list: () => ['chats', 'list'] as const,
    listCount: (count: number) => ['chats', 'list-count', count] as const,
    messages: (chatId: string) => ['chats', chatId, 'messages'] as const,
    members: (chatId: string) => ['chats', chatId, 'members'] as const,
  },
  users: {
    me: ['users', 'me'] as const,
    search: (username: string) => ['users', 'search', username] as const,
  },
  emojis: {
    all: ['emojis', 'all'] as const,
    search: (query: string) => ['emojis', 'search', query] as const,
  },
  gifs: {
    trending: ['gifs', 'trending'] as const,
    search: (query: string) => ['gifs', 'search', query] as const,
  },
  enrichment: {
    card: (bin: string) => ['enrichment', 'card', bin] as const,
  },
}
