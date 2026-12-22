import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { logoutFromServer } from "../services/api";

import { AuthContext } from "./AuthContext";

import { login as loginRequest } from "../services/auth.service";

import type { User, LoginInput } from "../types/auth.types";

interface AuthProviderProps {
  children: ReactNode;
}

const AuthProvider = ({ children }: AuthProviderProps) => {
  // Restore token from sessionStorage
  const [token, setToken] = useState<string | null>(() =>
    sessionStorage.getItem("token"),
  );

  // Restore user from sessionStorage
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = sessionStorage.getItem("user");

    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser) as User;
    } catch {
      return null;
    }
  });

  // SYNCHRONIZE REFRESHED ACCESS TOKEN
  useEffect(() => {
    const handleTokenRefreshed = () => {
      const newToken = sessionStorage.getItem("token");

      setToken(newToken);
    };

    window.addEventListener("auth:token-refreshed", handleTokenRefreshed);

    return () => {
      window.removeEventListener("auth:token-refreshed", handleTokenRefreshed);
    };
  }, []);

  // Login function
  const login = async (credentials: LoginInput): Promise<void> => {
    const data = await loginRequest(credentials);

    sessionStorage.setItem("token", data.token);

    sessionStorage.setItem("user", JSON.stringify(data.user));

    setToken(data.token);
    setUser(data.user);
  };

  // Logout function
const logout = async (): Promise<void> => {
  await logoutFromServer();

  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");

  setToken(null);
  setUser(null);
};

  // Derived authentication state
  const isAuthenticated = Boolean(token) && Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};;

export default AuthProvider;
