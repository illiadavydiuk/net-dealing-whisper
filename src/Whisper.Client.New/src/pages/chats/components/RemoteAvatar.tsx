import { memo, useState, useEffect } from 'react'
import { Avatar, AvatarFallback } from '../../../shared/components/avatar'
import agent from '../../../shared/api/agent'

const avatarCache = new Map<string, string>()

export const RemoteAvatar = memo(function RemoteAvatar({
  link,
  initial,
  className,
}: {
  link?: string
  initial: string
  className?: string
}) {
  const [loadedAvatar, setLoadedAvatar] = useState<{
    fileId: string
    blobUrl: string
  } | null>(null)
  const fileId = link?.split('/').pop()

  useEffect(() => {
    if (!fileId || avatarCache.has(fileId)) return

    let isSubscribed = true

    const fetchImage = async () => {
      try {
        const blob = await agent.Media.download(fileId)
        if (isSubscribed) {
          const objectUrl = URL.createObjectURL(blob)
          avatarCache.set(fileId, objectUrl)
          setLoadedAvatar({ fileId, blobUrl: objectUrl })
        }
      } catch (err) {
        console.error('Avatar download error:', err)
      }
    }

    fetchImage()

    return () => {
      isSubscribed = false
    }
  }, [fileId])

  const blobUrl = fileId
    ? (avatarCache.get(fileId) ??
      (loadedAvatar?.fileId === fileId ? loadedAvatar.blobUrl : ''))
    : ''

  return (
    <Avatar className={className}>
      {blobUrl && (
        <div className="absolute inset-0 z-10 bg-white rounded-full">
          <img
            src={blobUrl}
            alt={initial}
            className="w-full h-full object-cover rounded-full"
          />
        </div>
      )}
      <AvatarFallback className="z-0 bg-gray-100 flex items-center justify-center w-full h-full text-[10px] text-gray-500 font-bold uppercase">
        {initial}
      </AvatarFallback>
    </Avatar>
  )
})
