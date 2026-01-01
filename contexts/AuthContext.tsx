"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";
import { useRouter } from "next/navigation";

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (data: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (data: any) => {
    setIsLoading(true);
    try {
      const response = await api.post("/auth/login", data);
      const { access_token } = response;

      // In a real app we would decode the token or call /me to get user details
      // For now, let's assume the backend returns user object or we decode it
      // Since the backend only returns access_token based on my previous read,
      // I'll make a simplified assumption to decode it or just store email for now
      // BUT WAIT: The backend token payload has { sub, email, name }.
      // I should ideally decode it. For simplicity in this rough impl,
      // I'll just rely on the API returning it OR I'll mock extracting it from payload if I had a decoder sdk.
      // Actually, looking at the backend code: `return { access_token: ... }`.
      // I will implement a simple jwt decode helper here to get user info from token.

      const payload = JSON.parse(atob(access_token.split(".")[1]));
      const userObj = {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
      };

      setToken(access_token);
      setUser(userObj);
      localStorage.setItem("token", access_token);
      localStorage.setItem("user", JSON.stringify(userObj));
      router.push("/dashboard");
    } catch (error) {
      console.error("Login failed", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: any) => {
    setIsLoading(true);
    try {
      const response = await api.post("/auth/register", data);
      const { access_token } = response;

      const payload = JSON.parse(atob(access_token.split(".")[1]));
      const userObj = {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
      };

      setToken(access_token);
      setUser(userObj);
      localStorage.setItem("token", access_token);
      localStorage.setItem("user", JSON.stringify(userObj));
      router.push("/dashboard");
    } catch (error) {
      console.error("Registration failed", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
