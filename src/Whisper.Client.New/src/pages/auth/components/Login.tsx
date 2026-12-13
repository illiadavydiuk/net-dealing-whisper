import { useState } from 'react'
import { LoginForm } from './LoginForm'
import { PasswordRecovery } from './PasswordRecovery'

type LoginView =
  | { kind: 'login'; email: string; message: string | null }
  | { kind: 'recovery'; email: string }

export const Login = () => {
  const [view, setView] = useState<LoginView>({
    kind: 'login',
    email: '',
    message: null,
  })

  if (view.kind === 'recovery') {
    return (
      <PasswordRecovery
        email={view.email}
        onBack={(email) => setView({ kind: 'login', email, message: null })}
        onComplete={(email) =>
          setView({
            kind: 'login',
            email,
            message: '',
          })
        }
      />
    )
  }

  return (
    <LoginForm
      initialEmail={view.email}
      message={view.message}
      onForgotPassword={(email) => setView({ kind: 'recovery', email })}
    />
  )
}
