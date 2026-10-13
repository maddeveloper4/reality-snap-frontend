import { z } from 'zod';

export const createRequirementSchema = z.object({
  purpose: z.enum(['buy', 'rent', 'sell']).optional(),
  propertyType: z.string().trim().min(1, 'Property type is required'),
  city: z.string().trim().min(1, 'City is required'),
  budgetMin: z.coerce.number().min(0, 'Minimum budget must be positive').optional(),
  budgetMax: z.coerce.number().min(0, 'Maximum budget must be positive').optional(),
  localities: z.array(z.string()).optional(),
  bedrooms: z.coerce.number().min(0).optional(),
  bathrooms: z.coerce.number().min(0).optional(),
  description: z.string().trim().max(2000, 'Description must not exceed 2000 characters').optional().or(z.literal('')),
  guestName: z.string().trim().min(2, 'Name must be at least 2 characters').optional().or(z.literal('')),
  guestEmail: z.string().trim().email('Please enter a valid email address').optional().or(z.literal('')),
  guestPhone: z.string().trim().min(5, 'Phone number must be at least 5 digits').optional().or(z.literal('')),
});

export const updateRequirementSchema = createRequirementSchema.partial().extend({
  status: z.enum(['open', 'fulfilled', 'closed']).optional(),
});

export type CreateRequirementInput = z.infer<typeof createRequirementSchema>;
export type UpdateRequirementInput = z.infer<typeof updateRequirementSchema>;
