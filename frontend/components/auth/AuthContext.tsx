"use client"

import type React from "react"
import { useRouter } from 'next/navigation';

import { createContext, useContext, useEffect, useState } from "react"
import type { User } from "./types"
import axiosInstance from '@/lib/axios';

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (userData: {
    email: string
    password: string
    firstName: string
    lastName: string
    role: "buyer" | "supplier"
    company: string
    phone?: string
  }) => Promise<boolean>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("auth_token")
    if (token) {
      axiosInstance.get("/auth/me")
        .then((response) => {
          if (response.data) {
            setUser(response.data)
          }
        })
        .catch(() => {
          localStorage.removeItem("auth_token")
        })
        .finally(() => {
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await axiosInstance.post("/auth/login", { email, password })
      if (response.data) {
        localStorage.setItem("auth_token", response.data.token)
        setUser(response.data.user)
        router.push(response.data.user.role === "Buyer" ? "/dashboard" : "/supplier-dashboard");
        return true
      }
      return false
    } catch (error) {
      console.error("Login error:", error)
      return false
    }
  }

  const register = async (userData: {
    email: string
    password: string
    firstName: string
    lastName: string
    role: "buyer" | "supplier"
    company: string
    phone?: string
  }): Promise<boolean> => {
    try {
      const response = await axiosInstance.post("/auth/register", userData)

      if (response.data) {
        localStorage.setItem("auth_token", response.data.token)
        setUser(response.data.user)
        router.push(response.data.user.role === "Buyer" ? "/dashboard" : "/supplier-dashboard");
        return true
      }
      return false
    } catch (error) {
      console.error("Registration error:", error)
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem("auth_token")
    router.push("/login");
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, register, logout, loading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
