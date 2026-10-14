import { ZodSchema } from 'zod';
import toast from 'react-hot-toast';

export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  errors?: Record<string, string>;
  firstError?: string;
}

/**
 * Validates a payload against a Zod schema.
 * Extracts field-level errors and optionally triggers a user-facing toast notification.
 */
export function validatePayload<T>(
  schema: ZodSchema<T>,
  payload: unknown,
  options: { showToast?: boolean } = { showToast: true }
): ValidationResult<T> {
  const result = schema.safeParse(payload);

  if (result.success) {
    return {
      success: true,
      data: result.data,
    };
  }

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = issue.path.join('.') || 'form';
    if (!errors[field]) {
      errors[field] = issue.message;
    }
  }

  const firstError = result.error.issues[0]?.message || 'Invalid input data';

  if (options.showToast !== false) {
    toast.error(firstError);
  }

  return {
    success: false,
    errors,
    firstError,
  };
}
