import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";
import { createAuthLink } from "@/lib/apollo/links/auth-link";
import { createErrorLink } from "@/lib/apollo/links/error-link";

export function makeApolloClient() {
  const endpoint = process.env.NEXT_PUBLIC_GRAPHQL_URL;
  if (!endpoint) {
    throw new Error("NEXT_PUBLIC_GRAPHQL_URL is not configured.");
  }

  return new ApolloClient({
    link: ApolloLink.from([
      createErrorLink(),
      createAuthLink(),
      new HttpLink({
        uri: endpoint,
        credentials: "include",
      }),
    ]),
    cache: new InMemoryCache(),
  });
}
