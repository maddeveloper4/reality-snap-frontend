import { z } from 'zod';

export const createLeadSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120, 'Name must not exceed 120 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().min(5, 'Phone number must be at least 5 digits').max(20, 'Phone number must not exceed 20 digits'),
  message: z.string().trim().max(2000, 'Message must not exceed 2000 characters').optional().or(z.literal('')),
  property: z.string().optional(),
  project: z.string().optional(),
  agent: z.string().optional(),
  builder: z.string().optional(),
  vendor: z.string().optional(),
  city: z.string().optional(),
  locality: z.string().optional(),
  isMarketplaceEligible: z.boolean().optional(),
});

export const updateLeadStatusSchema = z.object({
  status: z.enum(['new', 'contacted', 'qualified', 'closed', 'rejected']),
  notes: z.string().max(3000).optional(),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadStatusInput = z.infer<typeof updateLeadStatusSchema>;
