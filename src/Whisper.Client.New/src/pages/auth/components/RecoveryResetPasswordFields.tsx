import { Loader2, ShieldCheck } from 'lucide-react'
import { AuthTextField } from './AuthTextField'

interface RecoveryResetPasswordFieldsProps {
  email: string
  onRequestAnotherCode: () => void
  isSubmitting: boolean
}

export function RecoveryResetPasswordFields({
  email,
  onRequestAnotherCode,
  isSubmitting,
}: RecoveryResetPasswordFieldsProps) {
  return (
    <>
      <input type="hidden" name="email" value={email} readOnly />
      <div className="flex items-center gap-2 px-1 text-[#2D6BA3]">
        <ShieldCheck className="h-4 w-4" />
        <span className="text-[10px] font-black uppercase tracking-widest">
          Security Challenge
        </span>
      </div>
      <AuthTextField
        label="6-Digit Verification Code"
        name="code"
        placeholder="000000"
        inputMode="numeric"
        labelColor="slate-600"
      />
      <AuthTextField
        label="New Secure Password"
        name="newPassword"
        type="password"
        autoComplete="new-password"
      />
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
        onClick={onRequestAnotherCode}
        disabled={isSubmitting}
        className="w-full rounded-sm text-center text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 transition-colors hover:text-[#2D6BA3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6BA3] focus-visible:ring-offset-2"
      >
        Code not received? Try again
      </button>
    </>
  )
}
