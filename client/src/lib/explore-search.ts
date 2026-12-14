import { z } from "zod";

export type ExploreSort =
  | "best-match"
  | "newest"
  | "upcoming"
  | "popular";
export type ExploreGroupSize = "any" | "small" | "medium" | "large";
export const MAX_EXPLORE_OFFSET = 2_147_483_647;

export interface ExploreSearchState {
  location: string;
  categories: string[];
  date: string;
  groupSize: ExploreGroupSize;
  available: boolean;
  sort: ExploreSort;
  limit: number;
  offset: number;
}

export type ExplorePageSearchParams = Record<
  string,
  string | string[] | undefined
>;

export const defaultExploreSearchState: ExploreSearchState = {
  location: "",
  categories: [],
  date: "",
  groupSize: "any",
  available: false,
  sort: "best-match",
  limit: 20,
  offset: 0,
};

const exploreSearchStateSchema = z.object({
  location: z.string().trim().max(150),
  categories: z
    .array(z.string().trim().min(1).max(100))
    .max(20)
    .superRefine((categories, ctx) => {
      if (new Set(categories).size !== categories.length) {
        ctx.addIssue({
          code: "custom",
          message: "Category slugs must be unique.",
        });
      }
    }),
  date: z.union([z.literal(""), z.iso.date()]),
  groupSize: z.enum(["any", "small", "medium", "large"]),
  available: z.boolean(),
  sort: z.enum(["best-match", "newest", "upcoming", "popular"]),
  limit: z.number().int().min(1).max(50),
  offset: z.number().int().min(0).max(MAX_EXPLORE_OFFSET),
});

function getSingleValue(
  params: ExplorePageSearchParams,
  key: string,
): string | undefined {
  const value = params[key];
  if (Array.isArray(value)) {
    throw new Error(`Explore URL parameter "${key}" may only appear once.`);
  }
  return value;
}

function parseInteger(
  value: string | undefined,
  key: string,
  fallback: number,
): number {
  if (value === undefined) {
    return fallback;
  }
  if (!/^(0|[1-9]\d*)$/.test(value)) {
    throw new Error(`Explore URL parameter "${key}" must be a non-negative integer.`);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) {
    throw new Error(`Explore URL parameter "${key}" is outside the safe integer range.`);
  }
  return parsed;
}

function parseBoolean(value: string | undefined, key: string): boolean {
  if (value === undefined || value === "false") {
    return false;
  }
  if (value === "true") {
    return true;
  }
  throw new Error(`Explore URL parameter "${key}" must be true or false.`);
}

export function parseExploreSearchParams(
  params: ExplorePageSearchParams,
): ExploreSearchState {
  const categoryParam = params.category;
  const categories =
    categoryParam === undefined
      ? []
      : Array.isArray(categoryParam)
        ? categoryParam
        : [categoryParam];

  const result = exploreSearchStateSchema.safeParse({
    location: getSingleValue(params, "location") ?? defaultExploreSearchState.location,
    categories,
    date: getSingleValue(params, "date") ?? "",
    groupSize: getSingleValue(params, "groupSize") ?? "any",
    available: parseBoolean(getSingleValue(params, "available"), "available"),
    sort: getSingleValue(params, "sort") ?? "best-match",
    limit: parseInteger(
      getSingleValue(params, "limit"),
      "limit",
      defaultExploreSearchState.limit,
    ),
    offset: parseInteger(
      getSingleValue(params, "offset"),
      "offset",
      defaultExploreSearchState.offset,
    ),
  });

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid Explore URL parameters: ${details}`);
  }

  return result.data;
}

export function buildExploreHref(
  pathname: string,
  state: ExploreSearchState,
): string {
  const params = new URLSearchParams();
  if (state.location.trim()) {
    params.set("location", state.location.trim());
  }
  for (const category of state.categories) {
    params.append("category", category);
  }
  if (state.date) {
    params.set("date", state.date);
  }
  if (state.groupSize !== "any") {
    params.set("groupSize", state.groupSize);
  }
  if (state.available) {
    params.set("available", "true");
  }
  if (state.sort !== "best-match") {
    params.set("sort", state.sort);
  }
  if (state.limit !== defaultExploreSearchState.limit) {
    params.set("limit", String(state.limit));
  }
  if (state.offset > 0) {
    params.set("offset", String(state.offset));
  }

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function getActiveExploreFilterCount(state: ExploreSearchState) {
  return (
    Number(state.location.trim() !== "") +
    Number(state.categories.length > 0) +
    Number(state.date !== "") +
    Number(state.groupSize !== "any") +
    Number(state.available)
  );
}
