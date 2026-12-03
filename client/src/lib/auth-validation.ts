import { z } from "zod";

export const emailSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(254, "Email address is too long."),
});

export const loginFormSchema = z.object({
  password: z
    .string()
    .min(1, "Enter your password.")
    .refine(
      (password) => new TextEncoder().encode(password).length <= 72,
      "Password must not exceed 72 bytes.",
    ),
});

export const signupFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be 2–80 characters.")
    .max(80, "Name must be 2–80 characters."),
  password: z
    .string()
    .min(8, "Use 8 or more characters.")
    .refine(
      (password) => new TextEncoder().encode(password).length <= 72,
      "Password must not exceed 72 bytes.",
    ),
});

export type EmailFormValues = z.infer<typeof emailSchema>;
export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type SignupFormValues = z.infer<typeof signupFormSchema>;
