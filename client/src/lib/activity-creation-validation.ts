import { z } from "zod";

export const activityCreationSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(5, "Title must be at least 5 characters.")
      .max(100, "Title must be 100 characters or fewer."),
    description: z
      .string()
      .trim()
      .min(20, "Description must be at least 20 characters.")
      .max(5000, "Description must be 5,000 characters or fewer."),
    coverImage: z
      .string()
      .refine(
        (value) => value === "" || z.url().safeParse(value).success,
        "Enter a valid image URL.",
      ),
    categoryId: z.string().min(1, "Choose an activity category."),
    locationName: z
      .string()
      .trim()
      .min(2, "Location must be at least 2 characters.")
      .max(150, "Location must be 150 characters or fewer."),
    address: z
      .string()
      .max(500, "Address must be 500 characters or fewer."),
    startsAt: z
      .string()
      .refine(isValidLocalDateTime, "Enter a valid start date and time."),
    endsAt: z
      .string()
      .refine(
        (value) => value === "" || isValidLocalDateTime(value),
        "Enter a valid end date and time.",
      ),
    capacity: z
      .number({ error: "Enter a maximum capacity." })
      .int("Capacity must be a whole number.")
      .positive("Capacity must be at least one.")
      .max(2_147_483_647, "Capacity is too large."),
  })
  .superRefine((values, context) => {
    if (
      values.endsAt &&
      isValidLocalDateTime(values.startsAt) &&
      new Date(values.endsAt) <= new Date(values.startsAt)
    ) {
      context.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "End date must be later than start date.",
      });
    }
  });

export type ActivityCreationFormValues = z.input<
  typeof activityCreationSchema
>;

export function getActivityCreationValidationField(
  field: unknown,
): keyof ActivityCreationFormValues | null {
  switch (field) {
    case "title":
    case "description":
    case "coverImage":
    case "categoryId":
    case "locationName":
    case "address":
    case "startsAt":
    case "endsAt":
    case "capacity":
      return field;
    default:
      return null;
  }
}

function isValidLocalDateTime(value: string): boolean {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const date = new Date(year, month - 1, day, hour, minute);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    date.getHours() === hour &&
    date.getMinutes() === minute
  );
}
