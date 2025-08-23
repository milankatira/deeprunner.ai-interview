"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"

import { LogOut, Building2 } from "lucide-react"
import { useAuth } from "../auth/AuthContext"

export function Navigation() {
  const { user, logout } = useAuth()

  return (
    <nav className="bg-white border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl">
            <Building2 className="h-6 w-6 text-primary" />
            RFP Manager
          </Link>


          {/* User Menu */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 ml-4 pl-4 border-l">
              <div className="text-sm">
                <p className="font-medium">
                  {user?.email}
                </p>
                <p className="text-muted-foreground capitalize">{user?.role}</p>
              </div>

              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
