import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
const password = z.string().min(8, 'Use at least 8 characters').max(200);
const name = z.string().trim().min(1, 'Add your name').max(80);
/** Lowercase letters, digits, dot and underscore; 3 to 30 long. Stored lowercase. */
export const UsernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(
    z.string().regex(/^[a-z0-9._]{3,30}$/, 'Use 3 to 30 letters, numbers, dots or underscores'),
  );

/** Email and password are all it takes. A name or username can come later, in Settings. */
export const RegisterSchema = z.object({
  email,
  password,
  name: name.optional(),
  username: UsernameSchema.optional(),
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email,
  password: z.string().min(1).max(200),
});
export type LoginInput = z.infer<typeof LoginSchema>;

/** PATCH /users/me: change any of these; leave a key out to keep it. */
export const ProfilePatchSchema = z
  .object({ name, username: UsernameSchema })
  .partial()
  .refine((p) => Object.keys(p).length > 0, 'Nothing to change');
export type ProfilePatch = z.infer<typeof ProfilePatchSchema>;

export const PasswordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: password,
});
export type PasswordChange = z.infer<typeof PasswordChangeSchema>;

/** DELETE /account: the password again, so a borrowed signed-in phone can't do it. */
export const AccountDeleteSchema = z.object({ password: z.string().min(1).max(200) });

export const UserSchema = z.object({
  id: z.string(),
  email: z.string(),
  /** Null for accounts made before usernames; they pick one in Settings. */
  username: z.string().nullable(),
  name: z.string(),
  createdAt: z.iso.datetime(),
});
export type User = z.infer<typeof UserSchema>;
