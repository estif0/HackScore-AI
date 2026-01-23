import React, { useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import {
  Loader2,
  Lightbulb,
  Cpu,
  Target,
  Eye,
  CheckCircle2,
  Bot,
  User,
} from "lucide-react";

interface CategoryScore {
  category: string;
  score: number;
  reasoning: string;
  icon: React.ReactNode;
}

interface Message {
  id: string;
  role: "user" | "agent";
  subtype: "submission" | "rubric_score" | "final_verdict" | "system";
  content:
    | string
    | CategoryScore[]
    | { finalScore: number; verdict: string; summary: string };
  createdAt: Date;
}

interface ChatMessagesProps {
  messages: Message[];
  currentScores: CategoryScore[];
  isEvaluating: boolean;
  streamingCategory: string | null;
  sidebarOpen: boolean;
}

const categoryIcons: Record<string, React.ReactNode> = {
  Innovation: <Lightbulb className="h-4 w-4" />,
  "Technical Complexity": <Cpu className="h-4 w-4" />,
  "Practical Impact": <Target className="h-4 w-4" />,
  "Clarity & Presentation": <Eye className="h-4 w-4" />,
  Feasibility: <CheckCircle2 className="h-4 w-4" />,
};

const getScoreColor = (score: number) => {
  if (score >= 8) return "text-emerald-500";
  if (score >= 6) return "text-amber-500";
  return "text-red-500";
};

const getProgressColor = (score: number) => {
  if (score >= 8) return "bg-emerald-500";
  if (score >= 6) return "bg-amber-500";
  return "bg-red-500";
};

export function ChatMessages({
  messages,
  currentScores,
  isEvaluating,
  streamingCategory,
  sidebarOpen,
}: ChatMessagesProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, currentScores]);

  if (messages.length === 0) {
    return (
      <div
        className={`flex-1 overflow-y-auto flex flex-col items-center justify-center transition-all duration-300 ${
          sidebarOpen ? "ml-72" : "ml-0"
        }`}
      >
        <div className="text-center space-y-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto">
            <Lightbulb className="h-8 w-8 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Ready to evaluate your hack?
            </h1>
            <p className="text-muted-foreground max-w-md">
              Submit your project details and get instant AI-powered feedback
              across 5 evaluation categories
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      className={`flex-1 overflow-y-auto transition-all duration-300 ${
        sidebarOpen ? "ml-72" : "ml-0"
      }`}
    >
      <div className="max-w-4xl mx-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {message.role === "agent" && (
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                <Bot className="h-4 w-4 text-primary-foreground" />
              </div>
            )}

            {message.role === "user" && (
              <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center shrink-0">
                <User className="h-4 w-4 text-accent-foreground" />
              </div>
            )}

            <div
              className={`max-w-2xl ${
                message.role === "user" ? "order-first mr-3" : ""
              }`}
            >
              {typeof message.content === "string" && (
                <Card
                  className={`p-4 ${
                    message.role === "user"
                      ? "bg-accent text-accent-foreground border-0"
                      : "bg-card border-border"
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                </Card>
              )}

              {Array.isArray(message.content) &&
                message.content[0]?.category && (
                  <div className="space-y-2">
                    {message.content.map(
                      (score: CategoryScore, idx: number) => (
                        <Card
                          key={idx}
                          className="p-4 bg-card border-border overflow-hidden animate-in fade-in slide-in-from-bottom-2"
                          style={{
                            animationDelay: `${idx * 100}ms`,
                          }}
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {categoryIcons[score.category]}
                                <span className="font-medium text-foreground">
                                  {score.category}
                                </span>
                              </div>
                              <span
                                className={`text-lg font-bold ${getScoreColor(
                                  score.score,
                                )}`}
                              >
                                {score.score.toFixed(1)}/10
                              </span>
                            </div>
                            <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                              <div
                                className={`h-full ${getProgressColor(
                                  score.score,
                                )} transition-all duration-500`}
                                style={{
                                  width: `${(score.score / 10) * 100}%`,
                                }}
                              />
                            </div>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {score.reasoning}
                            </p>
                          </div>
                        </Card>
                      ),
                    )}
                  </div>
                )}

              {typeof message.content === "object" &&
                !Array.isArray(message.content) &&
                "finalScore" in message.content && (
                  <Card className="p-6 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-500/30 overflow-hidden">
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">
                          Final Score
                        </p>
                        <p className="text-4xl font-bold text-emerald-500">
                          {message.content.finalScore.toFixed(1)}/10
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">
                          Verdict
                        </p>
                        <p className="text-lg font-semibold text-foreground">
                          {message.content.verdict}
                        </p>
                      </div>
                      <div className="text-sm text-muted-foreground leading-relaxed">
                        {message.content.summary}
                      </div>
                    </div>
                  </Card>
                )}
            </div>
          </div>
        ))}

        {isEvaluating && (
          <div className="flex gap-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
              <Loader2 className="h-4 w-4 text-primary-foreground animate-spin" />
            </div>
            <div className="space-y-2">
              {streamingCategory && (
                <p className="text-sm text-muted-foreground">
                  Evaluating:{" "}
                  <span className="font-medium">{streamingCategory}</span>
                </p>
              )}
              {currentScores.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {currentScores.map((score) => (
                    <span
                      key={score.category}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-secondary text-xs text-muted-foreground"
                    >
                      {score.category}: {score.score.toFixed(1)}/10
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
