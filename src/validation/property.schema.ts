import { z } from 'zod';

export const PROPERTY_TYPES = [
  'apartment',
  'villa',
  'plot',
  'commercial',
  'office',
  'land',
  'house',
  'independent_house',
  'penthouse',
  'studio',
  'shop',
  'warehouse',
  'residential_plot',
  'commercial_plot',
  'agricultural_land',
  'residential',
  'factory',
  'industrial_plot',
  'cold_storage',
  'hotel_resort',
  'serviced_apartment',
  'builder_floor',
  'farmhouse',
  'farm_land',
  'coworking',
] as const;

export const LISTING_TYPES = ['sale', 'rent', 'lease', 'buy', 'sell'] as const;

export const propertyAddressSchema = z.object({
  locality: z.string().trim().min(1, 'Locality is required'),
  city: z.string().trim().min(1, 'City is required'),
  state: z.preprocess((val: any) => (!val || typeof val !== 'string' || !val.trim() ? 'Telangana' : val.trim()), z.string()).default('Telangana'),
  line1: z.string().trim().optional(),
  landmark: z.string().trim().optional(),
  pincode: z.string().trim().optional(),
  country: z.string().trim().default('India'),
});

export const propertyFeaturesSchema = z.object({
  bedrooms: z.coerce.number().min(0).optional(),
  bathrooms: z.coerce.number().min(0).optional(),
  balconies: z.coerce.number().min(0).optional(),
  areaSqFt: z.coerce.number().positive('Property area (sqft) must be greater than 0').optional(),
  carpetArea: z.coerce.number().positive().optional(),
  furnishing: z.string().optional(),
  parking: z.coerce.number().min(0).optional(),
  facing: z.string().optional(),
  floor: z.coerce.number().optional(),
  totalFloors: z.coerce.number().optional(),
  possessionStatus: z.string().optional(),
  age: z.string().optional(),
});

export const createPropertySchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(160, 'Title must not exceed 160 characters'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(6000, 'Description must not exceed 6000 characters'),
  price: z.coerce.number().positive('Price must be greater than 0'),
  listingType: z.enum(LISTING_TYPES, { message: 'Listing type must be sale, rent, or lease' }),
  propertyType: z.enum(PROPERTY_TYPES, { message: 'Please select a valid property type' }),
  propertySubType: z.string().optional(),
  address: propertyAddressSchema,
  features: propertyFeaturesSchema.optional(),
  amenities: z.array(z.string()).optional(),
  images: z.array(z.any()).optional(),
});

export const updatePropertySchema = createPropertySchema.partial();

export const propertyReportSchema = z.object({
  reason: z.string().trim().min(3, 'Please select or provide a reason for reporting'),
  comments: z.string().trim().max(1000).optional(),
});

export type PropertyAddressInput = z.infer<typeof propertyAddressSchema>;
export type PropertyFeaturesInput = z.infer<typeof propertyFeaturesSchema>;
export type CreatePropertyInput = z.infer<typeof createPropertySchema>;
export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;
export type PropertyReportInput = z.infer<typeof propertyReportSchema>;
