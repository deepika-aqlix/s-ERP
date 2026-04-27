import { z } from "zod";

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
    password: z.string().min(8).max(128),
  }),
});

export const refreshSchema = z.object({
  body: z
    .object({
      refreshToken: z.string().min(20).optional(),
    })
    .optional()
    .default({}),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(20),
    newPassword: z.string().min(8).max(128),
  }),
});
