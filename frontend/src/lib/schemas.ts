import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    phoneNumber: z
      .string()
      .min(1, 'Phone number is required')
      .regex(/^\d+$/, 'Phone number can only contain digits')
      .length(10, 'Phone number must be exactly 10 digits')
      .regex(/^[1-9]/, 'Phone number cannot start with 0'),
    role: z.enum(['CLIENT', 'FREELANCER']),
    terms: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms' }) }),
  })
  .refine(v => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const postJobSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  category: z.string().min(1, 'Please select a category'),
  description: z.string().min(20, 'Description must be at least 20 characters').max(2000),
  budgetMin: z.coerce.number({ invalid_type_error: 'Enter a number' }).positive('Must be > 0'),
  budgetMax: z.coerce.number({ invalid_type_error: 'Enter a number' }).positive('Must be > 0'),
  deadline: z.string().optional().refine(
    val => !val || new Date(val) >= new Date(new Date().toDateString()),
    { message: 'Deadline cannot be in the past' }
  ),
  attachmentUrl: z.string().optional(),
  visibility: z.enum(['PUBLIC', 'INVITE_ONLY']),
  experienceLevel: z.enum(['ENTRY', 'INTERMEDIATE', 'EXPERT'], { errorMap: () => ({ message: 'Please select an experience level' }) }),
  urgencyLevel: z.enum(['LOW', 'NORMAL', 'HIGH'], { errorMap: () => ({ message: 'Please select an urgency level' }) }),
}).refine(d => d.budgetMax >= d.budgetMin, {
  message: 'Max must be ≥ min',
  path: ['budgetMax'],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const otpEmailSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export const otpCodeSchema = z.object({
  otp: z
    .string()
    .length(6, 'OTP must be exactly 6 digits')
    .regex(/^\d+$/, 'OTP must be numeric'),
});

export type PostJobFormValues = z.infer<typeof postJobSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type OtpEmailFormValues = z.infer<typeof otpEmailSchema>;
export type OtpCodeFormValues = z.infer<typeof otpCodeSchema>;
