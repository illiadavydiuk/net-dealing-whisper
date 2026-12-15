import { memo, useCallback, useState } from 'react'
import { useChatSession } from '../../contexts/ChatSessionContext'
import { ChatWindowContent } from './ChatWindowContent'
import { UserInfoSidebar } from './UserInfoSidebar'

export const ChatWindow = memo(function ChatWindow() {
  const [infoChatId, setInfoChatId] = useState<string | null>(null)
  const { activeChat, activeChatMembers, currentUserId } = useChatSession()
  const activeChatId = activeChat?.id

  const handleShowInfo = useCallback(() => {
    if (activeChatId) setInfoChatId(activeChatId)
  }, [activeChatId])
  const handleCloseInfo = useCallback(() => setInfoChatId(null), [])

  const isInfoOpen = infoChatId === activeChatId
  const profileUser = activeChatMembers.find(
    (member) => member.id !== currentUserId,
  )
  if (!activeChat) return null

  return (
    <div className="flex flex-1 min-w-0 h-full">
      <ChatWindowContent onShowInfo={handleShowInfo} />
      {isInfoOpen && profileUser && (
        <UserInfoSidebar user={profileUser} onClose={handleCloseInfo} />
      )}
    </div>
  )
})
