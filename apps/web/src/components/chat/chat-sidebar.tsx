import React from "react";
import { Button } from "@/components/ui/button";
import {
  Plus,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  User,
} from "lucide-react";

interface ChatSession {
  id: string;
  title: string;
  status: "evaluating" | "completed";
  finalScore: number | null;
  createdAt: Date;
}

interface ChatSidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  sessions: ChatSession[];
  onNewEvaluation: () => void;
  getScoreColor: (score: number) => string;
}

export function ChatSidebar({
  sidebarOpen,
  setSidebarOpen,
  sessions,
  onNewEvaluation,
  getScoreColor,
}: ChatSidebarProps) {
  return (
    <>
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? "w-72" : "w-0"
        } transition-all duration-300 ease-in-out overflow-hidden border-r border-border bg-card flex flex-col h-screen fixed left-0 top-0 z-20`}
      >
        {/* Logo/Title */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2 mb-4">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">HackScore AI</span>
          </div>
          <Button
            onClick={onNewEvaluation}
            className="w-full justify-start gap-2 bg-accent hover:bg-accent/80 text-accent-foreground"
          >
            <Plus className="h-4 w-4" />
            New Evaluation
          </Button>
        </div>

        <div className="p-4 pb-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Recent Evaluations
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-2">
          <div className="space-y-1">
            {sessions.map((session) => (
              <button
                key={session.id}
                className="w-full text-left p-3 rounded-lg hover:bg-secondary/50 transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-md bg-secondary">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {session.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {session.status === "completed" && session.finalScore && (
                        <span
                          className={`text-xs font-semibold ${getScoreColor(
                            session.finalScore
                          )}`}
                        >
                          {session.finalScore.toFixed(1)}
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {new Date(session.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
            <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center">
              <User className="h-4 w-4 text-accent-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Demo User</p>
              <p className="text-xs text-muted-foreground truncate">demo@hackscore.ai</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed top-1/2 -translate-y-1/2 z-30 p-1.5 bg-card border border-border rounded-r-lg hover:bg-secondary transition-all duration-300"
        style={{ left: sidebarOpen ? "288px" : "0" }}
      >
        {sidebarOpen ? (
          <ChevronLeft className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
    </>
  );
}
