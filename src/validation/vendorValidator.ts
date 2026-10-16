import { z } from 'zod';

export const VENDOR_CATEGORIES = [
  'interior_design',
  'interiors',
  'legal_advisory',
  'legal_analysis',
  'architecture',
  'home_loans',
  'cleaning',
  'packers_movers',
  'home_essentials',
  'electrical',
  'plumbing',
  'furniture',
  'renovation',
  'home_vastu',
  'property_management',
  'landscaping',
  'decor',
  'flooring_tiles',
  'general_maintenance',
] as const;

export const VendorCategoryEnum = z.enum(VENDOR_CATEGORIES);


/**
 * Validates vendor account registration (credentials).
 */
export const vendorAuthRegisterSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(150, 'Name must not exceed 150 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().trim().optional().or(z.literal('')),
});

/**
 * Validates comprehensive vendor business onboarding/signup.
 */
export const vendorSignupSchema = z.object({
  name: z.string().min(2).max(150, { message: 'Name must be 2-150 characters' }),
  category: VendorCategoryEnum,
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().trim().min(5, 'Phone number is required').optional().or(z.literal('')),
  website: z.string().trim().url('Website must be a valid URL').optional().or(z.literal('')),
  city: z.string().trim().min(1, 'City is required').optional().or(z.literal('')),
  address: z.string().trim().optional().or(z.literal('')),
});

/**
 * Validates vendor profile updates.
 */
export const updateVendorProfileSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  category: VendorCategoryEnum.optional(),
  phone: z.string().trim().min(5).optional(),
  email: z.string().trim().email().optional(),
  website: z.string().trim().url().optional().or(z.literal('')),
  city: z.string().trim().min(1).optional(),
  address: z.string().trim().optional(),
  description: z.string().max(3000).optional(),
  yearsInOperation: z.coerce.number().min(0).optional(),
  completedProjects: z.coerce.number().min(0).optional(),
});

export type VendorAuthRegisterInput = z.infer<typeof vendorAuthRegisterSchema>;
export type VendorSignupInput = z.infer<typeof vendorSignupSchema>;
export type UpdateVendorProfileInput = z.infer<typeof updateVendorProfileSchema>;
