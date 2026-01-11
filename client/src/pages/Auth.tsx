import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckSquare } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";

export default function AuthPage() {
  const { user, isLoading } = useAuth();

  if (!isLoading && user) {
    return <Redirect to="/" />;
  }

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex flex-col justify-between bg-primary p-12 text-primary-foreground">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 rounded-lg">
            <CheckSquare className="w-8 h-8" />
          </div>
          <span className="text-2xl font-bold font-heading">TaskFlow</span>
        </div>

        <div className="max-w-md space-y-6">
          <h1 className="text-5xl font-bold font-heading leading-tight">
            Manage your team's work in one place.
          </h1>
          <p className="text-lg text-primary-foreground/80">
            Create, assign, and track tasks with real-time updates. The modern way to get things done.
          </p>
        </div>

        <div className="text-sm opacity-60">
          © 2024 TaskFlow Inc. All rights reserved.
        </div>
      </div>

      {/* Right Panel - Login */}
      <div className="flex items-center justify-center p-8 bg-background">
        <Card className="w-full max-w-md shadow-2xl border-none">
          <CardHeader className="space-y-4 text-center">
            <div className="mx-auto bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center lg:hidden">
              <CheckSquare className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
            <CardDescription>
              Sign in to your account to continue
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              size="lg" 
              className="w-full font-semibold" 
              onClick={handleLogin}
            >
              Sign in with Replit
            </Button>
            
            <p className="text-center text-xs text-muted-foreground mt-4">
              By clicking continue, you agree to our Terms of Service and Privacy Policy.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
