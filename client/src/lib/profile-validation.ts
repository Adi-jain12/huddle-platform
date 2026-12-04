import { z } from "zod";

export const editProfileSchema = z.object({
  name: z
    .string()
    .refine((value) => value.trim().length > 0, "Enter your name.")
    .max(80, "Name must be 80 characters or fewer."),
  bio: z.string().max(500, "Bio must be 500 characters or fewer."),
  location: z
    .string()
    .refine(
      (value) => value.trim().length <= 120,
      "Location must be 120 characters or fewer.",
    ),
});

export type EditProfileFormValues = z.infer<typeof editProfileSchema>;
