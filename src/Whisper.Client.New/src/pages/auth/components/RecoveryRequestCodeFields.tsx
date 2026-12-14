import { Loader2, Mail } from 'lucide-react'
import { AuthTextField } from './AuthTextField'

interface RecoveryRequestCodeFieldsProps {
  email: string
  isSubmitting: boolean
}

export function RecoveryRequestCodeFields({
  email,
  isSubmitting,
}: RecoveryRequestCodeFieldsProps) {
  return (
    <>
      <div className="flex items-center gap-2 px-1 text-[#2D6BA3]">
        <Mail className="h-4 w-4" />
        <span className="text-[10px] font-black uppercase tracking-widest">
          Identity Recovery
        </span>
      </div>
      <AuthTextField
        label="Recovery Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="Enter your email"
        defaultValue={email}
        labelColor="slate-600"
      />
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
  )
}
