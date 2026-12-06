"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { apiRequest } from "@/lib/api";

export type AccountRole = "USER" | "MANAGER" | "ADMIN";
export type AuthUser = { id: string; name: string; email: string; role: AccountRole };

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  setAuthenticatedUser: (user: AuthUser | null) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const result = await apiRequest<{ user: AuthUser }>("/api/auth/me");
      setUser(result.user);
      return result.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refreshUser(); }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      await apiRequest<{ message: string }>("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      try { localStorage.removeItem("reciperadar-session"); } catch { /* Storage may be unavailable. */ }
    }
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    setAuthenticatedUser: setUser,
    logout,
    refreshUser,
  }), [user, loading, logout, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}

export function roleLabel(role: AccountRole | string) {
  if (role === "ADMIN") return "Admin";
  if (role === "MANAGER") return "Household Manager";
  return "User / Member";
}

export function dashboardPath(role: AccountRole | string) {
  if (role === "ADMIN") return "/admin/dashboard";
  if (role === "MANAGER") return "/manager/dashboard";
  return "/user/dashboard";
}
