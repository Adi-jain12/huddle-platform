import { z } from "zod";
import { GraphQLError } from "graphql";

export const submitHostApplicationSchema = z
  .object({
    motivation: z
      .string()
      .trim()
      .min(1, "Motivation is required.")
      .max(3000, "Motivation must be 3000 characters or fewer."),
    hasOrganizedBefore: z.boolean(),
    categoryIds: z
      .array(z.string().trim().min(1))
      .min(1, "Select at least one activity category.")
      .superRefine((categoryIds, ctx) => {
        if (new Set(categoryIds).size !== categoryIds.length) {
          ctx.addIssue({
            code: "custom",
            message: "Category IDs must be unique.",
          });
        }
      }),
  })
  .strict();

export const rejectHostApplicationSchema = z
  .object({
    rejectionReason: z
      .string()
      .trim()
      .min(1, "A rejection reason is required.")
      .max(1000, "Rejection reason must be 1000 characters or fewer."),
  })
  .strict();

export function validateHostApplicationInput<T extends z.ZodType>(
  schema: T,
  input: unknown,
): z.infer<T> {
  const result = schema.safeParse(input);

  if (!result.success) {
    throw new GraphQLError("Invalid host application input.", {
      extensions: {
        code: "BAD_USER_INPUT",
        validationErrors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
    });
  }

  return result.data;
}
