import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),

  email: z.email().max(254),

  password: z
    .string()
    .min(8)
    .refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      "Password must not exceed 72 bytes"
    ),
});


export const loginSchema = z.object({
  email: z.email().max(254),

  password: z
    .string()
    .min(1)
    .refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      "Invalid credentials"
    ),
});

const optionalProfileText = (maximumLength: number, field: string) =>
  z.preprocess(
    (value) =>
      typeof value === "string" ? value.trim() || null : value,
    z
      .string()
      .max(maximumLength, `${field} must be ${maximumLength} characters or fewer.`)
      .nullable()
      .optional(),
  );

const isHttpUrl = (value: string) => {
  try {
    const protocol = new URL(value).protocol;
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
};

export const updateMyProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required.")
    .max(80, "Name must be 80 characters or fewer."),
  bio: optionalProfileText(500, "Bio"),
  location: optionalProfileText(120, "Location"),
  profileImage: z.preprocess(
    (value) =>
      typeof value === "string" ? value.trim() || null : value,
    z
      .string()
      .max(2048, "Profile image URL must be 2048 characters or fewer.")
      .url("Enter a valid image URL.")
      .refine(isHttpUrl, "Profile image URL must use HTTP or HTTPS.")
      .nullable()
      .optional(),
  ),
});