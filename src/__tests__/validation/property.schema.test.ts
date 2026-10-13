import { createPropertySchema, propertyReportSchema } from '@/validation/property.schema';

describe('Property Schema Validations', () => {
  const validProperty = {
    title: 'Luxury 3 BHK Flat in Banjara Hills',
    description: 'Spacious apartment with top notch amenities and scenic views.',
    price: 15000000,
    listingType: 'sale',
    propertyType: 'apartment',
    address: {
      locality: 'Banjara Hills',
      city: 'Hyderabad',
      state: 'Telangana',
    },
    features: {
      areaSqFt: 2200,
      bedrooms: 3,
      bathrooms: 3,
    },
  };

  it('passes for a valid property listing', () => {
    const res = createPropertySchema.safeParse(validProperty);
    expect(res.success).toBe(true);
  });

  it('fails when title is less than 5 characters', () => {
    const res = createPropertySchema.safeParse({ ...validProperty, title: 'Flat' });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.issues[0].message).toContain('at least 5 characters');
    }
  });

  it('fails when price is zero or negative', () => {
    const res = createPropertySchema.safeParse({ ...validProperty, price: 0 });
    expect(res.success).toBe(false);
  });

  it('fails when locality is missing in address', () => {
    const res = createPropertySchema.safeParse({
      ...validProperty,
      address: { city: 'Hyderabad', state: 'Telangana', locality: '' },
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.issues[0].message).toContain('Locality is required');
    }
  });

  it('validates propertyReportSchema', () => {
    expect(propertyReportSchema.safeParse({ reason: 'Fake listing' }).success).toBe(true);
    expect(propertyReportSchema.safeParse({ reason: 'No' }).success).toBe(false);
  });
});
