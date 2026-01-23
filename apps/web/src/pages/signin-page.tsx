import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, Check, Zap, Shield, Users } from "lucide-react";
import { GitHubIcon, GoogleIcon, DiscordIcon } from "@/components/icons";
import Branding from "../components/signin/branding"

export default function SignInPage() {
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleOAuthSignIn = (provider: string) => {
    setIsLoading(provider);
    // Simulate OAuth redirect
    setTimeout(() => {
      setIsLoading(null);
    }, 2000);
  };

  const features = [
    { icon: Zap, text: "Instant AI-powered evaluations" },
    { icon: Shield, text: "Secure and private submissions" },
    { icon: Users, text: "Trusted by 10,000+ hackers" },
  ];

  return (
    <div className="min-h-screen bg-background flex">
        {/* Left Panel - Branding */}
        <Branding />
     

      {/* Right Panel - Sign In Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <Link to="/" className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">HackScore AI</span>
            </Link>
          </div>

          <div className="text-center lg:text-left space-y-2">
            <h2 className="text-3xl font-bold text-foreground">Sign in</h2>
            <p className="text-muted-foreground">
              Choose your preferred sign in method
            </p>
          </div>

          {/* OAuth Buttons */}
          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full h-12 justify-center gap-3 bg-card hover:bg-secondary border-border text-foreground"
              onClick={() => handleOAuthSignIn("github")}
              disabled={isLoading !== null}
            >
              {isLoading === "github" ? (
                <div className="h-5 w-5 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin" />
              ) : (
                <GitHubIcon />
              )}
              Continue with GitHub
            </Button>

            <Button
              variant="outline"
              className="w-full h-12 justify-center gap-3 bg-card hover:bg-secondary border-border text-foreground"
              onClick={() => handleOAuthSignIn("google")}
              disabled={isLoading !== null}
            >
              {isLoading === "google" ? (
                <div className="h-5 w-5 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              Continue with Google
            </Button>

            <Button
              variant="outline"
              className="w-full h-12 justify-center gap-3 bg-card hover:bg-secondary border-border text-foreground"
              onClick={() => handleOAuthSignIn("discord")}
              disabled={isLoading !== null}
            >
              {isLoading === "discord" ? (
                <div className="h-5 w-5 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin" />
              ) : (
                <DiscordIcon />
              )}
              Continue with Discord
            </Button>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Secure authentication
              </span>
            </div>
          </div>

          {/* Security badges */}
          <div className="flex items-center justify-center gap-6">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Check className="h-4 w-4 text-emerald-500" />
              <span className="text-xs">256-bit SSL</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Check className="h-4 w-4 text-emerald-500" />
              <span className="text-xs">SOC 2 Compliant</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Check className="h-4 w-4 text-emerald-500" />
              <span className="text-xs">GDPR Ready</span>
            </div>
          </div>

          {/* Sign Up Link */}
          <div className="text-center">
            <p className="text-muted-foreground">
              {"Don't have an account? "}
              <Link
                to="/get-started"
                className="text-emerald-500 hover:text-emerald-400 font-medium inline-flex items-center gap-1 group"
              >
                Get Started
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </p>
          </div>

          {/* Terms */}
          <p className="text-center text-xs text-muted-foreground">
            By signing in, you agree to our{" "}
            <Link to="#" className="underline hover:text-foreground">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link to="#" className="underline hover:text-foreground">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
