import { z } from 'zod';

// Zod enum for allowed vendor categories
const VendorCategoryEnum = z.enum([
  'interior_design',
  'legal_advisory',
  'architecture',
  'home_loans',
  'cleaning',
  'packers_movers',
  'general_maintenance',
] as const);

export const vendorSignupSchema = z.object({
  name: z.string().min(2).max(150, { message: 'Name must be 2-150 characters' }),
  category: VendorCategoryEnum,
  email: z.string().email({ message: 'Enter a valid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
  phone: z.string().min(5, { message: 'Phone number is required' }).optional(),
  website: z.string().url({ message: 'Website must be a valid URL' }).optional(),
  city: z.string().min(1, { message: 'City is required' }).optional(),
  address: z.string().optional(),
});
