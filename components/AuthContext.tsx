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
  apiRequest,
  getAuthToken,
  clearAuthToken,
} from "@/lib/api";

export type AccountRole = "USER" | "MANAGER" | "ADMIN";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
};

type BackendUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  setAuthenticatedUser: (user: AuthUser | null) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeUser(user: BackendUser): AuthUser {
  return {
    ...user,
    role: user.role.toUpperCase() as AccountRole,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    if (!getAuthToken()) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const result = await apiRequest<{ user: BackendUser }>("/auth/me");

      const authenticatedUser = normalizeUser(result.user);

      setUser(authenticatedUser);
      return authenticatedUser;
    } catch {
      clearAuthToken();
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    clearAuthToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      setAuthenticatedUser: setUser,
      logout,
      refreshUser,
    }),
    [user, loading, logout, refreshUser]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

export function roleLabel(role: AccountRole | string) {
  if (role.toUpperCase() === "ADMIN") return "Admin";
  if (role.toUpperCase() === "MANAGER") return "Household Manager";

  return "User / Member";
}

export function dashboardPath(role: AccountRole | string) {
  if (role.toUpperCase() === "ADMIN") return "/admin/dashboard";
  if (role.toUpperCase() === "MANAGER") return "/manager/dashboard";

  return "/user/dashboard";
}
