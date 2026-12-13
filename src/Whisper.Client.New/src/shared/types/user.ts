export interface UserDto {
  id: string
  username: string
  displayName: string | null
  pfpLink: string | null
  bio: string | null
  lastSeen: Date
  activeDeviceId: string[]
}

export interface UpdateUserDto {
  displayName: string | null
  bio: string | null
  pfpLink: string | null
}
