"use client";

import { useState, type ReactNode } from "react";
import { ApolloProvider as BaseApolloProvider } from "@apollo/client/react";
import { makeApolloClient } from "@/lib/apollo/apollo-client";

export function ApolloProvider({ children }: { children: ReactNode }) {
  const [client] = useState(makeApolloClient);
  return <BaseApolloProvider client={client}>{children}</BaseApolloProvider>;
}
