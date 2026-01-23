import { useState } from "react";
import {Link} from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Lightbulb,
  Code,
  Target,
  Presentation,
  Rocket,
} from "lucide-react";

const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

const DiscordIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z" />
  </svg>
);

export default function SignUpPage() {
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleOAuthSignUp = (provider: string) => {
    setIsLoading(provider);
    // Simulate OAuth redirect
    setTimeout(() => {
      setIsLoading(null);
    }, 2000);
  };

  const categories = [
    {
      icon: Lightbulb,
      name: "Innovation",
      description: "Originality and creativity of your solution",
      color: "from-amber-500 to-orange-500",
    },
    {
      icon: Code,
      name: "Technical",
      description: "Code quality and technical implementation",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: Target,
      name: "Impact",
      description: "Real-world applicability and value",
      color: "from-emerald-500 to-teal-500",
    },
    {
      icon: Presentation,
      name: "Clarity",
      description: "Documentation and presentation quality",
      color: "from-pink-500 to-rose-500",
    },
    {
      icon: Rocket,
      name: "Feasibility",
      description: "Scalability and implementation readiness",
      color: "from-indigo-500 to-purple-500",
    },
  ];

  const roles = [
    { id: "hacker", label: "Hackathon Participant", description: "Submit and evaluate your projects" },
    { id: "organizer", label: "Event Organizer", description: "Manage and judge hackathons" },
    { id: "mentor", label: "Mentor / Judge", description: "Provide feedback and guidance" },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel - Sign Up Form */}
      <div className="flex-1 flex items-center justify-center p-8 order-2 lg:order-1">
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
            <h2 className="text-3xl font-bold text-foreground">Get Started</h2>
            <p className="text-muted-foreground">
              Create your free account in seconds
            </p>
          </div>

          {/* Role Selection */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-foreground">I am a...</p>
            <div className="grid gap-2">
              {roles.map((role) => (
                <button
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    selectedRole === role.id
                      ? "border-emerald-500 bg-emerald-500/10"
                      : "border-border bg-card hover:border-muted-foreground/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">{role.label}</p>
                      <p className="text-xs text-muted-foreground">{role.description}</p>
                    </div>
                    {selectedRole === role.id && (
                      <div className="h-6 w-6 rounded-full bg-emerald-500 flex items-center justify-center">
                        <Check className="h-4 w-4 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* OAuth Buttons */}
          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full h-12 justify-center gap-3 bg-card hover:bg-secondary border-border text-foreground"
              onClick={() => handleOAuthSignUp("github")}
              disabled={isLoading !== null || !selectedRole}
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
              onClick={() => handleOAuthSignUp("google")}
              disabled={isLoading !== null || !selectedRole}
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
              onClick={() => handleOAuthSignUp("discord")}
              disabled={isLoading !== null || !selectedRole}
            >
              {isLoading === "discord" ? (
                <div className="h-5 w-5 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin" />
              ) : (
                <DiscordIcon />
              )}
              Continue with Discord
            </Button>
          </div>

          {!selectedRole && (
            <p className="text-center text-sm text-muted-foreground">
              Please select your role above to continue
            </p>
          )}

          {/* Sign In Link */}
          <div className="text-center">
            <p className="text-muted-foreground">
              Already have an account?{" "}
              <Link
                to="/signin"
                className="text-emerald-500 hover:text-emerald-400 font-medium inline-flex items-center gap-1 group"
              >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                Sign in
              </Link>
            </p>
          </div>

          {/* Terms */}
          <p className="text-center text-xs text-muted-foreground">
            By creating an account, you agree to our{" "}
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

      {/* Right Panel - Features */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden order-1 lg:order-2">
        <div className="absolute inset-0 bg-gradient-to-bl from-emerald-950/50 via-background to-background" />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(52, 211, 153, 0.15) 1px, transparent 0)`,
            backgroundSize: "32px 32px",
          }}
        />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <div className="flex justify-end">
            <Link to="/" className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">HackScore AI</span>
            </Link>
          </div>

          {/* Main Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl font-bold text-foreground leading-tight text-balance">
                Get instant, AI-powered feedback on your hackathon projects
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Our multi-agent system evaluates your submission across five key categories, delivering detailed scores and actionable insights in under 30 seconds.
              </p>
            </div>

            {/* Category Preview Cards */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                Evaluation Categories
              </p>
              <div className="grid gap-3">
                {categories.map((category, index) => (
                  <div
                    key={category.name}
                    className="flex items-center gap-4 p-4 rounded-xl bg-card/50 border border-border backdrop-blur-sm hover:bg-card/80 transition-colors"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div
                      className={`h-10 w-10 rounded-lg bg-gradient-to-br ${category.color} flex items-center justify-center shrink-0`}
                    >
                      <category.icon className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">{category.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {category.description}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-lg font-bold text-foreground">
                        {(8 + Math.random() * 2).toFixed(1)}
                      </p>
                      <p className="text-xs text-muted-foreground">/10</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-8">
            <div>
              <p className="text-3xl font-bold text-foreground">50K+</p>
              <p className="text-sm text-muted-foreground">Projects evaluated</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-foreground">99%</p>
              <p className="text-sm text-muted-foreground">Consistency rate</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-foreground">{"<30s"}</p>
              <p className="text-sm text-muted-foreground">Avg. evaluation time</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
