import { z } from 'zod';

export const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Please select a rating of at least 1 star').max(5, 'Rating cannot exceed 5 stars'),
  targetType: z.enum(['property', 'project', 'builder', 'vendor', 'agent']).optional(),
  targetId: z.string().optional(),
  title: z.string().trim().min(2, 'Review title must be at least 2 characters').max(150).optional().or(z.literal('')),
  comment: z.string().trim().min(5, 'Review comment must be at least 5 characters').max(2000, 'Review comment must not exceed 2000 characters').optional().or(z.literal('')),
  reviewerName: z.string().trim().min(2, 'Your name must be at least 2 characters').max(100).optional().or(z.literal('')),
  reviewerEmail: z.string().trim().email('Please enter a valid email address').optional().or(z.literal('')),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
