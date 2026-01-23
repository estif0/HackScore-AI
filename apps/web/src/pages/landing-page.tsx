import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Zap,
  Brain,
  Target,
  FileText,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Shield,
  Clock,
  Users,
  ChevronRight,
} from "lucide-react";

const categories = [
  {
    name: "Innovation",
    score: 9.2,
    icon: Sparkles,
    color: "text-emerald-400",
    description: "Novel approach to problem-solving",
  },
  {
    name: "Technical Complexity",
    score: 8.7,
    icon: Brain,
    color: "text-cyan-400",
    description: "Sophisticated implementation",
  },
  {
    name: "Practical Impact",
    score: 8.9,
    icon: Target,
    color: "text-amber-400",
    description: "Real-world applicability",
  },
  {
    name: "Clarity & Presentation",
    score: 9.1,
    icon: FileText,
    color: "text-rose-400",
    description: "Clear documentation & demo",
  },
  {
    name: "Feasibility",
    score: 8.5,
    icon: CheckCircle2,
    color: "text-indigo-400",
    description: "Realistic scope & execution",
  },
];

const features = [
  {
    icon: Zap,
    title: "Real-Time Streaming",
    description:
      "Watch as AI agents evaluate your submission live with streaming SSE updates.",
  },
  {
    icon: Brain,
    title: "Multi-Agent System",
    description:
      "5 specialized AI agents work in parallel to analyze different aspects of your project.",
  },
  {
    icon: Shield,
    title: "Consistent Rubric",
    description:
      "RAG-powered rubric ensures fair, consistent scoring across all submissions.",
  },
  {
    icon: Clock,
    title: "Instant Results",
    description:
      "Get comprehensive feedback in seconds, not hours of manual review.",
  },
];

const stats = [
  { value: "5", label: "Evaluation Categories" },
  { value: "< 30s", label: "Average Evaluation Time" },
  { value: "99%", label: "Scoring Consistency" },
  { value: "24/7", label: "Always Available" },
];

function AnimatedScore({ targetScore }: { targetScore: number }) {
  const [score, setScore] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const duration = 1500;
    const steps = 60;
    const increment = targetScore / steps;
    let current = 0;

    const interval = setInterval(() => {
      current += increment;
      if (current >= targetScore) {
        setScore(targetScore);
        clearInterval(interval);
      } else {
        setScore(current);
      }
    }, duration / steps);

    return () => clearInterval(interval);
  }, [isVisible, targetScore]);

  return <span>{score.toFixed(1)}</span>;
}

function ScoreCard({
  category,
  delay,
}: {
  category: (typeof categories)[0];
  delay: number;
}) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      className={`group relative overflow-hidden rounded-xl border border-border bg-card p-4 transition-all duration-500 hover:border-accent/50 hover:bg-secondary/50 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`rounded-lg bg-secondary p-2 ${category.color}`}>
            <category.icon className="h-5 w-5" />
          </div>
          <div>
            <p className="font-medium text-foreground">{category.name}</p>
            <p className="text-sm text-muted-foreground">
              {category.description}
            </p>
          </div>
        </div>
        <div className={`text-2xl font-bold tabular-nums ${category.color}`}>
          <AnimatedScore targetScore={category.score} />
        </div>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full rounded-full bg-current transition-all duration-1000 ${category.color} ${
            isVisible ? "w-full" : "w-0"
          }`}
          style={{ maxWidth: `${(category.score / 10) * 100}%` }}
        />
      </div>
    </div>
  );
}

function StreamingText() {
  const [text, setText] = useState("");
  const fullText = "Analyzing submission for innovation patterns...";

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index <= fullText.length) {
        setText(fullText.slice(0, index));
        index++;
      } else {
        index = 0;
      }
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <span className="text-muted-foreground">
      {text}
      <span className="animate-pulse">|</span>
    </span>
  );
}

export default function LandingPage() {
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
              <Zap className="h-5 w-5 text-accent-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              HackScore<span className="text-accent">-AI</span>
            </span>
          </div>
          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              How it Works
            </a>
            <a
              href="#demo"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Demo
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link to="/signin">Sign In</Link>
            </Button>
            <Button size="sm" className="gap-2">
              <Link to="/get-started">Get Started</Link>{" "}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-32 pb-20 lg:pt-40 lg:pb-32">
        {/* Background Grid */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#1a1a1a_1px,transparent_1px),linear-gradient(to_bottom,#1a1a1a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-8">
            {/* Left Content */}
            <div className="flex flex-col justify-center">
              <Badge
                variant="secondary"
                className="mb-6 w-fit gap-2 py-1.5 px-3"
              >
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                AI-Powered Evaluation
              </Badge>

              <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Score Hackathon Projects with{" "}
                <span className="text-accent">AI Precision</span>
              </h1>

              <p className="mt-6 text-lg leading-relaxed text-muted-foreground text-pretty">
                HackScore-AI uses multi-agent LLM technology to evaluate
                hackathon submissions across 5 key categories. Get instant,
                consistent, and insightful scoring in real-time.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                <Button size="lg" className="gap-2 text-base">
                  Start Evaluating <ArrowRight className="h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="gap-2 text-base bg-transparent"
                >
                  Watch Demo <ChevronRight className="h-5 w-5" />
                </Button>
              </div>

              {/* Stats */}
              <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-4">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center sm:text-left">
                    <p className="text-2xl font-bold text-foreground">
                      {stat.value}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right - Demo Card */}
            <div className="relative lg:pl-8">
              <Card className="relative overflow-hidden border-border/50 bg-card/50 p-6 backdrop-blur">
                {/* Terminal Header */}
                <div className="mb-4 flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-rose-500" />
                  <div className="h-3 w-3 rounded-full bg-amber-500" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500" />
                  <span className="ml-3 text-sm text-muted-foreground font-mono">
                    evaluation-stream.tsx
                  </span>
                </div>

                {/* Streaming Status */}
                <div className="mb-6 flex items-center gap-3 rounded-lg bg-secondary/50 p-3">
                  <div className="relative flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-accent" />
                  </div>
                  <span className="font-mono text-sm">
                    <StreamingText />
                  </span>
                </div>

                {/* Score Cards */}
                <div className="space-y-3">
                  {categories.map((category, index) => (
                    <ScoreCard
                      key={category.name}
                      category={category}
                      delay={index * 200 + 800}
                    />
                  ))}
                </div>

                {/* Final Verdict */}
                <div className="mt-6 rounded-xl border border-accent/30 bg-accent/10 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Final Verdict
                      </p>
                      <p className="text-2xl font-bold text-accent">
                        HIGHLY RECOMMENDED
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">
                        Overall Score
                      </p>
                      <p className="text-3xl font-bold tabular-nums text-foreground">
                        8.9
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Decorative elements */}
              <div className="absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
              <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-accent/5 blur-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="border-t border-border py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4 gap-2">
              <TrendingUp className="h-3.5 w-3.5 text-accent" />
              Features
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Built for Modern Hackathons
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Everything you need to evaluate hackathon submissions fairly,
              consistently, and at scale.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <Card
                key={index}
                className={`group relative overflow-hidden border-border/50 p-6 transition-all duration-300 hover:border-accent/50 ${
                  hoveredFeature === index ? "bg-secondary/50" : "bg-card/50"
                }`}
                onMouseEnter={() => setHoveredFeature(index)}
                onMouseLeave={() => setHoveredFeature(null)}
              >
                <div className="mb-4 inline-flex rounded-xl bg-secondary p-3 text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="border-t border-border bg-secondary/20 py-20 lg:py-32"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4 gap-2">
              <Users className="h-3.5 w-3.5 text-accent" />
              How It Works
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Three Steps to Fair Evaluation
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Submit your project, let AI agents analyze it, and get
              comprehensive feedback instantly.
            </p>
          </div>

          <div className="mt-16 grid gap-8 lg:grid-cols-3">
            {[
              {
                step: "01",
                title: "Submit Your Project",
                description:
                  "Upload your project description, README, code snippets, and any supporting documentation.",
              },
              {
                step: "02",
                title: "AI Agents Evaluate",
                description:
                  "Five specialized AI agents analyze your submission in parallel across key evaluation categories.",
              },
              {
                step: "03",
                title: "Get Your Verdict",
                description:
                  "Receive detailed scores, feedback, and a final verdict with actionable insights.",
              },
            ].map((item, index) => (
              <div key={index} className="relative">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-lg font-bold text-accent">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">{item.title}</h3>
                    <p className="mt-2 text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
                {index < 2 && (
                  <div className="absolute left-6 top-14 hidden h-16 w-px bg-border lg:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-border py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Card className="relative overflow-hidden border-accent/30 bg-accent/5 p-8 sm:p-12 lg:p-16">
            <div className="relative z-10 mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to Elevate Your Hackathon?
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Join hundreds of hackathon organizers using AI-powered
                evaluation to discover the best projects.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
                <Button size="lg" className="gap-2 text-base">
                  Start Free Trial <ArrowRight className="h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="text-base bg-transparent"
                >
                  Contact Sales
                </Button>
              </div>
            </div>
            {/* Background decoration */}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#1a1a1a_1px,transparent_1px),linear-gradient(to_bottom,#1a1a1a_1px,transparent_1px)] bg-[size:2rem_2rem] opacity-30" />
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
                <Zap className="h-5 w-5 text-accent-foreground" />
              </div>
              <span className="text-lg font-bold tracking-tight">
                HackScore<span className="text-accent">-AI</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Built with LangGraph, Next.js, and shadcn/ui
            </p>
            <div className="flex items-center gap-6">
              <a
                href="#"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Privacy
              </a>
              <a
                href="#"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Terms
              </a>
              <a
                href="#"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
