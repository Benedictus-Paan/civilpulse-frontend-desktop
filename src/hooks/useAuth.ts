"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface User {
  id: number;
  username: string;
  email: string;
  displayName?: string;
  role: "member" | "worker" | "admin" | "superadmin";
}

interface AuthState {
  isLoggedIn: boolean;
  user: User | null;
  token: string | null;
  isLoading: boolean;
}

export function useAuth() {
  const router = useRouter();
  const [auth, setAuth] = useState<AuthState>({
    isLoggedIn: false,
    user: null,
    token: null,
    isLoading: true,
  });

  const loadAuth = () => {
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        setAuth({
          isLoggedIn: true,
          user,
          token,
          isLoading: false,
        });
      } catch {
        setAuth({
          isLoggedIn: false,
          user: null,
          token: null,
          isLoading: false,
        });
      }
    } else {
      setAuth({
        isLoggedIn: false,
        user: null,
        token: null,
        isLoading: false,
      });
    }
  };

  const login = (token: string, user: User) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setAuth({
      isLoggedIn: true,
      user,
      token,
      isLoading: false,
    });
  };

  const logout = (redirectTo = "/signin") => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAuth({
      isLoggedIn: false,
      user: null,
      token: null,
      isLoading: false,
    });
    router.push(redirectTo);
  };

  const hasRole = (roles: string | string[]) => {
    if (!auth.isLoggedIn || !auth.user) return false;
    const roleList = Array.isArray(roles) ? roles : [roles];
    return roleList.includes(auth.user.role);
  };

  const isAdmin = () => hasRole(["admin", "superadmin"]);
  const isSuperAdmin = () => auth.user?.role === "superadmin";
  const isWorker = () => auth.user?.role === "worker";
  const isMember = () => auth.user?.role === "member";

  useEffect(() => {
    loadAuth();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "token" || e.key === "user") {
        loadAuth();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return {
    ...auth,
    login,
    logout,
    hasRole,
    isAdmin,
    isSuperAdmin,
    isWorker,
    isMember,
    reload: loadAuth,
  };
}