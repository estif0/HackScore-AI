/**
 * Shared types for HackScore-AI
 * Used across both frontend and backend
 */

// ============================================
// USER TYPES
// ============================================

export interface User {
  id: string;
  email: string;
  authProvider: string;
  createdAt: Date;
}

// ============================================
// CHAT SESSION TYPES
// ============================================

export type ChatSessionStatus = "evaluating" | "completed";

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  status: ChatSessionStatus;
  finalScore: number | null;
  verdict: string | null;
  createdAt: Date;
}

// ============================================
// MESSAGE TYPES
// ============================================

export type MessageRole = "user" | "agent";
export type MessageSubtype =
  | "submission"
  | "rubric_score"
  | "final_verdict"
  | "system";

export interface Message {
  id: string;
  chatSessionId: string;
  role: MessageRole;
  subtype: MessageSubtype;
  content: Record<string, unknown>;
  createdAt: Date;
}

// ============================================
// FILE UPLOAD TYPES
// ============================================

export interface UploadedFile {
  id: string;
  chatSessionId: string;
  filename: string;
  mimeType: string;
  storageUrl: string;
  extractedText: string;
  createdAt: Date;
}

// ============================================
// SUBMISSION CONTEXT (Runtime only)
// ============================================

export interface SubmissionContext {
  descriptionText: string;
  readmeText?: string;
  uploadedDocsText: string[];
  codeSnippetsText?: string;
}

// ============================================
// SSE EVENT TYPES
// ============================================

export type SSEEvent =
  | { type: "analysis_started" }
  | {
      type: "category_score";
      category: string;
      score: number;
      reasoning: string;
    }
  | {
      type: "final_verdict";
      finalScore: number;
      verdict: string;
      summary: string;
    }
  | { type: "evaluation_complete" };

// ============================================
// JUDGING RUBRIC TYPES
// ============================================

export type RubricCategory =
  | "Innovation"
  | "Technical Complexity"
  | "Practical Impact"
  | "Clarity & Presentation"
  | "Feasibility";

export interface CategoryScore {
  category: RubricCategory;
  score: number; // 1-10
  reasoning: string;
}

export type Verdict =
  | "Strong Candidate"
  | "Promising but Needs Work"
  | "Not Hackathon-Ready";

export interface EvaluationResult {
  categoryScores: CategoryScore[];
  finalScore: number;
  verdict: Verdict;
  summary: string;
}

// ============================================
// API REQUEST/RESPONSE TYPES
// ============================================

export interface CreateChatRequest {
  title: string;
  submission: SubmissionContext;
}

export interface CreateChatResponse {
  chatSession: ChatSession;
  message: Message;
}

export interface UploadFileRequest {
  chatSessionId: string;
  file: File;
}

export interface UploadFileResponse {
  uploadedFile: UploadedFile;
}

export interface SessionResponse {
  user: User | null;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}

// ============================================
// AGENT STATE TYPES
// ============================================

export interface SubmissionSummary {
  problem: string;
  solution: string;
  targetUsers: string;
  techStack: string;
  keyFeatures: string;
}

export interface AgentState {
  submissionContext?: SubmissionContext;
  submissionSummary?: SubmissionSummary;
  rubric?: string;
  categoryScores?: CategoryScore[];
  finalScore?: number;
  verdict?: string;
  finalSummary?: string;
}
