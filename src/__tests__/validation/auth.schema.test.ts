import { registerSchema, loginSchema, forgotPasswordSchema, changePasswordSchema } from '@/validation/auth.schema';

describe('Auth Schema Validations', () => {
  describe('loginSchema', () => {
    it('passes for valid email and password', () => {
      const res = loginSchema.safeParse({ email: 'user@example.com', password: 'password123' });
      expect(res.success).toBe(true);
    });

    it('fails when email is empty', () => {
      const res = loginSchema.safeParse({ email: '', password: 'password123' });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.issues[0].message).toContain('required');
      }
    });

    it('fails when password is empty', () => {
      const res = loginSchema.safeParse({ email: 'user@example.com', password: '' });
      expect(res.success).toBe(false);
    });
  });

  describe('registerSchema', () => {
    it('passes for valid registration data', () => {
      const res = registerSchema.safeParse({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'securepassword',
        role: 'buyer',
      });
      expect(res.success).toBe(true);
    });

    it('fails for invalid email', () => {
      const res = registerSchema.safeParse({
        name: 'Jane Doe',
        email: 'invalid-email',
        password: 'securepassword',
        role: 'buyer',
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.issues[0].message).toContain('valid email');
      }
    });

    it('fails when password is under 6 characters', () => {
      const res = registerSchema.safeParse({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: '123',
        role: 'buyer',
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.issues[0].message).toContain('at least 6 characters');
      }
    });

    it('fails for disallowed role', () => {
      const res = registerSchema.safeParse({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'securepassword',
        role: 'superadmin' as any,
      });
      expect(res.success).toBe(false);
    });
  });

  describe('forgotPasswordSchema', () => {
    it('validates email format', () => {
      expect(forgotPasswordSchema.safeParse({ email: 'valid@test.com' }).success).toBe(true);
      expect(forgotPasswordSchema.safeParse({ email: 'invalid' }).success).toBe(false);
    });
  });

  describe('changePasswordSchema', () => {
    it('enforces min 6 chars for new password', () => {
      expect(changePasswordSchema.safeParse({ currentPassword: 'old', newPassword: 'newpassword123' }).success).toBe(true);
      expect(changePasswordSchema.safeParse({ currentPassword: 'old', newPassword: '123' }).success).toBe(false);
    });
  });
});
