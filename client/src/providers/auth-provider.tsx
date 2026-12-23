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
import { connectSocket, disconnectSocket } from "@/lib/socket/socket-client";

type AuthContextValue = {
  user: AuthUser | null;
  status: "loading" | "authenticated" | "unauthenticated";
  isRestoring: boolean;
  restoreError: string | null;
  setAuthenticatedUser: (user: AuthUser, accessToken: string) => void;
  updateAuthenticatedUserProfile: (
    profile: Pick<AuthUser, "name" | "profileImage">,
  ) => void;
  clearAuthentication: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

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
    setRestoreError(null);
  }, []);

  const updateAuthenticatedUserProfile = useCallback((
    profile: Pick<AuthUser, "name" | "profileImage">,
  ) => {
    setUser((currentUser) =>
      currentUser ? { ...currentUser, ...profile } : currentUser,
    );
  }, []);

  useEffect(() => {
    if (status === "authenticated") {
      connectSocket();
    } else if (status === "unauthenticated") {
      disconnectSocket();
    }

    return () => {
      if (status !== "authenticated") {
        disconnectSocket();
      }
    };
  }, [status, user?.id]);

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
      .catch(() => {
        if (!active) return;
        tokenManager.clearAccessToken();
        setUser(null);
        setStatus("unauthenticated");
        setRestoreError("We couldn't restore your session. Please sign in again.");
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
      updateAuthenticatedUserProfile,
      clearAuthentication,
    }),
    [
      clearAuthentication,
      restoreError,
      setAuthenticatedUser,
      status,
      updateAuthenticatedUserProfile,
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
