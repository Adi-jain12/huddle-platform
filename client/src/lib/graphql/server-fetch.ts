import { print, type DocumentNode } from "graphql";

interface GraphQLResponse<Data> {
  data?: Data | null;
  errors?: Array<{ message: string }>;
}

export async function fetchGraphQL<Data>(
  document: DocumentNode,
  variables?: Record<string, unknown>,
): Promise<Data> {
  const endpoint = process.env.NEXT_PUBLIC_GRAPHQL_URL;
  if (!endpoint) {
    throw new Error("NEXT_PUBLIC_GRAPHQL_URL is not configured.");
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: print(document),
      ...(variables ? { variables } : {}),
    }),
    cache: "no-store",
  });
  const payload = (await response.json()) as GraphQLResponse<Data>;

  if (!response.ok) {
    throw new Error(`GraphQL request failed with HTTP ${response.status}.`);
  }
  if (payload.errors?.length) {
    throw new Error(
      `GraphQL request failed: ${payload.errors.map((error) => error.message).join("; ")}`,
    );
  }
  if (payload.data == null) {
    throw new Error("GraphQL response did not include data.");
  }

  return payload.data;
}
