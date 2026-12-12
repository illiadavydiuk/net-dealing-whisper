import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { getAuthErrorMessage, getFormStringValue } from '../helpers/authHelper'
import { signUpFormSchema } from '../schemas/authSchemas'
import { AuthService } from '../services/authService'
import { Input } from '../../../shared/components/input'

interface SubmissionState {
  isSubmitting: boolean
  error: string | null
}

export const SignUp = () => {
  const [submission, setSubmission] = useState<SubmissionState>({
    isSubmitting: false,
    error: null,
  })
  const navigate = useNavigate()

  const handleSignUp = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const validation = signUpFormSchema.safeParse({
      username: getFormStringValue(formData, 'username'),
      email: getFormStringValue(formData, 'email'),
      password: getFormStringValue(formData, 'password'),
    })

    if (!validation.success) {
      const message =
        validation.error.issues[0]?.message ??
        'Failed to initialize security protocol.'
      if (submission.error !== message) {
        setSubmission((currentState) => ({ ...currentState, error: message }))
      }
      return
    }

    setSubmission((currentState) => ({
      ...currentState,
      isSubmitting: true,
    }))
    try {
      await AuthService.register(
        validation.data.username,
        validation.data.email,
        validation.data.password,
      )
      navigate('/auth/login')
    } catch (error: unknown) {
      setSubmission({
        isSubmitting: false,
        error: getAuthErrorMessage(
          error,
          'Failed to initialize security protocol.',
        ),
      })
    }
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <form
        onSubmit={handleSignUp}
        noValidate
        className="flex w-full flex-col gap-4"
      >
        {submission.error && (
          <div
            role="alert"
            className="rounded-xl border border-red-100 bg-red-50 p-3 text-center text-xs font-bold text-red-600"
          >
            {submission.error}
          </div>
        )}

        <label className="flex w-full flex-col gap-2">
          <span className="ml-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            Username
          </span>
          <Input
            className="h-auto rounded-2xl border-gray-100 bg-gray-100 px-4 py-3.5 text-base font-medium text-slate-900 shadow-sm shadow-blue-900/5 transition-all duration-300 placeholder:text-gray-300 focus:border-[#348F96]/50 focus:bg-white focus:ring-4 focus:ring-[#348F96]/5 md:text-base"
            name="username"
            placeholder="your_whisper_name"
            autoComplete="username"
          />
        </label>

        <label className="flex w-full flex-col gap-2">
          <span className="ml-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            Email Address
          </span>
          <Input
            className="h-auto rounded-2xl border-gray-100 bg-gray-100 px-4 py-3.5 text-base font-medium text-slate-900 shadow-sm shadow-blue-900/5 transition-all duration-300 placeholder:text-gray-300 focus:border-[#348F96]/50 focus:bg-white focus:ring-4 focus:ring-[#348F96]/5 md:text-base"
            type="email"
            name="email"
            placeholder="your@email.com"
            autoComplete="email"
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
            placeholder="••••••••"
            autoComplete="new-password"
          />
        </label>

        <button
          type="submit"
          disabled={submission.isSubmitting}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-linear-[135deg] from-[#64B59D] via-[#348F96] to-[#2D6BA3] py-4 font-black uppercase tracking-wider text-white shadow-lg shadow-blue-200/50 transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6BA3] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submission.isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Initializing...</span>
            </>
          ) : (
            'Initialize Protocol'
          )}
        </button>

        <p className="mt-2 px-4 text-center text-[10px] font-medium uppercase leading-relaxed tracking-widest text-gray-400">
          By initializing, you generate a unique E2EE identity bundle secured by
          Whisper
        </p>
      </form>
    </div>
  )
}
