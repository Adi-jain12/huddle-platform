"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  refreshSession,
  subscribeToRefreshSession,
} from "@/lib/apollo/refresh-session";
import { tokenManager } from "@/lib/apollo/token-manager";
import type { AuthUser } from "@/lib/graphql/operations/auth";

type AuthContextValue = {
  user: AuthUser | null;
  status: "loading" | "authenticated" | "unauthenticated";
  isRestoring: boolean;
  restoreError: string | null;
  setAuthenticatedUser: (user: AuthUser, accessToken: string) => void;
  updateAuthenticatedUserName: (name: string) => void;
  clearAuthentication: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "We couldn't restore your session. Please try again.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthContextValue["status"]>("loading");
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const setAuthenticatedUser = useCallback((
    authenticatedUser: AuthUser,
    accessToken: string,
  ) => {
    tokenManager.setAccessToken(accessToken);
    setUser(authenticatedUser);
    setStatus("authenticated");
    setRestoreError(null);
  }, []);

  const clearAuthentication = useCallback(() => {
    tokenManager.clearAccessToken();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  const updateAuthenticatedUserName = useCallback((name: string) => {
    setUser((currentUser) =>
      currentUser ? { ...currentUser, name } : currentUser,
    );
  }, []);

  useEffect(() => {
    let active = true;

    const unsubscribeRefresh = subscribeToRefreshSession(
      (refreshedSession) => {
        if (active) {
          setAuthenticatedUser(
            refreshedSession.user,
            refreshedSession.accessToken,
          );
        }
      },
      () => {
        if (active) {
          clearAuthentication();
        }
      },
    );

    refreshSession()
      .then((refreshedSession) => {
        if (!active) return;
        if (refreshedSession) {
          setAuthenticatedUser(
            refreshedSession.user,
            refreshedSession.accessToken,
          );
        } else {
          clearAuthentication();
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        tokenManager.clearAccessToken();
        setUser(null);
        setStatus("unauthenticated");
        setRestoreError(errorMessage(error));
      });

    return () => {
      active = false;
      unsubscribeRefresh();
    };
  }, [clearAuthentication, setAuthenticatedUser]);

  const contextValue = useMemo(
    () => ({
      user,
      status,
      isRestoring: status === "loading",
      restoreError,
      setAuthenticatedUser,
      updateAuthenticatedUserName,
      clearAuthentication,
    }),
    [
      clearAuthentication,
      restoreError,
      setAuthenticatedUser,
      status,
      updateAuthenticatedUserName,
      user,
    ],
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider.");
  }
  return context;
}
