"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Building2, FileText, Users, CheckCircle, ArrowRight } from "lucide-react"
import { useAuth } from "@/components/auth/AuthContext"

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (user) {
    return null // Will redirect to dashboard
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 font-bold text-xl">
              <Building2 className="h-6 w-6 text-primary" />
              RFP Manager
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" asChild>
                <Link href="/login">Sign In</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Get Started</Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">Streamline Your RFP Process</h1>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Professional contract management platform that connects buyers and suppliers through an efficient,
            transparent RFP workflow.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/register">
                Start Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <Card className="text-center">
            <CardHeader>
              <FileText className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Create & Manage RFPs</CardTitle>
              <CardDescription>
                Easily create detailed RFPs with requirements, budgets, and deadlines. Track status and manage the
                entire lifecycle.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Users className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Supplier Network</CardTitle>
              <CardDescription>
                Connect with qualified suppliers and receive competitive proposals. Build lasting business
                relationships.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <CheckCircle className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Streamlined Process</CardTitle>
              <CardDescription>
                Automated notifications, document management, and proposal reviews. Make decisions faster with organized
                workflows.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Role-based CTA */}
        <div className="grid md:grid-cols-2 gap-8 mt-20">
          <Card className="p-8">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">For Buyers</CardTitle>
              <CardDescription className="text-lg">
                Post RFPs, receive proposals, and find the perfect suppliers for your projects.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button size="lg" asChild className="w-full">
                <Link href="/register?role=buyer">Join as Buyer</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="p-8">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">For Suppliers</CardTitle>
              <CardDescription className="text-lg">
                Browse opportunities, submit proposals, and grow your business with new clients.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button size="lg" variant="outline" asChild className="w-full bg-transparent">
                <Link href="/register?role=supplier">Join as Supplier</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
