import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";

/**
 * LLM Configuration for HackScore-AI
 * Supports OpenAI, Gemini, and Groq
 */

// Check which API key is available
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!GROQ_API_KEY && !GEMINI_API_KEY && !OPENAI_API_KEY) {
  throw new Error(
    "Either GROQ_API_KEY, GEMINI_API_KEY, or OPENAI_API_KEY is required.\n" +
      "Get Groq key from: https://console.groq.com\n" +
      "Get Gemini key from: https://aistudio.google.com/app/apikey\n" +
      "Get OpenAI key from: https://platform.openai.com/api-keys",
  );
}

// Prefer Groq (fast and free), then OpenAI, then Gemini
const USE_GROQ = !!GROQ_API_KEY;
const USE_OPENAI = !USE_GROQ && !!OPENAI_API_KEY;

/**
 * Main LLM for evaluation tasks
 * Configured for thorough analysis (120 second target)
 */
export const llm = USE_GROQ
  ? new ChatOpenAI({
      model: "llama-3.3-70b-versatile", // Groq's flagship model
      temperature: 0.3,
      maxTokens: 2048, // Full detailed responses
      apiKey: GROQ_API_KEY,
      configuration: {
        baseURL: "https://api.groq.com/openai/v1",
      },
      timeout: 60000, // 60 second timeout
      maxRetries: 2,
    })
  : USE_OPENAI
    ? new ChatOpenAI({
        model: "gpt-3.5-turbo",
        temperature: 0.3,
        maxTokens: 2048, // Full detailed responses
        apiKey: OPENAI_API_KEY,
        timeout: 60000, // 60 second timeout
        maxRetries: 2,
      })
    : new ChatGoogleGenerativeAI({
        model: "gemini-pro",
        temperature: 0.3,
        maxOutputTokens: 2048,
        apiKey: GEMINI_API_KEY!,
      });

/**
 * Fast LLM for simple tasks
 */
export const fastLLM = USE_GROQ
  ? new ChatOpenAI({
      model: "llama-3.1-8b-instant", // Groq's fast model
      temperature: 0.2,
      maxTokens: 1024,
      apiKey: GROQ_API_KEY,
      configuration: {
        baseURL: "https://api.groq.com/openai/v1",
      },
      timeout: 60000, // 60 second timeout
      maxRetries: 2,
    })
  : USE_OPENAI
    ? new ChatOpenAI({
        model: "gpt-4o-mini",
        temperature: 0.2,
        maxTokens: 1024,
        apiKey: OPENAI_API_KEY,
        timeout: 60000, // 60 second timeout
        maxRetries: 2,
      })
    : new ChatGoogleGenerativeAI({
        model: "gemini-pro",
        temperature: 0.2,
        maxOutputTokens: 1024,
        apiKey: GEMINI_API_KEY!,
      });

console.log(
  `🤖 Using ${USE_GROQ ? "Groq" : USE_OPENAI ? "OpenAI" : "Gemini"} for LLM`,
);

/**
 * Token and text constraints
 * Optimized for thorough analysis
 */
export const TOKEN_LIMITS = {
  MAX_INPUT_TOKENS: 8000, // Full context
  MAX_OUTPUT_TOKENS: 2048, // Detailed responses
  MAX_SUBMISSION_LENGTH: 10000, // Full submissions
};

/**
 * Timeout settings (in milliseconds)
 */
export const TIMEOUT_CONFIG = {
  PER_AGENT: 120000, // 120 seconds per agent
  TOTAL_EVALUATION: 300000, // 5 minutes total max
};

/**
 * Truncate text to fit limits
 */
export function truncateText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars) + "\n\n[Text truncated]";
}
