"use client";

import { useCallback } from "react";
import { useApolloClient } from "@apollo/client/react";
import {
  CHECK_EMAIL,
  LOGIN,
  REGISTER,
  type EmailCheckData,
  type EmailCheckVariables,
  type LoginData,
  type LoginVariables,
  type RegisterData,
  type RegisterVariables,
} from "@/lib/graphql/operations/auth";
import { useAuthContext } from "@/providers/auth-provider";

export function useAuth() {
  const client = useApolloClient();
  const auth = useAuthContext();
  const { setAuthenticatedUser } = auth;

  const checkEmail = useCallback(async (email: string) => {
    const { data } = await client.query<EmailCheckData, EmailCheckVariables>({
      query: CHECK_EMAIL,
      variables: { email },
      fetchPolicy: "no-cache",
    });
    if (!data) {
      throw new Error("The server returned no email check response.");
    }
    return data.checkEmail.exists;
  }, [client]);

  const login = useCallback(async (input: LoginVariables["input"]) => {
    const { data } = await client.mutate<LoginData, LoginVariables>({
      mutation: LOGIN,
      variables: { input },
      fetchPolicy: "no-cache",
    });
    if (!data) {
      throw new Error("The server returned no login response.");
    }

    setAuthenticatedUser(data.login.user, data.login.accessToken);
    return data.login.user;
  }, [client, setAuthenticatedUser]);

  const register = useCallback(async (input: RegisterVariables["input"]) => {
    const { data } = await client.mutate<RegisterData, RegisterVariables>({
      mutation: REGISTER,
      variables: { input },
      fetchPolicy: "no-cache",
    });
    if (!data) {
      throw new Error("The server returned no registration response.");
    }

    return data.register.user;
  }, [client]);

  return {
    user: auth.user,
    status: auth.status,
    isRestoring: auth.isRestoring,
    restoreError: auth.restoreError,
    clearAuthentication: auth.clearAuthentication,
    checkEmail,
    login,
    register,
  };
}
