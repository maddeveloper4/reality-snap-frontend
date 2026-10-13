import { createLeadSchema } from '@/validation/lead.schema';
import { createRequirementSchema } from '@/validation/requirement.schema';
import { createReviewSchema } from '@/validation/review.schema';
import { createTicketSchema, newsletterSubscribeSchema } from '@/validation/support.schema';
import { createBuilderSchema } from '@/validation/builder.schema';

describe('Domain Schemas Validation', () => {
  describe('createLeadSchema', () => {
    it('passes for valid inquiry', () => {
      const res = createLeadSchema.safeParse({
        name: 'Alice Smith',
        email: 'alice@example.com',
        phone: '9876543210',
        message: 'Interested in this property',
        property: '60d5ecb8b5c9c61234567890',
      });
      expect(res.success).toBe(true);
    });

    it('fails for invalid phone length', () => {
      const res = createLeadSchema.safeParse({
        name: 'Alice Smith',
        email: 'alice@example.com',
        phone: '12',
      });
      expect(res.success).toBe(false);
    });
  });

  describe('createRequirementSchema', () => {
    it('passes for valid requirement', () => {
      const res = createRequirementSchema.safeParse({
        purpose: 'buy',
        propertyType: 'apartment',
        city: 'Hyderabad',
        budgetMin: 5000000,
        budgetMax: 10000000,
        bedrooms: 3,
      });
      expect(res.success).toBe(true);
    });

    it('passes for sell purpose requirement', () => {
      const res = createRequirementSchema.safeParse({
        purpose: 'sell',
        propertyType: 'villa',
        city: 'Hyderabad',
        budgetMin: 15000000,
        budgetMax: 20000000,
        bedrooms: 4,
      });
      expect(res.success).toBe(true);
    });

    it('fails when city is missing', () => {
      const res = createRequirementSchema.safeParse({
        purpose: 'sell',
        propertyType: 'apartment',
        city: '',
      });
      expect(res.success).toBe(false);
    });
  });

  describe('createReviewSchema', () => {
    it('passes for rating 1-5', () => {
      expect(createReviewSchema.safeParse({ rating: 5, comment: 'Excellent experience!' }).success).toBe(true);
    });

    it('fails for rating outside 1-5', () => {
      expect(createReviewSchema.safeParse({ rating: 0 }).success).toBe(false);
      expect(createReviewSchema.safeParse({ rating: 6 }).success).toBe(false);
    });
  });

  describe('createTicketSchema & newsletter', () => {
    it('validates support ticket message length', () => {
      expect(createTicketSchema.safeParse({
        name: 'Bob',
        email: 'bob@example.com',
        subject: 'Bug report',
        message: 'The page takes too long to load on mobile devices.',
      }).success).toBe(true);

      expect(createTicketSchema.safeParse({
        name: 'Bob',
        email: 'bob@example.com',
        subject: 'Bug',
        message: 'Short',
      }).success).toBe(false);
    });

    it('validates newsletter email', () => {
      expect(newsletterSubscribeSchema.safeParse({ email: 'subscriber@gmail.com' }).success).toBe(true);
      expect(newsletterSubscribeSchema.safeParse({ email: 'notanemail' }).success).toBe(false);
    });
  });

  describe('createBuilderSchema', () => {
    it('validates builder name and city', () => {
      expect(createBuilderSchema.safeParse({
        name: 'Prestige Estates',
        city: 'Hyderabad',
        establishedYear: 1995,
      }).success).toBe(true);

      expect(createBuilderSchema.safeParse({
        name: 'P',
        city: '',
      }).success).toBe(false);
    });
  });
});
