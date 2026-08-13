import { vendorSignupSchema } from '@/validation/vendorValidator';

describe('Vendor Signup Validation', () => {
  it('passes for valid data', () => {
    const validData = {
      name: 'Acme Corp',
      category: 'interior_design',
      email: 'test@example.com',
      password: 'secret123',
      phone: '1234567890',
      website: 'https://example.com',
      city: 'Hyderabad',
      address: '123 Main St',
    };
    const result = vendorSignupSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('fails when required fields are missing or invalid', () => {
    const invalidData = {
      name: 'A', // too short
      category: 'invalid_category', // not in enum
      email: 'not-an-email',
      password: '123', // too short
    };
    const result = vendorSignupSchema.safeParse(invalidData as any);
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = result.error.format();
      expect(errors.name?._errors?.[0]).toContain('2-150');
      expect(errors.category?._errors?.[0]).toContain('Select a valid category');
      expect(errors.email?._errors?.[0]).toContain('valid email');
      expect(errors.password?._errors?.[0]).toContain('at least 6');
    }
  });
});
