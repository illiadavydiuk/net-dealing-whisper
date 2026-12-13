import axios from 'axios'
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { getAuthTokenFromDB, clearAuthData } from './db'
import type { UpdateUserDto, UserDto } from '../types/user'
import type { EmojiDto } from '../../pages/chats/types/emoji'
import type { BinlistResponseDto } from '../../pages/chats/types/binlist'
import type { GifResponseDto } from '../../pages/chats/types/gif'
import type {
  ChatDto,
  MessageCreateDto,
  MessageDto,
} from '../../pages/chats/types/chat'
import type {
  AuthMessageResponse,
  AuthResponse,
  ChangePasswordData,
  LoginData,
  RegisterData,
  ResetPasswordData,
} from '../../pages/auth/types/auth'
import type { AdminDashboardData } from '../../pages/admin/types/admin.ts'
import type { KeyBundleDto } from '../types/keys'

const agent = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

agent.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await getAuthTokenFromDB()

      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      } else {
        console.warn('[Axios Warning] Token not found.')
      }
    } catch (error) {
      console.error(error)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

agent.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (
      error.response &&
      error.response.status === 401 &&
      window.location.pathname !== '/auth/login'
    ) {
      await clearAuthData()
      localStorage.clear()
      window.location.replace('/auth/login')
    }
    return Promise.reject(error)
  },
)

const responseBody = <T>(response: AxiosResponse<T>) => response.data

const requests = {
  get: <T>(url: string, signal?: AbortSignal) =>
    agent.get<T>(url, { signal }).then(responseBody),
  post: <T>(url: string, body: object) =>
    agent.post<T>(url, body).then(responseBody),
  put: <T>(url: string, body: object) =>
    agent.put<T>(url, body).then(responseBody),
  delete: <T>(url: string) => agent.delete<T>(url).then(responseBody),
}

const Auth = {
  login: (body: LoginData) =>
    requests.post<AuthResponse>('/api/v1/Auth/login', body),
  register: (body: RegisterData) =>
    requests.post<AuthResponse>('/api/v1/Auth/register', body),
  logout: () => requests.post('/api/v1/Auth/logout', {}),
  refresh: (token: string) =>
    requests.post<AuthResponse>('/api/v1/Auth/refresh', {
      refreshToken: token,
    }),
  changePassword: (body: ChangePasswordData) =>
    requests.post<void>('/api/v1/Auth/change-password', body),
  forgotPassword: (email: string) =>
    requests.post<AuthMessageResponse>('/api/v1/Auth/forgot-password', {
      email,
    }),
  resetPassword: (body: ResetPasswordData) =>
    requests.post<AuthMessageResponse>('/api/v1/Auth/reset-password', body),
}

const Chats = {
  list: (signal?: AbortSignal) =>
    requests.get<ChatDto[]>('/api/v1/Chats/list', signal),
  listCount: (count: number, signal?: AbortSignal) =>
    requests.get<ChatDto[] | null>(`/api/v1/Chats/list/${count}`, signal),
  messages: (chatId: string, signal?: AbortSignal) =>
    requests.get<MessageDto[]>(
      `/api/v1/Chats/${chatId}/messages?limit=50&offset=0`,
      signal,
    ),
  create: (receiverId: string, name: string) =>
    requests.post<unknown>(`/api/v1/Chats/create/${receiverId}`, {
      name: name,
      isGroup: false,
    }),
  sendMessage: (body: MessageCreateDto) =>
    requests.post<unknown>('/api/v1/Chats/messages', body),
  getMembers: (chatId: string, signal?: AbortSignal) =>
    requests.get<UserDto[]>(`/api/v1/Chats/${chatId}/get-members`, signal),
  remove: (chatId: string) => requests.delete(`/api/v1/Chats/${chatId}`),
}

const Users = {
  search: (username: string, signal?: AbortSignal) =>
    requests.get<unknown>(
      `/api/v1/Users/search-user/${encodeURIComponent(username)}`,
      signal,
    ),

  me: (signal?: AbortSignal) =>
    requests.get<UserDto>('/api/v1/Users/me', signal),

  mePut: (body: UpdateUserDto) =>
    requests.put<UserDto>('/api/v1/Users/me', body),
  getMe: (signal?: AbortSignal) =>
    requests.get<UserDto>('/api/v1/Users/me', signal),
  deleteDevice: (deviceId: string) =>
    requests.delete(`/api/v1/Users/devices/${deviceId}`),
}

const Keys = {
  getBundle: (deviceId: string) =>
    requests.get<KeyBundleDto>(`/api/v1/Keys/bundle/${deviceId}`),

  postBundle: (deviceId: string, keys: string[]) =>
    requests.post(`/api/v1/Keys/bundle/${deviceId}`, keys),

  getStatus: (deviceId: string) =>
    requests.get<unknown>(`/api/v1/Keys/status/${deviceId}`),
}

const Emojis = {
  getAll: (signal?: AbortSignal) =>
    requests.get<EmojiDto[]>('/api/v1/Emojis/', signal),

  getBySearch: (query: string, signal?: AbortSignal) =>
    requests.get<EmojiDto[]>(
      `/api/v1/Emojis/search?query=${encodeURIComponent(query)}`,
      signal,
    ),
}

const Gifs = {
  getTrending: (signal?: AbortSignal) =>
    requests.get<GifResponseDto>('/api/v1/Gifs/trending', signal),

  getBySearch: (query: string, signal?: AbortSignal) =>
    requests.get<GifResponseDto>(
      `/api/v1/Gifs/search?query=${encodeURIComponent(query)}`,
      signal,
    ),
}

const Enrichment = {
  getCardData: (bin: string, signal?: AbortSignal) =>
    requests.get<BinlistResponseDto>(`/api/v1/Binlist/card/${bin}`, signal),
}
const Admin = {
  getDashboardData: (signal?: AbortSignal) =>
    requests.get<AdminDashboardData>('/api/v1/Admin/dashboard', signal),
}

const Media = {
  upload: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return agent.post<unknown>('/api/v1/Media/upload', formData)
  },
  download: (fileId: string) => {
    return agent
      .get<Blob>(`/api/v1/Media/download/${fileId}`, {
        responseType: 'blob',
      })
      .then((response) => response.data)
  },
}

const agentService = {
  Chats,
  Users,
  Auth,
  Keys,
  Enrichment,
  Admin,
  Emojis,
  Gifs,
  Media,
}

export default agentService
