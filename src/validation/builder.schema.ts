import { z } from 'zod';

export const createBuilderSchema = z.object({
  name: z.string().trim().min(2, 'Builder/Company name must be at least 2 characters').max(150, 'Name must not exceed 150 characters'),
  city: z.string().trim().min(1, 'City is required'),
  description: z.string().trim().max(4000, 'Description must not exceed 4000 characters').optional().or(z.literal('')),
  establishedYear: z.coerce.number().min(1800, 'Year must be after 1800').max(new Date().getFullYear() + 1, 'Year cannot be in the distant future').optional(),
  contactEmail: z.string().trim().email('Invalid contact email').optional().or(z.literal('')),
  contactPhone: z.string().trim().min(5, 'Contact phone must be at least 5 digits').optional().or(z.literal('')),
  website: z.string().trim().url('Website must be a valid URL (e.g. https://example.com)').optional().or(z.literal('')),
  logo: z.string().optional().or(z.literal('')),
  coverImage: z.string().optional().or(z.literal('')),
  services: z.array(z.string()).optional(),
  happyCustomers: z.coerce.number().min(0).optional(),
});

export const updateBuilderSchema = createBuilderSchema.partial();

export type CreateBuilderInput = z.infer<typeof createBuilderSchema>;
export type UpdateBuilderInput = z.infer<typeof updateBuilderSchema>;
