import { createBrowserRouter, Navigate } from 'react-router-dom';
import AuthLayout from '../pages/auth/AuthLayout';
import LoginPage from '../pages/auth/LoginPage';
import SignUpPage from '../pages/auth/SingUpPage';
import ChatsPage from '../pages/chats/ChatsPage';
import ProtectedRoute from './ProtectedRoute';
import AdminPage from '../pages/admin/AdminPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/auth/login" replace />,
  },
  {
    path: '/auth',
    element: <AuthLayout />,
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
    element: <ProtectedRoute />,
    children: [
      {
        path: '/chats',
        element: <ChatsPage />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/auth/login" replace />,
  },
]);
