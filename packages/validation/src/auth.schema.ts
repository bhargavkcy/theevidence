import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));

export const RegisterSchema = z.object({
  email,
  password: z.string().min(8, 'Use at least 8 characters').max(200),
  displayName: z.string().trim().min(1).max(80),
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email,
  password: z.string().min(1).max(200),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const UserSchema = z.object({
  id: z.string(),
  email: z.string(),
  displayName: z.string(),
});
export type User = z.infer<typeof UserSchema>;
