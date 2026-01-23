import React from "react";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Send,
  Paperclip,
  Plus,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  FileText,
  X,
  Loader2,
  Trophy,
  Lightbulb,
  Cpu,
  Target,
  Eye,
  CheckCircle2,
  Clock,
  User,
  Bot,
} from "lucide-react";

// Types
interface ChatSession {
  id: string;
  title: string;
  status: "evaluating" | "completed";
  finalScore: number | null;
  createdAt: Date;
}

interface UploadedFile {
  id: string;
  name: string;
  size: number;
}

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
  content: string | CategoryScore[] | { finalScore: number; verdict: string; summary: string };
  createdAt: Date;
}

// Demo data
const demoChatSessions: ChatSession[] = [
  {
    id: "1",
    title: "AI-Powered Recipe Generator",
    status: "completed",
    finalScore: 8.2,
    createdAt: new Date(Date.now() - 86400000),
  },
  {
    id: "2",
    title: "Smart Campus Navigation",
    status: "completed",
    finalScore: 7.4,
    createdAt: new Date(Date.now() - 172800000),
  },
  {
    id: "3",
    title: "Blockchain Voting System",
    status: "completed",
    finalScore: 6.8,
    createdAt: new Date(Date.now() - 259200000),
  },
];

const categoryIcons: Record<string, React.ReactNode> = {
  Innovation: <Lightbulb className="h-4 w-4" />,
  "Technical Complexity": <Cpu className="h-4 w-4" />,
  "Practical Impact": <Target className="h-4 w-4" />,
  "Clarity & Presentation": <Eye className="h-4 w-4" />,
  Feasibility: <CheckCircle2 className="h-4 w-4" />,
};

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [currentScores, setCurrentScores] = useState<CategoryScore[]>([]);
  const [streamingCategory, setStreamingCategory] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentScores]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles: UploadedFile[] = [];
    for (let i = 0; i < Math.min(files.length, 3 - uploadedFiles.length); i++) {
      newFiles.push({
        id: Math.random().toString(36).substr(2, 9),
        name: files[i].name,
        size: files[i].size,
      });
    }
    setUploadedFiles((prev) => [...prev, ...newFiles].slice(0, 3));
  };

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const simulateEvaluation = async () => {
    setIsEvaluating(true);
    setCurrentScores([]);

    // Add user message
    const userMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      role: "user",
      subtype: "submission",
      content: inputValue,
      createdAt: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setUploadedFiles([]);

    // Simulate analysis started
    await new Promise((r) => setTimeout(r, 800));

    const categories = [
      { category: "Innovation", score: 8.5, reasoning: "The project introduces a novel approach to solving the problem with creative use of AI agents for parallel evaluation." },
      { category: "Technical Complexity", score: 7.8, reasoning: "Solid implementation using LangGraph and SSE streaming. Good architectural decisions overall." },
      { category: "Practical Impact", score: 8.2, reasoning: "Addresses a real pain point for hackathon organizers. Clear value proposition for the target audience." },
      { category: "Clarity & Presentation", score: 9.0, reasoning: "Excellent documentation and clear explanation of the evaluation process. Well-structured submission." },
      { category: "Feasibility", score: 8.0, reasoning: "Realistic scope for a hackathon project. Tech stack is well-chosen and achievable." },
    ];

    // Stream each category score
    for (const cat of categories) {
      setStreamingCategory(cat.category);
      await new Promise((r) => setTimeout(r, 1200));
      setCurrentScores((prev) => [...prev, { ...cat, icon: categoryIcons[cat.category] }]);
      setStreamingCategory(null);
      await new Promise((r) => setTimeout(r, 400));
    }

    // Add scores message
    const scoresMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      role: "agent",
      subtype: "rubric_score",
      content: categories.map((c) => ({ ...c, icon: categoryIcons[c.category] })),
      createdAt: new Date(),
    };
    setMessages((prev) => [...prev, scoresMessage]);

    await new Promise((r) => setTimeout(r, 800));

    // Final verdict
    const finalScore = categories.reduce((acc, c) => acc + c.score, 0) / categories.length;
    const verdict = finalScore >= 8.0 ? "Strong Candidate" : finalScore >= 5.0 ? "Promising but Needs Work" : "Not Hackathon-Ready";
    
    const verdictMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      role: "agent",
      subtype: "final_verdict",
      content: {
        finalScore: Math.round(finalScore * 10) / 10,
        verdict,
        summary: "Your project demonstrates strong innovation and excellent presentation clarity. The technical implementation is solid, and the practical impact is well-defined. Consider expanding on edge cases and error handling to further strengthen feasibility.",
      },
      createdAt: new Date(),
    };
    setMessages((prev) => [...prev, verdictMessage]);
    setCurrentScores([]);
    setIsEvaluating(false);
  };

  const handleSubmit = () => {
    if (!inputValue.trim() && uploadedFiles.length === 0) return;
    simulateEvaluation();
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return "text-emerald-400";
    if (score >= 6) return "text-amber-400";
    return "text-red-400";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 8) return "bg-emerald-500/20 border-emerald-500/30";
    if (score >= 6) return "bg-amber-500/20 border-amber-500/30";
    return "bg-red-500/20 border-red-500/30";
  };

  const getVerdictColor = (verdict: string) => {
    if (verdict === "Strong Candidate") return "from-emerald-500 to-teal-500";
    if (verdict === "Promising but Needs Work") return "from-amber-500 to-orange-500";
    return "from-red-500 to-rose-500";
  };

  const handleNewEvaluation = () => {
    setMessages([]);
    setCurrentScores([]);
    setInputValue("");
    setUploadedFiles([]);
    setIsEvaluating(false);
    setStreamingCategory(null);
  };

  return (
    <TooltipProvider>
      <div className="flex h-screen bg-background">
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
              onClick={handleNewEvaluation}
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
              {demoChatSessions.map((session) => (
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

        {/* Main Chat Area */}
        <div 
          className={`flex-1 flex flex-col min-w-0 h-screen transition-all duration-300 ${sidebarOpen ? "ml-72" : "ml-0"}`}
        >
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-4xl mx-auto px-4 py-8">
              {messages.length === 0 && !isEvaluating ? (
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                  <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border border-emerald-500/30 flex items-center justify-center mb-6">
                    <Trophy className="h-10 w-10 text-emerald-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    Ready to evaluate your project?
                  </h2>
                  <p className="text-muted-foreground max-w-md mb-8">
                    Share your hackathon project details below and receive instant AI-powered
                    feedback across 5 key evaluation categories.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-2xl">
                    {[
                      { icon: <Lightbulb className="h-5 w-5" />, label: "Innovation", desc: "Novelty & creativity" },
                      { icon: <Cpu className="h-5 w-5" />, label: "Technical", desc: "Engineering depth" },
                      { icon: <Target className="h-5 w-5" />, label: "Impact", desc: "Real-world value" },
                    ].map((item, i) => (
                      <Card key={i} className="p-4 bg-card border-border hover:border-accent/50 transition-colors">
                        <div className="flex flex-col items-center text-center">
                          <div className="p-2 rounded-lg bg-secondary mb-2 text-accent">
                            {item.icon}
                          </div>
                          <p className="text-sm font-medium text-foreground">{item.label}</p>
                          <p className="text-xs text-muted-foreground">{item.desc}</p>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {messages.map((message) => (
                    <div key={message.id} className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                      {message.role === "user" ? (
                        <div className="flex gap-4 justify-end">
                          <div className="max-w-2xl">
                            <Card className="p-4 bg-accent/10 border-accent/20">
                              <p className="text-sm text-foreground whitespace-pre-wrap">
                                {message.content as string}
                              </p>
                            </Card>
                            <p className="text-xs text-muted-foreground mt-1 text-right">
                              {new Date(message.createdAt).toLocaleTimeString()}
                            </p>
                          </div>
                          <div className="h-9 w-9 rounded-full bg-accent flex items-center justify-center shrink-0">
                            <User className="h-4 w-4 text-accent-foreground" />
                          </div>
                        </div>
                      ) : message.subtype === "rubric_score" ? (
                        <div className="flex gap-4">
                          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                            <Bot className="h-4 w-4 text-primary-foreground" />
                          </div>
                          <div className="flex-1 max-w-2xl">
                            <p className="text-sm font-medium text-foreground mb-3">
                              Evaluation Results
                            </p>
                            <div className="grid gap-3">
                              {(message.content as CategoryScore[]).map((score, i) => (
                                <Card
                                  key={i}
                                  className={`p-4 border ${getScoreBgColor(score.score)}`}
                                >
                                  <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                      <div className="p-2 rounded-lg bg-secondary/50">
                                        {categoryIcons[score.category]}
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-foreground">
                                          {score.category}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                          {score.reasoning}
                                        </p>
                                      </div>
                                    </div>
                                    <span
                                      className={`text-2xl font-bold ${getScoreColor(
                                        score.score
                                      )}`}
                                    >
                                      {score.score.toFixed(1)}
                                    </span>
                                  </div>
                                </Card>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : message.subtype === "final_verdict" ? (
                        <div className="flex gap-4">
                          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                            <Bot className="h-4 w-4 text-primary-foreground" />
                          </div>
                          <div className="flex-1 max-w-2xl">
                            <Card className="overflow-hidden border-0">
                              <div
                                className={`bg-gradient-to-r ${getVerdictColor(
                                  (message.content as { verdict: string }).verdict
                                )} p-6`}
                              >
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-sm font-medium text-primary-foreground/80 mb-1">
                                      Final Verdict
                                    </p>
                                    <p className="text-2xl font-bold text-primary-foreground">
                                      {(message.content as { verdict: string }).verdict}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm font-medium text-primary-foreground/80 mb-1">
                                      Score
                                    </p>
                                    <p className="text-4xl font-bold text-primary-foreground">
                                      {(message.content as { finalScore: number }).finalScore}
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <div className="p-4 bg-card">
                                <p className="text-sm text-muted-foreground">
                                  {(message.content as { summary: string }).summary}
                                </p>
                              </div>
                            </Card>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ))}

                  {/* Streaming Scores */}
                  {isEvaluating && currentScores.length > 0 && (
                    <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
                      <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                        <Bot className="h-4 w-4 text-primary-foreground" />
                      </div>
                      <div className="flex-1 max-w-2xl">
                        <p className="text-sm font-medium text-foreground mb-3">
                          Evaluating your project...
                        </p>
                        <div className="grid gap-3">
                          {currentScores.map((score, i) => (
                            <Card
                              key={i}
                              className={`p-4 border ${getScoreBgColor(score.score)} animate-in fade-in slide-in-from-left-4 duration-300`}
                            >
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-3">
                                  <div className="p-2 rounded-lg bg-secondary/50">
                                    {score.icon}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-foreground">
                                      {score.category}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {score.reasoning}
                                    </p>
                                  </div>
                                </div>
                                <span
                                  className={`text-2xl font-bold ${getScoreColor(score.score)}`}
                                >
                                  {score.score.toFixed(1)}
                                </span>
                              </div>
                            </Card>
                          ))}
                          {streamingCategory && (
                            <Card className="p-4 border border-border animate-pulse">
                              <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-secondary/50">
                                  {categoryIcons[streamingCategory]}
                                </div>
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-foreground">
                                    {streamingCategory}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Analyzing...
                                  </p>
                                </div>
                                <Loader2 className="h-5 w-5 animate-spin text-accent" />
                              </div>
                            </Card>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Initial Loading State */}
                  {isEvaluating && currentScores.length === 0 && (
                    <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
                      <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                        <Bot className="h-4 w-4 text-primary-foreground" />
                      </div>
                      <Card className="p-4 bg-card border-border">
                        <div className="flex items-center gap-3">
                          <Loader2 className="h-5 w-5 animate-spin text-accent" />
                          <p className="text-sm text-muted-foreground">
                            Starting evaluation...
                          </p>
                        </div>
                      </Card>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
          </div>

          {/* Input Area */}
          <div className="border-t border-border bg-card/50 backdrop-blur-sm p-4 shrink-0">
            <div className="max-w-4xl mx-auto">
              {/* Uploaded Files */}
              {uploadedFiles.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {uploadedFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center gap-2 px-3 py-1.5 bg-secondary rounded-lg text-sm"
                    >
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">{file.name}</span>
                      <button
                        onClick={() => removeFile(file.id)}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {uploadedFiles.length < 3 && (
                    <span className="text-xs text-muted-foreground self-center">
                      {3 - uploadedFiles.length} more allowed
                    </span>
                  )}
                </div>
              )}

              <div className="flex gap-3 items-end">
                <div className="flex-1 relative">
                  <Textarea
                    placeholder="Describe your hackathon project... Include the problem you're solving, your solution, target users, and tech stack."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit();
                      }
                    }}
                    className="min-h-[100px] max-h-[200px] resize-none bg-input border-border focus:border-accent pr-12"
                    disabled={isEvaluating}
                  />
                  <div className="absolute right-2 bottom-2 flex gap-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadedFiles.length >= 3 || isEvaluating}
                        >
                          <Paperclip className="h-4 w-4 text-muted-foreground" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Attach files (max 3)</TooltipContent>
                    </Tooltip>
                  </div>
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={(!inputValue.trim() && uploadedFiles.length === 0) || isEvaluating}
                  className="h-12 px-6 bg-accent hover:bg-accent/80 text-accent-foreground"
                >
                  {isEvaluating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Evaluate
                    </>
                  )}
                </Button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.pdf"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />

              <p className="text-xs text-muted-foreground mt-3 text-center">
                Your project will be evaluated across Innovation, Technical Complexity, Practical
                Impact, Clarity, and Feasibility.
              </p>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
