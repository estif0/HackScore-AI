import { useState } from "react";
import {Link} from "react-router-dom";
import { Sparkles } from "lucide-react";
import { RoleSelector } from "../components/signup/role-selector";
import { CategoriesShowcase } from "../components/signup/categories-showcase";
import { StatsSection } from "../components/signup/stats-section";
import { OAuthButtons } from "../components/signup/oauth-buttons";

export default function GetStartedPage() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleOAuthSignUp = (provider: string) => {
    console.log("[v0] OAuth sign up with:", provider, "role:", selectedRole);
    // TODO: Integrate with actual OAuth provider
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">HackScore AI</span>
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero */}
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground text-balance">
            Get started evaluating hackathons
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Sign up to join thousands of hackers, organizers, and mentors using AI-powered evaluation
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Left Column */}
          <div className="space-y-8">
            <RoleSelector selectedRole={selectedRole} onRoleSelect={setSelectedRole} />
            <OAuthButtons selectedRole={selectedRole} onOAuthClick={handleOAuthSignUp} />
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            <CategoriesShowcase />
            <StatsSection />
          </div>
        </div>
      </div>
    </div>
  );
}
