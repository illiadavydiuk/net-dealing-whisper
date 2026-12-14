import type { HTMLInputTypeAttribute, InputHTMLAttributes } from 'react'
import { Input } from '../../../shared/components/input'

interface AuthTextFieldProps {
  label: string
  name: string
  type?: HTMLInputTypeAttribute
  placeholder?: string
  autoComplete?: string
  defaultValue?: string
  inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode']
  labelColor?: 'slate-500' | 'slate-600'
  compact?: boolean
}

const standardInputClassName =
  'h-auto rounded-2xl border-gray-100 bg-gray-100 px-4 py-3.5 text-base font-medium text-slate-900 shadow-sm shadow-blue-900/5 transition-all duration-300 placeholder:text-gray-300 focus:border-[#348F96]/50 focus:bg-white focus:ring-4 focus:ring-[#348F96]/5 md:text-base'

export function AuthTextField({
  label,
  name,
  type = 'text',
  placeholder,
  autoComplete,
  defaultValue,
  inputMode,
  labelColor = 'slate-500',
  compact = false,
}: AuthTextFieldProps) {
  const labelColorClass =
    labelColor === 'slate-600' ? 'text-slate-600' : 'text-slate-500'

  return (
    <label className={compact ? 'block' : 'flex w-full flex-col gap-2'}>
      <span
        className={
          compact
            ? 'sr-only'
            : `ml-1.5 text-[10px] font-black uppercase tracking-[0.2em] ${labelColorClass}`
        }
      >
        {label}
      </span>
      <Input
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        inputMode={inputMode}
        className={
          compact
            ? 'border-gray-200 bg-gray-50 text-[#111]'
            : standardInputClassName
        }
      />
    </label>
  )
}
