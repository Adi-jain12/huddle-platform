"use client";

import type { ReactNode } from "react";
import { ApolloProvider } from "@/providers/apollo-provider";
import { AuthProvider } from "@/providers/auth-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ApolloProvider>
      <AuthProvider>{children}</AuthProvider>
    </ApolloProvider>
  );
}
