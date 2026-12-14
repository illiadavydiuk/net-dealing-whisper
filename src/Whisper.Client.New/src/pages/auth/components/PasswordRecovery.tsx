import { useRef, useState, type SubmitEvent } from 'react'
import { ArrowLeft } from 'lucide-react'
import { getAuthErrorMessage, getFormStringValue } from '../helpers/authHelper'
import {
  requestPasswordResetSchema,
  resetPasswordFormSchema,
} from '../schemas/authSchemas'
import { AuthService } from '../services/authService'
import { RecoveryRequestCodeFields } from './RecoveryRequestCodeFields'
import { RecoveryResetPasswordFields } from './RecoveryResetPasswordFields'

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

  const isSubmitting = status.isSubmitting
  const { step } = view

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
        {step === 'request-code' ? (
          <RecoveryRequestCodeFields
            email={view.email}
            isSubmitting={isSubmitting}
          />
        ) : (
          <RecoveryResetPasswordFields
            email={view.email}
            isSubmitting={isSubmitting}
            onRequestAnotherCode={handleRequestAnotherCode}
          />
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
