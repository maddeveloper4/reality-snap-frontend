import { z } from 'zod';

export const PUBLIC_REGISTER_ROLES = ['buyer', 'agent', 'owner', 'builder', 'vendor'] as const;

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120, 'Name must not exceed 120 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().trim().optional().or(z.literal('')),
  role: z.enum(PUBLIC_REGISTER_ROLES, {
    message: 'Role must be one of: buyer, agent, owner, builder, vendor',
  }).default('buyer'),
});

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email or username is required'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  email: z.string().trim().email('Please enter a valid email address').optional(),
  otp: z.string().trim().min(4, 'OTP must be at least 4 characters').optional(),
  token: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export const requestOtpSchema = z.object({
  identifier: z.string().trim().min(1, 'Email or Phone is required'),
  type: z.enum(['email', 'phone', 'password_reset']).default('email'),
});

export const verifyOtpSchema = z.object({
  identifier: z.string().trim().min(1, 'Email or Phone is required'),
  otp: z.string().trim().min(4, 'OTP must be at least 4 digits'),
  type: z.enum(['email', 'phone', 'password_reset']).default('email'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type RequestOtpInput = z.infer<typeof requestOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
