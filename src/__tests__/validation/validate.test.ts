import { z } from 'zod';
import { validatePayload } from '@/validation/validate';

// Mock react-hot-toast
jest.mock('react-hot-toast', () => ({
  error: jest.fn(),
  success: jest.fn(),
}));

describe('validatePayload utility', () => {
  const testSchema = z.object({
    username: z.string().min(3, 'Username must be at least 3 characters'),
    age: z.number().min(18, 'Must be at least 18'),
  });

  it('returns success: true and parsed data for valid input', () => {
    const res = validatePayload(testSchema, { username: 'john', age: 25 }, { showToast: false });
    expect(res.success).toBe(true);
    expect(res.data).toEqual({ username: 'john', age: 25 });
  });

  it('returns success: false with field-level errors for invalid input', () => {
    const res = validatePayload(testSchema, { username: 'jo', age: 15 }, { showToast: false });
    expect(res.success).toBe(false);
    expect(res.errors?.username).toContain('at least 3 characters');
    expect(res.firstError).toBe('Username must be at least 3 characters');
  });
});
