import { z } from 'zod';

export const phoneSchema = z
  .string()
  .regex(/^\+[1-9]\d{7,14}$/, 'Use international format, e.g. +919876543210');

// .strict() rejects unknown keys, so `type`, `status` or `roleIds` can't be sent by the client
export const createUserSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    phone: phoneSchema,
    email: z.email().optional(),
    password: z.string().min(8).max(128).optional(),
  })
  .strict();

export type CreateUserDto = z.infer<typeof createUserSchema>;
