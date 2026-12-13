import { redirect } from 'react-router-dom'
import type { MiddlewareFunction } from 'react-router-dom'
import { isTokenExpired } from '../pages/auth/helpers/authHelper'
import { getAuthTokenFromDB } from '../shared/api/db'

const hasAuthenticatedUser = async (): Promise<boolean> => {
  const token = await getAuthTokenFromDB()
  return token !== null && !isTokenExpired(token)
}

export const guestOnly: MiddlewareFunction = async (_args, next) => {
  if (await hasAuthenticatedUser()) {
    throw redirect('/chats')
  }

  await next()
}

export const requireUser: MiddlewareFunction = async (_args, next) => {
  if (!(await hasAuthenticatedUser())) {
    throw redirect('/auth/login')
  }

  await next()
}
