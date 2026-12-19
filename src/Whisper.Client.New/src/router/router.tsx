import { createBrowserRouter, Navigate } from 'react-router-dom'
import AuthLayout from '../pages/auth/AuthLayout'
import LoginPage from '../pages/auth/LoginPage'
import SignUpPage from '../pages/auth/SingUpPage'
import ChatsPage from '../pages/chats/ChatsPage'
import AdminPage from '../pages/admin/AdminPage'
import NotFoundPage from '../pages/error/NotFoundPage'
import { guestOnly, requireUser } from './authMiddleware'

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <Navigate to="/auth/login" replace />,
    },
    {
      path: '/auth',
      element: <AuthLayout />,
      middleware: [guestOnly],
      children: [
        { path: 'login', element: <LoginPage /> },
        { path: 'signup', element: <SignUpPage /> },
      ],
    },
    {
      path: '/admin',
      element: <AdminPage />,
    },
    {
      middleware: [requireUser],
      children: [
        {
          path: '/chats',
          element: <ChatsPage />,
        },
      ],
    },
    {
      path: '*',
      element: <NotFoundPage />,
    },
  ],
  {
    future: {
      v8_middleware: true,
    },
  },
)
