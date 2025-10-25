import { z } from 'zod';

// Subscription validation schemas
export const subscriptionSchema = z.object({
  name: z.string()
    .trim()
    .min(1, 'Subscription name is required')
    .max(100, 'Subscription name must be less than 100 characters'),
  vendor: z.string()
    .trim()
    .min(1, 'Vendor is required')
    .max(50, 'Vendor name must be less than 50 characters'),
  cost: z.number()
    .positive('Cost must be a positive number')
    .max(99999, 'Cost must be less than $99,999'),
  category: z.string()
    .min(1, 'Category is required'),
  renewal_date: z.date(),
  description: z.string()
    .max(500, 'Description must be less than 500 characters')
    .optional(),
});

// Team validation schemas
export const teamSchema = z.object({
  name: z.string()
    .trim()
    .min(1, 'Team name is required')
    .max(50, 'Team name must be less than 50 characters'),
});

export const teamInviteSchema = z.object({
  email: z.string()
    .email('Please enter a valid email address')
    .max(255, 'Email must be less than 255 characters'),
});

// Profile validation schemas
export const profileUpdateSchema = z.object({
  full_name: z.string()
    .trim()
    .max(100, 'Name must be less than 100 characters')
    .optional(),
  avatar_url: z.string()
    .url('Please enter a valid URL')
    .optional()
    .or(z.literal('')),
});

// Notification settings validation
export const notificationSettingsSchema = z.object({
  email_24_hours_enabled: z.boolean(),
  email_7_days_enabled: z.boolean(),
  in_app_24_hours_enabled: z.boolean(),
  in_app_7_days_enabled: z.boolean(),
  email_address_override: z.string()
    .email('Please enter a valid email address')
    .optional()
    .or(z.literal('')),
});

// Cancellation attempt validation
export const cancellationAttemptSchema = z.object({
  method: z.enum(['email', 'phone', 'chat', 'website']),
  notes: z.string()
    .max(1000, 'Notes must be less than 1000 characters')
    .optional(),
});

// Authentication validation schemas
export const authSignUpSchema = z.object({
  email: z.string()
    .trim()
    .email('Please enter a valid email address')
    .max(255, 'Email must be less than 255 characters'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters long')
    .max(128, 'Password must be less than 128 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number'),
});

export const authSignInSchema = z.object({
  email: z.string()
    .trim()
    .email('Please enter a valid email address')
    .max(255, 'Email must be less than 255 characters'),
  password: z.string()
    .min(1, 'Password is required')
    .max(128, 'Password must be less than 128 characters'),
});

// Input sanitization utility
export const sanitizeString = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .slice(0, 1000); // Limit length
};

// Rate limiting schema for edge functions
export const rateLimitSchema = z.object({
  windowMs: z.number().default(15 * 60 * 1000), // 15 minutes
  maxRequests: z.number().default(100),
  userMaxRequests: z.number().default(1000), // Higher limit for authenticated users
});

export type SubscriptionFormData = z.infer<typeof subscriptionSchema>;
export type TeamFormData = z.infer<typeof teamSchema>;
export type TeamInviteFormData = z.infer<typeof teamInviteSchema>;
export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>;
export type NotificationSettingsFormData = z.infer<typeof notificationSettingsSchema>;
export type CancellationAttemptFormData = z.infer<typeof cancellationAttemptSchema>;
export type AuthSignUpFormData = z.infer<typeof authSignUpSchema>;
export type AuthSignInFormData = z.infer<typeof authSignInSchema>;