import React, { useState } from "react";
import { ChatSidebar } from "../components/chat/chat-sidebar";
import { ChatMessages } from "../components/chat/chat-messages";
import { ChatInput } from "../components/chat/chat-input";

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

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [currentScores, setCurrentScores] = useState<CategoryScore[]>([]);
  const [streamingCategory, setStreamingCategory] = useState<string | null>(null);

  const getScoreColor = (score: number) => {
    if (score >= 8) return "text-emerald-500";
    if (score >= 6) return "text-amber-500";
    return "text-red-500";
  };

  const handleNewEvaluation = () => {
    setMessages([]);
    setCurrentScores([]);
    setInputValue("");
    setUploadedFiles([]);
    setIsEvaluating(false);
    setStreamingCategory(null);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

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
    setIsEvaluating(true);
    setStreamingCategory("Innovation");

    // Simulate streaming scores
    const categories = [
      { name: "Innovation", score: 8.5, reasoning: "Highly original solution with unique approach." },
      { name: "Technical Complexity", score: 7.8, reasoning: "Well-structured code with good architecture." },
      { name: "Practical Impact", score: 8.2, reasoning: "Addresses real-world problem effectively." },
      { name: "Clarity & Presentation", score: 7.5, reasoning: "Clear documentation and good presentation." },
      { name: "Feasibility", score: 8.0, reasoning: "Realistic timeline and scalable solution." },
    ];

    const scores: CategoryScore[] = [];

    for (const category of categories) {
      setStreamingCategory(category.name);
      await new Promise((resolve) => setTimeout(resolve, 800));
      scores.push({
        category: category.name,
        score: category.score,
        reasoning: category.reasoning,
        icon: null,
      });
      setCurrentScores([...scores]);
    }

    // Add rubric scores message
    const rubricMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      role: "agent",
      subtype: "rubric_score",
      content: scores,
      createdAt: new Date(),
    };

    setMessages((prev) => [...prev, rubricMessage]);

    // Simulate final verdict
    await new Promise((resolve) => setTimeout(resolve, 500));
    const avgScore = scores.reduce((acc, s) => acc + s.score, 0) / scores.length;

    const verdictMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      role: "agent",
      subtype: "final_verdict",
      content: {
        finalScore: avgScore,
        verdict: avgScore >= 8 ? "Strong Candidate" : avgScore >= 6 ? "Promising but Needs Work" : "Needs Improvement",
        summary: "This project demonstrates solid technical implementation with innovative features. It has strong potential but could benefit from enhanced documentation.",
      },
      createdAt: new Date(),
    };

    setMessages((prev) => [...prev, verdictMessage]);
    setIsEvaluating(false);
    setCurrentScores([]);
    setStreamingCategory(null);
  };

  return (
    <div className="flex h-screen bg-background">
      <ChatSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        sessions={demoChatSessions}
        onNewEvaluation={handleNewEvaluation}
        getScoreColor={getScoreColor}
      />

      {/* Main Chat Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 h-screen transition-all duration-300 ${
          sidebarOpen ? "" : "ml-0"
        }`}
      >
        <ChatMessages
          messages={messages}
          currentScores={currentScores}
          isEvaluating={isEvaluating}
          streamingCategory={streamingCategory}
          sidebarOpen={sidebarOpen}
        />

        <ChatInput
          inputValue={inputValue}
          setInputValue={setInputValue}
          uploadedFiles={uploadedFiles}
          setUploadedFiles={setUploadedFiles}
          onSend={handleSendMessage}
          isEvaluating={isEvaluating}
          sidebarOpen={sidebarOpen}
        />
      </div>
    </div>
  );
}
