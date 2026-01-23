import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Check, Zap, Shield, Users } from "lucide-react";

const Branding = () => {
    const features = [
    { icon: Zap, text: "Instant AI-powered evaluations" },
    { icon: Shield, text: "Secure and private submissions" },
    { icon: Users, text: "Trusted by 10,000+ hackers" },
  ];

  return (
    <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/50 via-background to-background" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(52, 211, 153, 0.15) 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative z-10 flex flex-col justify-between p-12 w-full">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">
            HackScore AI
          </span>
        </Link>

        {/* Main Content */}
        <div className="space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold text-foreground leading-tight text-balance">
              Welcome back to the future of hackathon judging
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Sign in to access your evaluations, track scores, and get instant
              AI-powered feedback on your projects.
            </p>
          </div>

          <div className="space-y-4">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                  <feature.icon className="h-4 w-4 text-emerald-500" />
                </div>
                <span className="text-foreground">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial */}
        <div className="space-y-4 mt-4">
          <div className="p-6 rounded-2xl bg-card/50 border border-border backdrop-blur-sm">
            <p className="text-foreground leading-relaxed">
              &ldquo;HackScore AI transformed how we judge hackathons. What used
              to take hours now takes seconds, with more consistent and fair
              results.&rdquo;
            </p>
            <div className="mt-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Sarah Chen
                </p>
                <p className="text-xs text-muted-foreground">
                  Lead Organizer, TechCrunch Disrupt
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Branding;
