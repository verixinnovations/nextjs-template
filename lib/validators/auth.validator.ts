import { z } from 'zod';

/**
 * Validation schemas. Single source of the shape: `types/auth.d.ts` mirrors
 * this file, so keep the two in sync when the API contract changes.
 */
export const loginSchema = z.object({
  username: z.string().min(1, { message: 'Username is required' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters' }),
  remember: z.boolean().optional(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

/**
 * Mirrors `User` in `types/auth.d.ts`. Only the fields the UI depends on are
 * required; everything else is optional so a leaner real payload still parses.
 */
export const userSchema = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string(),
  image: z.string(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  gender: z.string().optional(),
  role: z.string().optional(),
  phone: z.string().optional(),
  birthDate: z.string().optional(),
});

export type User = z.infer<typeof userSchema>;

export const updateProfileSchema = z.object({
  username: z
    .string()
    .min(2, { message: 'Username must be at least 2 characters' }),
  email: z.email({ message: 'Enter a valid email address' }),
  image: z
    .union([z.url({ message: 'Enter a valid image URL' }), z.literal('')])
    .optional(),
});

export type UpdateProfileValues = z.infer<typeof updateProfileSchema>;
