import { useRef, useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { getAuthErrorMessage, getFormStringValue } from '../helpers/authHelper'
import { loginFormSchema } from '../schemas/authSchemas'
import { AuthService } from '../services/authService'
import { Input } from '../../../shared/components/input'

interface LoginFormProps {
  initialEmail: string
  message: string | null
  onForgotPassword: (email: string) => void
}

interface LoginState {
  isSubmitting: boolean
  error: string | null
}

export const LoginForm = ({
  initialEmail,
  message,
  onForgotPassword,
}: LoginFormProps) => {
  const [loginState, setLoginState] = useState<LoginState>({
    isSubmitting: false,
    error: null,
  })
  const formRef = useRef<HTMLFormElement>(null)
  const navigate = useNavigate()

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const validation = loginFormSchema.safeParse({
      email: getFormStringValue(formData, 'email'),
      password: getFormStringValue(formData, 'password'),
    })

    if (!validation.success) {
      const message =
        validation.error.issues[0]?.message ?? 'Authorization error'
      if (loginState.error !== message) {
        setLoginState((currentState) => ({ ...currentState, error: message }))
      }
      return
    }

    setLoginState((currentState) => ({
      ...currentState,
      isSubmitting: true,
    }))
    try {
      await AuthService.login(validation.data.email, validation.data.password)
      navigate('/chats')
    } catch (error: unknown) {
      setLoginState({
        isSubmitting: false,
        error: getAuthErrorMessage(error, 'Authorization error'),
      })
    }
  }

  const handleForgotPassword = () => {
    if (!formRef.current) return

    const formData = new FormData(formRef.current)
    onForgotPassword(getFormStringValue(formData, 'email').trim())
  }

  return (
    <div className="w-full space-y-4">
      {message && (
        <div
          role="status"
          className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-center text-xs font-bold text-emerald-700"
        >
          {message}
        </div>
      )}

      {loginState.error && (
        <div
          role="alert"
          className="rounded-xl border border-red-100 bg-red-50 p-3 text-center text-xs font-bold text-red-600"
        >
          {loginState.error}
        </div>
      )}

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full flex-col gap-4"
      >
        <label className="flex w-full flex-col gap-2">
          <span className="ml-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            Email Address
          </span>
          <Input
            className="h-auto rounded-2xl border-gray-100 bg-gray-100 px-4 py-3.5 text-base font-medium text-slate-900 shadow-sm shadow-blue-900/5 transition-all duration-300 placeholder:text-gray-300 focus:border-[#348F96]/50 focus:bg-white focus:ring-4 focus:ring-[#348F96]/5 md:text-base"
            type="email"
            name="email"
            autoComplete="email"
            defaultValue={initialEmail}
          />
        </label>

        <label className="flex w-full flex-col gap-2">
          <span className="ml-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            Secure Password
          </span>
          <Input
            className="h-auto rounded-2xl border-gray-100 bg-gray-100 px-4 py-3.5 text-base font-medium text-slate-900 shadow-sm shadow-blue-900/5 transition-all duration-300 placeholder:text-gray-300 focus:border-[#348F96]/50 focus:bg-white focus:ring-4 focus:ring-[#348F96]/5 md:text-base"
            type="password"
            name="password"
            autoComplete="current-password"
          />
        </label>

        <button
          type="button"
          onClick={handleForgotPassword}
          disabled={loginState.isSubmitting}
          className="-mt-2 mr-1 w-fit self-end rounded-sm text-right text-[10px] font-black uppercase tracking-widest text-[#348F96] transition-colors hover:text-[#2D6BA3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6BA3] focus-visible:ring-offset-2"
        >
          Forgot Password?
        </button>

        <button
          type="submit"
          disabled={loginState.isSubmitting}
          className="mt-2 flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-linear-[135deg] from-[#64B59D] via-[#348F96] to-[#2D6BA3] py-4 font-black uppercase tracking-widest text-white shadow-lg shadow-blue-200/20 transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6BA3] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loginState.isSubmitting ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            'start Whispering...'
          )}
        </button>
      </form>
    </div>
  )
}
