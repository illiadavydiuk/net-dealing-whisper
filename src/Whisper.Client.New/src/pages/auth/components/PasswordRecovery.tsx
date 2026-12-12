import { useRef, useState, type SubmitEvent } from 'react'
import { ArrowLeft, Loader2, Mail, ShieldCheck } from 'lucide-react'
import { getAuthErrorMessage, getFormStringValue } from '../helpers/authHelper'
import {
  requestPasswordResetSchema,
  resetPasswordFormSchema,
} from '../schemas/authSchemas'
import { AuthService } from '../services/authService'
import { Input } from '../../../shared/components/input'

interface PasswordRecoveryProps {
  email: string
  onBack: (email: string) => void
  onComplete: (email: string) => void
}

type RecoveryStep = 'request-code' | 'reset-password'

interface RecoveryView {
  step: RecoveryStep
  email: string
}

interface RecoveryStatus {
  isSubmitting: boolean
  error: string | null
  notice: string | null
}

export const PasswordRecovery = ({
  email,
  onBack,
  onComplete,
}: PasswordRecoveryProps) => {
  const [view, setView] = useState<RecoveryView>({
    step: 'request-code',
    email,
  })
  const [status, setStatus] = useState<RecoveryStatus>({
    isSubmitting: false,
    error: null,
    notice: null,
  })
  const formRef = useRef<HTMLFormElement>(null)
  const isSubmitting = status.isSubmitting
  const { step } = view

  const handleRequestCode = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const validation = requestPasswordResetSchema.safeParse({
      email: getFormStringValue(formData, 'email'),
    })

    if (!validation.success) {
      const message =
        validation.error.issues[0]?.message ??
        'Failed to send code. Check that your Email is correct.'
      if (status.error !== message || status.notice !== null) {
        setStatus((currentStatus) => ({
          ...currentStatus,
          error: message,
          notice: null,
        }))
      }
      return
    }

    const recoveryEmail = validation.data.email
    setView((currentView) => ({ ...currentView, email: recoveryEmail }))
    setStatus((currentStatus) => ({
      ...currentStatus,
      isSubmitting: true,
      notice: null,
    }))
    try {
      await AuthService.requestPasswordReset(recoveryEmail)
      setView({ step: 'reset-password', email: recoveryEmail })
      setStatus({
        isSubmitting: false,
        error: null,
        notice: 'A confirmation code has been sent to your email.',
      })
    } catch (error: unknown) {
      setStatus({
        isSubmitting: false,
        error: getAuthErrorMessage(
          error,
          'Failed to send code. Check that your Email is correct.',
        ),
        notice: null,
      })
    }
  }

  const handleResetPassword = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const validation = resetPasswordFormSchema.safeParse({
      email: getFormStringValue(formData, 'email'),
      code: getFormStringValue(formData, 'code'),
      newPassword: getFormStringValue(formData, 'newPassword'),
    })

    if (!validation.success) {
      const message =
        validation.error.issues[0]?.message ?? 'Invalid code or expired.'
      if (status.error !== message) {
        setStatus((currentStatus) => ({ ...currentStatus, error: message }))
      }
      return
    }

    setStatus((currentStatus) => ({
      ...currentStatus,
      isSubmitting: true,
    }))
    try {
      await AuthService.resetPassword(validation.data)
      onComplete(validation.data.email)
    } catch (error: unknown) {
      setStatus((currentStatus) => ({
        ...currentStatus,
        isSubmitting: false,
        error: getAuthErrorMessage(error, 'Invalid code or expired.'),
      }))
    }
  }

  const handleBack = () => {
    if (!formRef.current) return

    const formData = new FormData(formRef.current)
    onBack(getFormStringValue(formData, 'email').trim())
  }

  const handleRequestAnotherCode = () => {
    setView((currentView) => ({
      ...currentView,
      step: 'request-code',
    }))
    setStatus({ isSubmitting: false, error: null, notice: null })
  }

  return (
    <div className="w-full space-y-4">
      {status.notice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-center text-xs font-bold text-emerald-700 animate-in fade-in zoom-in-95"
        >
          {status.notice}
        </div>
      )}

      {status.error && (
        <div
          role="alert"
          className="rounded-xl border border-red-100 bg-red-50 p-3 text-center text-xs font-bold text-red-600"
        >
          {status.error}
        </div>
      )}

      <form
        ref={formRef}
        onSubmit={
          step === 'request-code' ? handleRequestCode : handleResetPassword
        }
        noValidate
        className="flex w-full flex-col gap-4"
      >
        {step === 'request-code' && (
          <div className="flex items-center gap-2 px-1 text-[#2D6BA3]">
            <Mail className="h-4 w-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">
              Identity Recovery
            </span>
          </div>
        )}

        {step === 'request-code' ? (
          <label className="flex w-full flex-col gap-2">
            <span className="ml-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">
              Recovery Email
            </span>
            <Input
              className="h-auto rounded-2xl border-gray-100 bg-gray-100 px-4 py-3.5 text-base font-medium text-slate-900 shadow-sm shadow-blue-900/5 transition-all duration-300 placeholder:text-gray-300 focus:border-[#348F96]/50 focus:bg-white focus:ring-4 focus:ring-[#348F96]/5 md:text-base"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Введіть ваш email"
              defaultValue={view.email}
            />
          </label>
        ) : (
          <input type="hidden" name="email" value={view.email} readOnly />
        )}

        {step === 'request-code' ? (
          <>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-[135deg] from-[#64B59D] via-[#348F96] to-[#2D6BA3] py-4 font-black uppercase tracking-widest text-white shadow-lg shadow-blue-200/20 transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6BA3] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                'Request Code'
              )}
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 px-1 text-[#2D6BA3]">
              <ShieldCheck className="h-4 w-4" />
              <span className="text-[10px] font-black uppercase tracking-widest">
                Security Challenge
              </span>
            </div>
            <label className="flex w-full flex-col gap-2">
              <span className="ml-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">
                6-Digit Verification Code
              </span>
              <Input
                className="h-auto rounded-2xl border-gray-100 bg-gray-100 px-4 py-3.5 text-base font-medium text-slate-900 shadow-sm shadow-blue-900/5 transition-all duration-300 placeholder:text-gray-300 focus:border-[#348F96]/50 focus:bg-white focus:ring-4 focus:ring-[#348F96]/5 md:text-base"
                type="text"
                name="code"
                placeholder="000000"
                inputMode="numeric"
              />
            </label>

            <label className="flex w-full flex-col gap-2">
              <span className="ml-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                New Secure Password
              </span>
              <Input
                className="h-auto rounded-2xl border-gray-100 bg-gray-100 px-4 py-3.5 text-base font-medium text-slate-900 shadow-sm shadow-blue-900/5 transition-all duration-300 placeholder:text-gray-300 focus:border-[#348F96]/50 focus:bg-white focus:ring-4 focus:ring-[#348F96]/5 md:text-base"
                type="password"
                name="newPassword"
                autoComplete="new-password"
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-[135deg] from-[#64B59D] via-[#348F96] to-[#2D6BA3] py-4 font-black uppercase tracking-widest text-white shadow-lg shadow-blue-200/20 transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6BA3] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                'Verify & Update'
              )}
            </button>

            <button
              type="button"
              onClick={handleRequestAnotherCode}
              disabled={isSubmitting}
              className="w-full rounded-sm text-center text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 transition-colors hover:text-[#2D6BA3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6BA3] focus-visible:ring-offset-2"
            >
              Code not received? Try again
            </button>
          </>
        )}

        <button
          type="button"
          onClick={handleBack}
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-sm text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 transition-colors hover:text-[#2D6BA3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6BA3] focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-3 w-3" />
          Back to Login
        </button>
      </form>
    </div>
  )
}
