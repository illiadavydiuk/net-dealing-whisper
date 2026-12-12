import axios from 'axios'
import { jwtDecode, type JwtPayload } from 'jwt-decode'

export const getDecodedToken = (token: string | null): JwtPayload | null => {
  if (!token) return null

  try {
    return jwtDecode<JwtPayload>(token)
  } catch {
    return null
  }
}

export const isTokenExpired = (token: string | null): boolean => {
  const decodedToken = getDecodedToken(token)
  if (!decodedToken) return true

  return (
    typeof decodedToken.exp === 'number' && decodedToken.exp < Date.now() / 1000
  )
}

export const getAuthErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  if (axios.isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message
    if (typeof message === 'string' && message.trim()) return message
  }

  if (error instanceof Error && error.message) return error.message
  return fallback
}

export const getFormStringValue = (
  formData: FormData,
  name: string,
): string => {
  const value = formData.get(name)
  return typeof value === 'string' ? value : ''
}
