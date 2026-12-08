import { z } from "zod";

export const hostApplicationSchema = z
  .object({
    categoryIds: z
      .array(z.string())
      .min(1, "Choose at least one activity category.")
      .refine(
        (categoryIds) => new Set(categoryIds).size === categoryIds.length,
        "Each activity category can only be selected once.",
      ),
    motivation: z
      .string()
      .trim()
      .min(1, "Tell us why you want to become a host.")
      .max(2200, "Keep your answer to 2,200 characters or fewer."),
    hasOrganizedBefore: z.enum(["", "yes", "no"]).refine(
      (answer) => answer === "yes" || answer === "no",
      "Choose yes or no.",
    ),
  });

export type HostApplicationFormValues = z.input<typeof hostApplicationSchema>;
export type HostApplicationSubmissionValues = z.output<
  typeof hostApplicationSchema
>;
