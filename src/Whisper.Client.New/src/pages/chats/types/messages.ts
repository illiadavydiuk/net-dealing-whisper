export interface MessageComposerHandle {
  setValue: (value: string) => void
  appendValue: (value: string) => void
  send: () => void
  stopTyping: () => void
}
