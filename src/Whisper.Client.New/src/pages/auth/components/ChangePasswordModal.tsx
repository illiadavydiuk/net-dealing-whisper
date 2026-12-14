import { useState, type SubmitEvent } from 'react'
import { Loader2, ShieldCheck } from 'lucide-react'
import { AuthService } from '../services/authService'
import { getAuthErrorMessage, getFormStringValue } from '../helpers/authHelper'
import { changePasswordFormSchema } from '../schemas/authSchemas'
import { Button } from '../../../shared/components/button'
import { AuthTextField } from './AuthTextField'

interface ChangePasswordModalProps {
  onClose: () => void
  isOpen: boolean
}

type SubmissionState =
  { kind: 'idle' } | { kind: 'submitting' } | { kind: 'error'; message: string }

export const ChangePasswordModal = ({
  onClose,
  isOpen,
}: ChangePasswordModalProps) => {
  const [submission, setSubmission] = useState<SubmissionState>({
    kind: 'idle',
  })

  const handleClose = () => {
    setSubmission({ kind: 'idle' })
    onClose()
  }

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const validation = changePasswordFormSchema.safeParse({
      currentPassword: getFormStringValue(formData, 'currentPassword'),
      newPassword: getFormStringValue(formData, 'newPassword'),
      confirmPassword: getFormStringValue(formData, 'confirmPassword'),
    })

    if (!validation.success) {
      const message = validation.error.issues[0]?.message ?? 'Error'
      setSubmission((currentSubmission) =>
        currentSubmission.kind === 'error' &&
        currentSubmission.message === message
          ? currentSubmission
          : { kind: 'error', message },
      )
      return
    }

    setSubmission({ kind: 'submitting' })
    try {
      await AuthService.changePassword(
        validation.data.currentPassword,
        validation.data.newPassword,
      )
      setSubmission({ kind: 'idle' })
      alert('Done!')
      onClose()
    } catch (error: unknown) {
      setSubmission({
        kind: 'error',
        message: getAuthErrorMessage(error, 'Error'),
      })
    }
  }

  const isSubmitting = submission.kind === 'submitting'

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-password-title"
        className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xl"
      >
        <div className="mb-6 flex items-center gap-3 text-[#40C3CC]">
          <ShieldCheck className="h-6 w-6" />
          <h3
            id="change-password-title"
            className="text-xl font-bold text-[#111]"
          >
            Change password
          </h3>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-4">
            <AuthTextField
              label="Old password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              placeholder="Current password"
              compact
            />
            <AuthTextField
              label="New password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              placeholder="New password"
              compact
            />
            <AuthTextField
              label="Confirmation"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Confirmation"
              compact
            />
          </div>

          {submission.kind === 'error' && (
            <p role="alert" className="mt-4 text-center text-sm text-red-600">
              {submission.message}
            </p>
          )}

          <div className="mt-8 flex gap-3">
            <Button
              type="button"
              variant="ghost"
              className="flex-1 text-gray-500 hover:bg-gray-100"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 border-none bg-whisper-gradient text-white shadow-md hover:opacity-90"
              disabled={isSubmitting}
            >
              {isSubmitting ? <Loader2 className="animate-spin" /> : 'Update'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
