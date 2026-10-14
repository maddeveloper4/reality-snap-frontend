import { z } from 'zod';

export const createTicketSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().optional().or(z.literal('')),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(200, 'Subject must not exceed 200 characters'),
  category: z.enum(['general', 'technical', 'billing', 'property', 'auction', 'other']).default('general'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(4000, 'Message must not exceed 4000 characters'),
});

export const newsletterSubscribeSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type NewsletterSubscribeInput = z.infer<typeof newsletterSubscribeSchema>;
