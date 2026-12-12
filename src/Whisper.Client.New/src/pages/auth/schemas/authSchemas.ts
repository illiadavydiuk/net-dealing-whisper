import { z } from 'zod'

const emailSchema = z
  .string()
  .trim()
  .email('Please enter a valid email address.')

const passwordSchema = z.string().min(1, 'Password is required.')

export const loginFormSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
})

export const signUpFormSchema = z.object({
  username: z.string().trim().min(1, 'Username is required.'),
  email: emailSchema,
  password: z.string().min(6, 'Password must be at least 6 characters.'),
})

export const requestPasswordResetSchema = z.object({
  email: emailSchema,
})

export const resetPasswordFormSchema = z.object({
  email: emailSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter a valid 6-digit verification code.'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters.'),
})

export const changePasswordFormSchema = z
  .object({
    currentPassword: passwordSchema,
    newPassword: z.string().min(6, 'Password must be at least 6 characters.'),
    confirmPassword: passwordSchema,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
